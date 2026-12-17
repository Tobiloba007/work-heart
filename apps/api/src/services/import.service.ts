import {
  Department,
  ImportJob,
  ImportRow,
  LeaveBalance,
  LeaveType,
  NotificationSetting,
  RoleGrant,
  Streak,
  User,
} from '../models';
import { ROLE_LEVEL, isRole, type Role } from '../rbac';
import { ApiError } from '../utils/ApiError';
import { encrypt } from '../utils/crypto';
import { normalizeHeader, parseCsv, toCsv } from '../utils/csv';
import { toIsoDate } from '../utils/dates';
import { serialize } from '../utils/serialize';
import { createInvites } from './auth.service';

/** FR-ONB-07: the downloadable template. */
export const IMPORT_TEMPLATE_CSV = [
  'Full name,Work email,Role,Department,Salary,Line manager',
  'Ada Obi,ada.obi@example.com,Product Designer,Product,4500000,Tayo Adeleke',
  'Emeka Nwosu,emeka.nwosu@example.com,Engineer,Engineering,6000000,tayo.adeleke@example.com',
].join('\n');

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ELEVATED_HINT = /(hr|human resources|finance|payroll|executive|ceo|cfo|chief)/i;

interface ParsedRow {
  fullName: string;
  email: string;
  jobTitle: string;
  department: string;
  salary: string;
  lineManager: string;
}

function splitName(fullName: string): { firstName: string; lastName: string } {
  const parts = fullName.trim().split(/\s+/);
  return { firstName: parts[0] ?? '', lastName: parts.slice(1).join(' ') || parts[0] || '' };
}

function validateRow(
  row: ParsedRow,
  context: { existingEmails: Set<string>; seenEmails: Set<string>; knownManagers: Set<string> },
): string[] {
  const errors: string[] = [];
  if (!row.fullName.trim()) errors.push('Full name is required');
  if (!EMAIL.test(row.email.trim())) errors.push('Invalid email');
  const email = row.email.trim().toLowerCase();
  if (context.seenEmails.has(email)) errors.push('Duplicate email in file');
  if (context.existingEmails.has(email)) errors.push('Email already exists in this workspace');
  if (!row.department.trim()) errors.push('Department is required');
  if (!row.jobTitle.trim()) errors.push('Job title is required');
  if (row.salary.trim() && Number.isNaN(Number(row.salary.replace(/,/g, '')))) {
    errors.push('Salary is not a number');
  }
  if (row.lineManager.trim() && !context.knownManagers.has(row.lineManager.trim().toLowerCase())) {
    errors.push('Line manager not found');
  }
  return errors;
}

export async function createImport(
  actor: { tenantId: string; userId: string },
  csvText: string,
  fileName?: string,
) {
  const rows = parseCsv(csvText);
  if (rows.length < 2) throw ApiError.badRequest('The file has no data rows');
  if (rows.length > 5_001) throw ApiError.badRequest('The file has more than 5,000 rows');

  const headers = rows[0].map(normalizeHeader);
  const index = (names: string[]) => headers.findIndex((header) => names.includes(header));
  const columns = {
    fullName: index(['full_name', 'name', 'employee_name']),
    email: index(['work_email', 'email', 'email_address']),
    jobTitle: index(['role', 'job_title', 'title', 'designation']),
    department: index(['department', 'team']),
    salary: index(['salary', 'gross_salary', 'annual_salary']),
    lineManager: index(['line_manager', 'manager', 'line_manager_email']),
  };
  if (columns.fullName === -1 || columns.email === -1) {
    throw ApiError.badRequest('The file needs at least a full name and work email column');
  }

  const existingUsers = await User.find({ tenantId: actor.tenantId }).lean();
  const existingEmails = new Set(existingUsers.map((user) => String(user.email).toLowerCase()));
  const knownManagers = new Set<string>();
  for (const user of existingUsers) {
    knownManagers.add(String(user.email).toLowerCase());
    knownManagers.add(`${user.firstName} ${user.lastName}`.toLowerCase());
  }

  const parsed: ParsedRow[] = rows.slice(1).map((row) => ({
    fullName: row[columns.fullName] ?? '',
    email: row[columns.email] ?? '',
    jobTitle: columns.jobTitle === -1 ? '' : (row[columns.jobTitle] ?? ''),
    department: columns.department === -1 ? '' : (row[columns.department] ?? ''),
    salary: columns.salary === -1 ? '' : (row[columns.salary] ?? ''),
    lineManager: columns.lineManager === -1 ? '' : (row[columns.lineManager] ?? ''),
  }));

  for (const row of parsed) {
    if (row.lineManager.trim()) knownManagers.add(row.lineManager.trim().toLowerCase());
    knownManagers.add(row.email.trim().toLowerCase());
    knownManagers.add(row.fullName.trim().toLowerCase());
  }

  const seenEmails = new Set<string>();
  const job = await ImportJob.create({
    tenantId: actor.tenantId,
    createdBy: actor.userId,
    fileName,
    columnMap: columns,
    totalRows: parsed.length,
    status: 'VALIDATED',
  });

  let ready = 0;
  let errors = 0;
  const documents = parsed.map((row, position) => {
    const rowErrors = validateRow(row, { existingEmails, seenEmails, knownManagers });
    seenEmails.add(row.email.trim().toLowerCase());
    if (rowErrors.length > 0) errors += 1;
    else ready += 1;

    return {
      tenantId: actor.tenantId,
      jobId: String(job._id),
      rowNumber: position + 2,
      dataMasked: {
        fullName: row.fullName,
        email: row.email,
        jobTitle: row.jobTitle,
        department: row.department,
        lineManager: row.lineManager,
        salaryMasked: row.salary ? '••••' : '',
      },
      salaryEnc: row.salary ? encrypt(row.salary.replace(/,/g, '')) : undefined,
      errors: rowErrors,
      requestedElevation: ELEVATED_HINT.test(row.jobTitle) ? row.jobTitle : undefined,
    };
  });

  await ImportRow.insertMany(documents);
  job.readyRows = ready;
  job.errorRows = errors;
  await job.save();

  return getImport(actor, String(job._id));
}

export async function saveMapping(
  actor: { tenantId: string },
  id: string,
  columnMap: Record<string, unknown>,
) {
  const job = await ImportJob.findOneAndUpdate(
    { _id: id, tenantId: actor.tenantId },
    { $set: { columnMap } },
    { new: true, lean: true },
  );
  if (!job) throw ApiError.notFound('Import not found');
  return serialize(job);
}

export async function getImport(actor: { tenantId: string }, id: string) {
  const job = await ImportJob.findOne({ _id: id, tenantId: actor.tenantId }).lean();
  if (!job) throw ApiError.notFound('Import not found');
  const rows = await ImportRow.find({ tenantId: actor.tenantId, jobId: id })
    .sort({ rowNumber: 1 })
    .lean();

  return {
    ...serialize(job),
    rows: rows.map((row) => ({
      id: String(row._id),
      rowNumber: row.rowNumber,
      data: row.dataMasked,
      errors: row.errors,
      requestedElevation: row.requestedElevation,
      elevationConfirmed: row.elevationConfirmed,
      resolvedUserId: row.resolvedUserId,
    })),
  };
}

export async function fixRow(
  actor: { tenantId: string },
  id: string,
  rowId: string,
  patch: Record<string, unknown>,
) {
  const row = await ImportRow.findOne({ _id: rowId, tenantId: actor.tenantId, jobId: id });
  if (!row) throw ApiError.notFound('Row not found');

  const data = { ...(row.dataMasked as Record<string, any>) };
  for (const key of ['fullName', 'email', 'jobTitle', 'department', 'lineManager']) {
    if (patch[key] !== undefined) data[key] = patch[key];
  }
  if (patch.salary !== undefined) {
    row.salaryEnc = encrypt(String(patch.salary));
    data.salaryMasked = '••••';
  }
  row.dataMasked = data;

  const existingUsers = await User.find({ tenantId: actor.tenantId }).lean();
  const existingEmails = new Set(existingUsers.map((user) => String(user.email).toLowerCase()));
  const knownManagers = new Set<string>();
  for (const user of existingUsers) {
    knownManagers.add(String(user.email).toLowerCase());
    knownManagers.add(`${user.firstName} ${user.lastName}`.toLowerCase());
  }
  const allRows = await ImportRow.find({ tenantId: actor.tenantId, jobId: id }).lean();
  for (const item of allRows) {
    const value = item.dataMasked as Record<string, any>;
    knownManagers.add(String(value.email ?? '').toLowerCase());
    knownManagers.add(String(value.fullName ?? '').toLowerCase());
    if (value.lineManager) knownManagers.add(String(value.lineManager).toLowerCase());
  }

  row.errors = validateRow(
    {
      fullName: String(data.fullName ?? ''),
      email: String(data.email ?? ''),
      jobTitle: String(data.jobTitle ?? ''),
      department: String(data.department ?? ''),
      salary: row.salaryEnc ? '0' : '',
      lineManager: String(data.lineManager ?? ''),
    },
    { existingEmails, seenEmails: new Set(), knownManagers },
  );
  await row.save();

  const [ready, errors] = await Promise.all([
    ImportRow.countDocuments({ tenantId: actor.tenantId, jobId: id, errors: { $size: 0 } }),
    ImportRow.countDocuments({ tenantId: actor.tenantId, jobId: id, errors: { $ne: [] } }),
  ]);
  await ImportJob.updateOne(
    { _id: id, tenantId: actor.tenantId },
    { $set: { readyRows: ready, errorRows: errors } },
  );

  return serialize(row);
}

export async function errorsCsv(actor: { tenantId: string }, id: string) {
  const rows = await ImportRow.find({
    tenantId: actor.tenantId,
    jobId: id,
    errors: { $ne: [] },
  })
    .sort({ rowNumber: 1 })
    .lean();

  const csv = toCsv([
    ['Row', 'Email', 'Errors'],
    ...rows.map((row) => {
      const data = row.dataMasked as Record<string, any>;
      return [row.rowNumber, String(data.email ?? ''), (row.errors ?? []).join('; ')];
    }),
  ]);
  return { filename: `import-errors-${id}.csv`, csv };
}

export async function confirmImport(
  actor: { tenantId: string; userId: string },
  id: string,
  input: { confirmElevated?: string[] } = {},
) {
  const job = await ImportJob.findOne({ _id: id, tenantId: actor.tenantId });
  if (!job) throw ApiError.notFound('Import not found');
  if (job.status === 'CONFIRMED' || job.status === 'INVITED') {
    throw ApiError.conflict('This import has already been confirmed');
  }

  const rows = await ImportRow.find({
    tenantId: actor.tenantId,
    jobId: id,
    errors: { $size: 0 },
  }).lean();
  if (rows.length === 0) throw ApiError.badRequest('There are no ready rows to import');

  const departments = await Department.find({ tenantId: actor.tenantId }).lean();
  const departmentMap = new Map(departments.map((department) => [department.name.toLowerCase(), String(department._id)]));

  const managerKeys = new Set(
    rows
      .map((row) => String((row.dataMasked as Record<string, any>).lineManager ?? '').toLowerCase())
      .filter(Boolean),
  );

  const created: Array<{ rowId: string; userId: string; email: string; firstName: string }> = [];

  for (const row of rows) {
    const data = row.dataMasked as Record<string, any>;
    const { firstName, lastName } = splitName(String(data.fullName ?? ''));
    const email = String(data.email ?? '').toLowerCase();
    const departmentName = String(data.department ?? '').trim();

    let departmentId = departmentMap.get(departmentName.toLowerCase());
    if (!departmentId) {
      const department = await Department.create({ tenantId: actor.tenantId, name: departmentName });
      departmentId = String(department._id);
      departmentMap.set(departmentName.toLowerCase(), departmentId);
    }

    const isManager = managerKeys.has(email) || managerKeys.has(String(data.fullName ?? '').toLowerCase());
    const role: Role = isManager ? 'line_manager' : 'employee';

    const user = await User.create({
      tenantId: actor.tenantId,
      email,
      firstName,
      lastName,
      jobTitle: data.jobTitle,
      departmentId,
      primaryRole: role,
      hierarchyLevel: ROLE_LEVEL[role],
      status: 'INVITED',
      hireDate: toIsoDate(new Date()),
      employmentType: 'PERMANENT',
    });

    created.push({ rowId: String(row._id), userId: String(user._id), email, firstName });
    await ImportRow.updateOne(
      { _id: row._id, tenantId: actor.tenantId },
      { $set: { resolvedUserId: String(user._id) } },
    );
  }

  const byEmail = new Map(created.map((item) => [item.email, item.userId]));
  const byName = new Map(
    rows.map((row) => {
      const data = row.dataMasked as Record<string, any>;
      return [String(data.fullName ?? '').toLowerCase(), byEmail.get(String(data.email ?? '').toLowerCase())];
    }),
  );

  for (const row of rows) {
    const data = row.dataMasked as Record<string, any>;
    const managerKey = String(data.lineManager ?? '').toLowerCase();
    const managerId = byEmail.get(managerKey) ?? byName.get(managerKey);
    const userId = byEmail.get(String(data.email ?? '').toLowerCase());
    if (managerId && userId) {
      await User.updateOne(
        { _id: userId, tenantId: actor.tenantId },
        { $set: { lineManagerId: managerId } },
      );
    }

    if (row.requestedElevation && (input.confirmElevated ?? []).includes(String(row._id))) {
      const role = /hr/i.test(row.requestedElevation)
        ? 'hr_manager'
        : /finance|payroll/i.test(row.requestedElevation)
          ? 'finance_officer'
          : /ceo|chief executive/i.test(row.requestedElevation)
            ? 'ceo'
            : /cfo|chief financial/i.test(row.requestedElevation)
              ? 'cfo'
              : null;
      if (role && isRole(role) && userId) {
        await RoleGrant.findOneAndUpdate(
          { tenantId: actor.tenantId, userId, roleCode: role },
          {
            $set: { grantedBy: actor.userId, confirmedAt: new Date(), revokedAt: null },
            $setOnInsert: { tenantId: actor.tenantId, userId, roleCode: role },
          },
          { upsert: true },
        );
        await ImportRow.updateOne(
          { _id: row._id, tenantId: actor.tenantId },
          { $set: { elevationConfirmed: true } },
        );
      }
    }
  }

  const leaveTypes = await LeaveType.find({ tenantId: actor.tenantId }).lean();
  const year = new Date().getUTCFullYear();
  for (const item of created) {
    await Promise.all([
      NotificationSetting.create({ tenantId: actor.tenantId, userId: item.userId }),
      Streak.create({ tenantId: actor.tenantId, userId: item.userId }),
      leaveTypes.length > 0
        ? LeaveBalance.insertMany(
            leaveTypes.map((type) => ({
              tenantId: actor.tenantId,
              userId: item.userId,
              leaveTypeId: String(type._id),
              year,
              granted: type.annualDays,
              used: 0,
              carriedOver: 0,
            })),
          )
        : Promise.resolve(),
    ]);
  }

  await createInvites({
    tenantId: actor.tenantId,
    actorId: actor.userId,
    userIds: created.map((item) => item.userId),
  });

  job.status = 'INVITED';
  await job.save();

  return { imported: created.length, invited: created.length };
}
