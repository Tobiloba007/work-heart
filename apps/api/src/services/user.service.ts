import {
  AccessChangeRequest,
  Department,
  Document,
  EmployeeCompensation,
  Invite,
  LeaveBalance,
  LeaveType,
  NotificationSetting,
  Payslip,
  PayrollRun,
  RoleGrant,
  Streak,
  Task,
  TaskAssignee,
  TaskReport,
  User,
  Wish,
} from '../models';
import {
  ELEVATED_ROLES,
  ROLE_LABELS,
  ROLE_LEVEL,
  can,
  isRole,
  navFor,
  permissionsFor,
  type Role,
} from '../rbac';
import { ApiError } from '../utils/ApiError';
import { randomToken, sha256 } from '../utils/crypto';
import { toIsoDate } from '../utils/dates';
import { paginate } from '../utils/pagination';
import { serialize } from '../utils/serialize';
import { writeAudit } from './audit.service';
import { createInvites, publicUser, rolesForUser } from './auth.service';
import { dailyStatusForUsers } from './status.service';

export function profileCompleteness(user: Record<string, any>) {
  const items = [
    {
      key: 'basic_details',
      label: 'Basic details',
      done: Boolean(user.firstName && user.lastName && user.phone && user.jobTitle),
    },
    { key: 'work_email', label: 'Work email verified', done: Boolean(user.emailVerified) },
    { key: 'photo', label: 'Profile photo', done: Boolean(user.photoUrl) },
    { key: 'mfa', label: 'Two-step verification on', done: Boolean(user.mfaEnabled) },
    { key: 'emergency_contact', label: 'Emergency contact', done: Boolean(user.emergencyContact) },
  ];
  const percent = items.filter((item) => item.done).length * 20;
  return { percent, items };
}

export async function getMe(actor: {
  userId: string;
  tenantId: string;
  roles: Role[];
  user: Record<string, any>;
  tenant: Record<string, any>;
}) {
  const roles = await rolesForUser(actor.tenantId, actor.userId, actor.user.primaryRole);
  return {
    user: publicUser(actor.user, roles),
    tenant: {
      id: String(actor.tenant._id),
      name: actor.tenant.name,
      slug: actor.tenant.slug,
      logoUrl: actor.tenant.logoUrl,
      timezone: actor.tenant.timezone,
      currency: actor.tenant.currency,
      settings: actor.tenant.settings ?? {},
    },
    roles,
    permissions: [...permissionsFor(roles)],
    nav: navFor(roles),
    completeness: profileCompleteness(actor.user),
  };
}

const SELF_EDITABLE = [
  'firstName',
  'lastName',
  'phone',
  'photoUrl',
  'birthDay',
  'birthMonth',
  'birthYear',
  'birthdayPublic',
] as const;

export async function updateMe(actor: { userId: string; tenantId: string }, patch: Record<string, unknown>) {
  const update: Record<string, unknown> = {};
  for (const key of SELF_EDITABLE) if (patch[key] !== undefined) update[key] = patch[key];
  if (patch.emergencyContact !== undefined) update.emergencyContact = patch.emergencyContact;

  const user = await User.findOneAndUpdate(
    { _id: actor.userId, tenantId: actor.tenantId },
    { $set: update },
    { new: true, lean: true },
  );
  if (!user) throw ApiError.notFound('Profile not found');
  return serialize(user);
}

export async function updatePhoto(actor: { userId: string; tenantId: string }, photoUrl: string) {
  const user = await User.findOneAndUpdate(
    { _id: actor.userId, tenantId: actor.tenantId },
    { $set: { photoUrl } },
    { new: true, lean: true },
  );
  if (!user) throw ApiError.notFound('Profile not found');
  return { photoUrl: user.photoUrl };
}

export async function updateEmergencyContact(
  actor: { userId: string; tenantId: string },
  contact: { name: string; relationship: string; phone: string },
) {
  const user = await User.findOneAndUpdate(
    { _id: actor.userId, tenantId: actor.tenantId },
    { $set: { emergencyContact: contact } },
    { new: true, lean: true },
  );
  if (!user) throw ApiError.notFound('Profile not found');
  return { emergencyContact: user.emergencyContact };
}

function directoryShape(user: Record<string, any>) {
  return {
    id: String(user._id),
    firstName: user.firstName,
    lastName: user.lastName,
    fullName: `${user.firstName} ${user.lastName}`.trim(),
    photoUrl: user.photoUrl,
    jobTitle: user.jobTitle,
    departmentId: user.departmentId,
    email: user.email,
    hireDate: user.hireDate,
    tenureYears: user.hireDate
      ? Math.max(0, Math.floor((Date.now() - new Date(user.hireDate).getTime()) / (365.25 * 24 * 3600 * 1000)))
      : 0,
  };
}

export async function directory(
  actor: { tenantId: string },
  options: { q?: string; limit?: number; cursor?: string } = {},
) {
  const filter: Record<string, unknown> = { tenantId: actor.tenantId, status: { $in: ['ACTIVE', 'OFFBOARDING'] } };
  if (options.q) {
    const regex = new RegExp(options.q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ firstName: regex }, { lastName: regex }, { email: regex }, { jobTitle: regex }];
  }
  const page = await paginate(User, filter, options);
  return { items: page.items.map((user) => directoryShape(user as Record<string, any>)), nextCursor: page.nextCursor };
}

export async function teamMembers(actor: { tenantId: string; userId: string }) {
  const reports = await User.find({
    tenantId: actor.tenantId,
    lineManagerId: actor.userId,
    status: { $in: ['ACTIVE', 'OFFBOARDING'] },
  }).lean();

  const ids = reports.map((user) => String(user._id));
  const [statuses, openTasks, reportsThisWeek, leaveBalances, leaveTypes] = await Promise.all([
    dailyStatusForUsers(actor.tenantId, ids),
    TaskAssignee.aggregate([
      { $match: { tenantId: actor.tenantId, userId: { $in: ids } } },
      { $lookup: { from: 'tasks', localField: 'taskId', foreignField: '_id', as: 'task' } },
      { $unwind: '$task' },
      { $match: { 'task.status': 'OPEN' } },
      { $group: { _id: '$userId', count: { $sum: 1 } } },
    ]),
    TaskReport.find({
      tenantId: actor.tenantId,
      authorId: { $in: ids },
      kind: 'WEEKLY',
      submittedAt: { $gte: new Date(Date.now() - 7 * 24 * 3600 * 1000) },
    }).lean(),
    LeaveBalance.find({ tenantId: actor.tenantId, userId: { $in: ids }, year: new Date().getUTCFullYear() }).lean(),
    LeaveType.find({ tenantId: actor.tenantId }).lean(),
  ]);

  const taskCounts = new Map(openTasks.map((row) => [String(row._id), Number(row.count)]));
  const reported = new Set(reportsThisWeek.map((report) => String(report.authorId)));
  const annualType = leaveTypes.find((type) => type.code === 'annual');

  return reports.map((user) => {
    const id = String(user._id);
    const balance = leaveBalances.find(
      (row) => String(row.userId) === id && String(row.leaveTypeId) === String(annualType?._id),
    );
    return {
      ...directoryShape(user),
      status: statuses.get(id) ?? 'OUT_OF_OFFICE',
      openTasks: taskCounts.get(id) ?? 0,
      reportStatus: reported.has(id) ? 'ON_TIME' : 'DUE',
      leaveLeft: balance ? Number(balance.granted) + Number(balance.carriedOver) - Number(balance.used) : 0,
    };
  });
}

export async function listPeople(
  actor: { tenantId: string },
  options: { status?: string; dept?: string; q?: string; limit?: number; cursor?: string } = {},
) {
  const filter: Record<string, unknown> = { tenantId: actor.tenantId };
  if (options.status) filter.status = options.status;
  if (options.dept) filter.departmentId = options.dept;
  if (options.q) {
    const regex = new RegExp(options.q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ firstName: regex }, { lastName: regex }, { email: regex }, { jobTitle: regex }];
  }
  const page = await paginate(User, filter, options);
  return {
    items: page.items.map((user) => ({
      ...directoryShape(user as Record<string, any>),
      status: (user as Record<string, any>).status,
      lineManagerId: (user as Record<string, any>).lineManagerId,
      employmentType: (user as Record<string, any>).employmentType,
      contractEndDate: (user as Record<string, any>).contractEndDate,
      primaryRole: (user as Record<string, any>).primaryRole,
    })),
    nextCursor: page.nextCursor,
  };
}

export async function getPerson(
  actor: { tenantId: string; userId: string; roles: Role[]; permissions: Set<any> },
  id: string,
) {
  const user = await User.findOne({ _id: id, tenantId: actor.tenantId }).lean();
  if (!user) throw ApiError.notFound('Employee not found');

  const isSelf = String(user._id) === actor.userId;
  const isManager = String(user.lineManagerId) === actor.userId;
  const canReadAll = can(actor, 'people.read.all');
  const canReadExec = can(actor, 'people.read.exec');

  if (!isSelf && !isManager && !canReadAll && !canReadExec) throw ApiError.notFound('Employee not found');
  if (user.isExecutive && !canReadExec && !isSelf) throw ApiError.notFound('Employee not found');

  const [department, balances, leaveTypes, documents, grants] = await Promise.all([
    user.departmentId ? Department.findOne({ _id: user.departmentId, tenantId: actor.tenantId }).lean() : null,
    LeaveBalance.find({ tenantId: actor.tenantId, userId: id, year: new Date().getUTCFullYear() }).lean(),
    LeaveType.find({ tenantId: actor.tenantId }).lean(),
    Document.find({ tenantId: actor.tenantId, ownerId: id }).lean(),
    RoleGrant.find({ tenantId: actor.tenantId, userId: id, revokedAt: null }).lean(),
  ]);

  return {
    ...directoryShape(user),
    status: user.status,
    phone: isSelf || canReadAll ? user.phone : undefined,
    lineManagerId: user.lineManagerId,
    employmentType: user.employmentType,
    contractEndDate: user.contractEndDate,
    hireDate: user.hireDate,
    department: department ? { id: String(department._id), name: department.name } : null,
    access: {
      primaryRole: user.primaryRole,
      primaryRoleLabel: ROLE_LABELS[user.primaryRole as Role] ?? user.primaryRole,
      extraRoles: grants.map((grant) => grant.roleCode),
      hierarchyLevel: user.hierarchyLevel,
    },
    leaveBalances: balances.map((balance) => {
      const type = leaveTypes.find((item) => String(item._id) === String(balance.leaveTypeId));
      return {
        leaveTypeId: balance.leaveTypeId,
        name: type?.name ?? 'Leave',
        granted: balance.granted,
        used: balance.used,
        carriedOver: balance.carriedOver,
        remaining: Number(balance.granted) + Number(balance.carriedOver) - Number(balance.used),
      };
    }),
    documents: documents.map((document) => ({
      id: String(document._id),
      name: document.name,
      category: document.category,
      status: document.status,
      expiresOn: document.expiresOn,
    })),
  };
}

export async function createPerson(
  actor: { tenantId: string; userId: string },
  input: {
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    jobTitle: string;
    departmentId?: string;
    lineManagerId?: string;
    hireDate: string;
    employmentType?: 'PERMANENT' | 'CONTRACT' | 'INTERN';
    role?: 'employee' | 'line_manager';
    contractEndDate?: string;
  },
) {
  const role: Role = input.role === 'line_manager' ? 'line_manager' : 'employee';
  const email = input.email.toLowerCase().trim();

  const existing = await User.findOne({ tenantId: actor.tenantId, email }).lean();
  if (existing) throw ApiError.conflict('An employee with this email already exists');

  const user = await User.create({
    tenantId: actor.tenantId,
    email,
    firstName: input.firstName,
    lastName: input.lastName,
    phone: input.phone,
    jobTitle: input.jobTitle,
    departmentId: input.departmentId,
    lineManagerId: input.lineManagerId,
    hireDate: input.hireDate,
    employmentType: input.employmentType ?? 'PERMANENT',
    contractEndDate: input.contractEndDate,
    primaryRole: role,
    hierarchyLevel: ROLE_LEVEL[role],
    status: 'INVITED',
    emailVerified: false,
  });

  const [leaveTypes] = await Promise.all([
    LeaveType.find({ tenantId: actor.tenantId }).lean(),
    NotificationSetting.create({ tenantId: actor.tenantId, userId: String(user._id) }),
    Streak.create({ tenantId: actor.tenantId, userId: String(user._id) }),
  ]);

  const year = new Date().getUTCFullYear();
  if (leaveTypes.length > 0) {
    await LeaveBalance.insertMany(
      leaveTypes.map((type) => ({
        tenantId: actor.tenantId,
        userId: String(user._id),
        leaveTypeId: String(type._id),
        year,
        granted: type.annualDays,
        used: 0,
        carriedOver: 0,
      })),
    );
  }

  await createInvites({
    tenantId: actor.tenantId,
    actorId: actor.userId,
    userIds: [String(user._id)],
  });

  await writeAudit({
    tenantId: actor.tenantId,
    actorId: actor.userId,
    action: 'people.created',
    entityType: 'user',
    entityId: String(user._id),
    metadata: { role },
  });

  return serialize(user);
}

export async function updatePerson(
  actor: { tenantId: string; userId: string },
  id: string,
  patch: Record<string, unknown>,
) {
  const allowed = [
    'firstName',
    'lastName',
    'phone',
    'jobTitle',
    'departmentId',
    'lineManagerId',
    'hireDate',
    'employmentType',
    'contractEndDate',
    'isExecutive',
  ];
  const update: Record<string, unknown> = {};
  for (const key of allowed) if (patch[key] !== undefined) update[key] = patch[key];

  if (patch.role !== undefined) {
    if (patch.role !== 'employee' && patch.role !== 'line_manager') {
      throw ApiError.forbidden('Elevated access must be requested through an access change request');
    }
    update.primaryRole = patch.role;
    update.hierarchyLevel = ROLE_LEVEL[patch.role as Role];
  }

  const user = await User.findOneAndUpdate(
    { _id: id, tenantId: actor.tenantId },
    { $set: update },
    { new: true, lean: true },
  );
  if (!user) throw ApiError.notFound('Employee not found');

  await writeAudit({
    tenantId: actor.tenantId,
    actorId: actor.userId,
    action: 'people.updated',
    entityType: 'user',
    entityId: id,
    metadata: { fields: Object.keys(update) },
  });

  return serialize(user);
}

const OFFBOARD_CHECKLIST = [
  'exit_interview',
  'handover',
  'return_equipment',
  'final_pay',
  'remove_from_tasks',
  'access_removal',
];

export async function offboard(
  actor: { tenantId: string; userId: string },
  id: string,
  input: { lastWorkingDay: string; reason: string; checklist?: string[] },
) {
  const user = await User.findOne({ _id: id, tenantId: actor.tenantId });
  if (!user) throw ApiError.notFound('Employee not found');

  const checklist = Object.fromEntries(
    OFFBOARD_CHECKLIST.map((item) => [item, (input.checklist ?? []).includes(item)]),
  );

  user.status = input.lastWorkingDay <= toIsoDate(new Date()) ? 'INACTIVE' : 'OFFBOARDING';
  user.lastWorkingDay = input.lastWorkingDay;
  user.offboarding = { reason: input.reason, checklist, startedAt: new Date() };
  await user.save();

  await writeAudit({
    tenantId: actor.tenantId,
    actorId: actor.userId,
    action: 'people.offboarded',
    entityType: 'user',
    entityId: id,
    metadata: { lastWorkingDay: input.lastWorkingDay },
  });

  return serialize(user);
}

export async function updateOffboardChecklist(
  actor: { tenantId: string; userId: string },
  id: string,
  item: string,
  done: boolean,
) {
  if (!OFFBOARD_CHECKLIST.includes(item)) throw ApiError.badRequest('Unknown checklist item');
  const user = await User.findOne({ _id: id, tenantId: actor.tenantId });
  if (!user) throw ApiError.notFound('Employee not found');

  const offboarding = (user.offboarding ?? {}) as Record<string, any>;
  offboarding.checklist = { ...(offboarding.checklist ?? {}), [item]: done };
  user.offboarding = offboarding;
  await user.save();
  return { checklist: offboarding.checklist };
}

export async function createAccessChangeRequest(
  actor: { tenantId: string; userId: string },
  input: { targetUserId: string; requestedRole: string; reason?: string },
) {
  if (!isRole(input.requestedRole) || !ELEVATED_ROLES.includes(input.requestedRole)) {
    throw ApiError.badRequest('Only elevated roles can be requested');
  }
  const target = await User.findOne({ _id: input.targetUserId, tenantId: actor.tenantId }).lean();
  if (!target) throw ApiError.notFound('Employee not found');

  const request = await AccessChangeRequest.create({
    tenantId: actor.tenantId,
    targetUserId: input.targetUserId,
    requestedRole: input.requestedRole,
    requestedBy: actor.userId,
    reason: input.reason,
    status: 'PENDING',
  });

  await writeAudit({
    tenantId: actor.tenantId,
    actorId: actor.userId,
    action: 'access.requested',
    entityType: 'access_change_request',
    entityId: String(request._id),
    metadata: { requestedRole: input.requestedRole, targetUserId: input.targetUserId },
  });

  return serialize(request);
}

export async function listAccessChangeRequests(actor: { tenantId: string }) {
  const requests = await AccessChangeRequest.find({ tenantId: actor.tenantId })
    .sort({ createdAt: -1 })
    .lean();
  return requests.map((request) => serialize(request));
}

export async function decideAccessChangeRequest(
  actor: { tenantId: string; userId: string },
  id: string,
  decision: 'APPROVED' | 'REJECTED',
) {
  const request = await AccessChangeRequest.findOne({ _id: id, tenantId: actor.tenantId });
  if (!request) throw ApiError.notFound('Request not found');
  if (request.status !== 'PENDING') throw ApiError.conflict('Request has already been decided');

  request.status = decision;
  request.decidedBy = actor.userId;
  request.decidedAt = new Date();
  await request.save();

  if (decision === 'APPROVED') {
    await grantRole(actor, request.targetUserId, request.requestedRole, true);
  }

  await writeAudit({
    tenantId: actor.tenantId,
    actorId: actor.userId,
    action: `access.${decision.toLowerCase()}`,
    entityType: 'access_change_request',
    entityId: id,
    metadata: { targetUserId: request.targetUserId, role: request.requestedRole },
  });

  return serialize(request);
}

export async function grantRole(
  actor: { tenantId: string; userId: string },
  userId: string,
  role: string,
  confirmed: boolean,
) {
  if (!isRole(role) || !ELEVATED_ROLES.includes(role)) {
    throw ApiError.badRequest('Only elevated roles can be granted');
  }
  if (!confirmed) throw ApiError.badRequest('Explicit confirmation is required');

  const target = await User.findOne({ _id: userId, tenantId: actor.tenantId }).lean();
  if (!target) throw ApiError.notFound('Employee not found');

  const grant = await RoleGrant.findOneAndUpdate(
    { tenantId: actor.tenantId, userId, roleCode: role },
    {
      $set: { grantedBy: actor.userId, confirmedAt: new Date(), revokedAt: null },
      $setOnInsert: { tenantId: actor.tenantId, userId, roleCode: role },
    },
    { upsert: true, new: true, lean: true },
  );

  await writeAudit({
    tenantId: actor.tenantId,
    actorId: actor.userId,
    action: 'access.granted',
    entityType: 'user',
    entityId: userId,
    metadata: { role },
  });

  return serialize(grant);
}

export async function revokeRole(
  actor: { tenantId: string; userId: string },
  userId: string,
  role: string,
) {
  const grant = await RoleGrant.findOneAndUpdate(
    { tenantId: actor.tenantId, userId, roleCode: role, revokedAt: null },
    { $set: { revokedAt: new Date() } },
    { new: true, lean: true },
  );
  if (!grant) throw ApiError.notFound('Role grant not found');

  await writeAudit({
    tenantId: actor.tenantId,
    actorId: actor.userId,
    action: 'access.revoked',
    entityType: 'user',
    entityId: userId,
    metadata: { role },
  });

  return { revoked: true };
}

export async function assignablePeople(
  actor: { tenantId: string; userId: string },
  options: { scope?: 'team' | 'everyone'; q?: string } = {},
) {
  const filter: Record<string, unknown> = {
    tenantId: actor.tenantId,
    status: { $in: ['ACTIVE', 'OFFBOARDING'] },
  };
  if (options.scope === 'team') filter.lineManagerId = actor.userId;
  if (options.q) {
    const regex = new RegExp(options.q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ firstName: regex }, { lastName: regex }, { jobTitle: regex }];
  }

  const users = await User.find(filter).limit(100).lean();
  const ids = users.map((user) => String(user._id));
  const [counts, statuses] = await Promise.all([
    TaskAssignee.aggregate([
      { $match: { tenantId: actor.tenantId, userId: { $in: ids } } },
      { $lookup: { from: 'tasks', localField: 'taskId', foreignField: '_id', as: 'task' } },
      { $unwind: '$task' },
      { $match: { 'task.status': 'OPEN' } },
      { $group: { _id: '$userId', count: { $sum: 1 } } },
    ]),
    dailyStatusForUsers(actor.tenantId, ids),
  ]);
  const countMap = new Map(counts.map((row) => [String(row._id), Number(row.count)]));

  return users.map((user) => {
    const id = String(user._id);
    const openTasks = countMap.get(id) ?? 0;
    const isDirectReport = String(user.lineManagerId) === actor.userId;
    return {
      ...directoryShape(user),
      isDirectReport,
      ...(isDirectReport
        ? {
            openTasks,
            workload: openTasks <= 1 ? 'LIGHT' : openTasks <= 4 ? 'NORMAL' : 'BUSY',
            status: statuses.get(id) ?? 'OUT_OF_OFFICE',
          }
        : {}),
    };
  });
}

export async function getPayslips(actor: { tenantId: string; userId: string }) {
  const payslips = await Payslip.find({ tenantId: actor.tenantId, userId: actor.userId })
    .sort({ createdAt: -1 })
    .lean();
  const runs = await PayrollRun.find({
    tenantId: actor.tenantId,
    _id: { $in: payslips.map((slip) => slip.runId) },
  }).lean();

  return payslips.map((slip) => {
    const run = runs.find((item) => String(item._id) === String(slip.runId));
    return {
      id: String(slip._id),
      runId: slip.runId,
      period: run?.period,
      payDate: run?.payDate,
      visibleFrom: slip.visibleFrom,
      documentId: slip.documentId,
    };
  });
}

export async function getDocuments(actor: { tenantId: string; userId: string }) {
  const documents = await Document.find({ tenantId: actor.tenantId, ownerId: actor.userId })
    .sort({ createdAt: -1 })
    .lean();
  return documents.map((document) => serialize(document));
}

export async function uploadDocument(
  actor: { tenantId: string; userId: string },
  input: {
    name: string;
    category: string;
    mimeType: string;
    sizeBytes: number;
    dataBase64?: string;
    isExecutive?: boolean;
  },
) {
  const storageKey = `${actor.tenantId}/${actor.userId}/${input.category}/${randomToken(12)}`;
  const document = await Document.create({
    tenantId: actor.tenantId,
    ownerId: actor.userId,
    category: input.category,
    name: input.name,
    storageKey,
    mimeType: input.mimeType,
    sizeBytes: input.sizeBytes,
    isExecutive: input.isExecutive ?? false,
    uploadedBy: actor.userId,
    scanStatus: 'PENDING',
  });
  return serialize(document);
}

export async function celebrationsToday(actor: { tenantId: string; userId: string }) {
  const now = new Date();
  const users = await User.find({
    tenantId: actor.tenantId,
    status: 'ACTIVE',
    birthdayPublic: true,
    birthDay: now.getUTCDate(),
    birthMonth: now.getUTCMonth() + 1,
  }).lean();

  const wishes = await Wish.find({
    tenantId: actor.tenantId,
    recipientId: { $in: users.map((user) => String(user._id)) },
    createdOn: toIsoDate(now),
  }).lean();

  return users.map((user) => ({
    id: String(user._id),
    firstName: user.firstName,
    lastName: user.lastName,
    photoUrl: user.photoUrl,
    jobTitle: user.jobTitle,
    day: user.birthDay,
    month: user.birthMonth,
    wishes: wishes
      .filter((wish) => String(wish.recipientId) === String(user._id))
      .map((wish) => ({ id: String(wish._id), senderId: wish.senderId, message: wish.message })),
  }));
}

export async function sendWish(
  actor: { tenantId: string; userId: string },
  recipientId: string,
  message: string,
) {
  const recipient = await User.findOne({ _id: recipientId, tenantId: actor.tenantId }).lean();
  if (!recipient) throw ApiError.notFound('Employee not found');

  const wish = await Wish.create({
    tenantId: actor.tenantId,
    recipientId,
    senderId: actor.userId,
    message,
    createdOn: toIsoDate(new Date()),
  });
  return serialize(wish);
}

export async function listDepartments(tenantId: string) {
  const departments = await Department.find({ tenantId }).sort({ name: 1 }).lean();
  return departments.map((department) => serialize(department));
}

export async function createDepartment(tenantId: string, name: string) {
  const department = await Department.create({ tenantId, name });
  return serialize(department);
}

export async function compensationFor(tenantId: string, userId: string) {
  return EmployeeCompensation.findOne({ tenantId, userId }).sort({ effectiveFrom: -1 }).lean();
}

export async function inviteForUser(tenantId: string, userId: string) {
  return Invite.findOne({ tenantId, userId }).sort({ createdAt: -1 }).lean();
}

export async function userById(tenantId: string, userId: string) {
  return User.findOne({ _id: userId, tenantId }).lean();
}

export async function taskCountFor(tenantId: string, userId: string) {
  return Task.countDocuments({ tenantId, createdBy: userId, status: 'OPEN' });
}

export async function hashInviteToken(token: string) {
  return sha256(token);
}
