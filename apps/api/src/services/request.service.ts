import {
  ApprovalChainTemplate,
  ApprovalStep,
  AttendanceCorrection,
  AttendanceEvent,
  Delegation,
  EmployeeBankAccount,
  EquipmentRequest,
  ExpenseClaim,
  LeaveBalance,
  LeaveRequest,
  LeaveType,
  Payout,
  Request,
  RoleGrant,
  User,
} from '../models';
import { can, type Permission } from '../rbac';
import { ApiError } from '../utils/ApiError';
import { addDays, toIsoDate, workingDaysBetween } from '../utils/dates';
import { uuidv7 } from '../utils/id';
import { paginate } from '../utils/pagination';
import { serialize } from '../utils/serialize';
import { writeAudit } from './audit.service';
import { notify } from './notification.service';
import { DEFAULT_SETTINGS, holidaySet } from './tenant.service';

type RequestType = 'LEAVE' | 'EXPENSE' | 'EQUIPMENT' | 'ATTENDANCE' | 'SALARY_ADJUSTMENT';

interface ActorLike {
  tenantId: string;
  userId: string;
  roles: string[];
  permissions: Set<Permission>;
  user: Record<string, any>;
  tenant: Record<string, any>;
}

async function findApprover(tenantId: string, role: string) {
  const direct = await User.findOne({ tenantId, primaryRole: role, status: 'ACTIVE' }).lean();
  if (direct) return direct;
  const grant = await RoleGrant.findOne({ tenantId, roleCode: role, revokedAt: null }).lean();
  if (!grant) return null;
  return User.findOne({ _id: grant.userId, tenantId, status: 'ACTIVE' }).lean();
}

interface ChainContext {
  tenantId: string;
  requester: Record<string, any>;
  type: RequestType;
  amountKobo?: number;
  workingDays?: number;
  settings: Record<string, any>;
}

async function buildSteps(context: ChainContext) {
  const template = await ApprovalChainTemplate.findOne({
    tenantId: context.tenantId,
    requestType: context.type,
    active: true,
  }).lean();

  const configured = template?.steps?.length
    ? template.steps
    : [
        { stepNumber: 1, roleRequired: 'line_manager' },
        { stepNumber: 2, roleRequired: 'hr_manager' },
        { stepNumber: 3, roleRequired: 'ceo' },
        { stepNumber: 4, roleRequired: 'finance_officer' },
      ];

  const usedApprovers = new Set<string>();
  const steps: Array<Record<string, unknown>> = [];

  for (const step of configured) {
    const stepNumber = Number(step.stepNumber);
    const roleRequired = String(step.roleRequired);
    let approver: Record<string, any> | null = null;
    let skipReason: string | undefined;

    if (roleRequired === 'line_manager') {
      approver = context.requester.lineManagerId
        ? await User.findOne({
            _id: context.requester.lineManagerId,
            tenantId: context.tenantId,
            status: 'ACTIVE',
          }).lean()
        : null;
      if (!approver) skipReason = 'Requester has no line manager';
    } else {
      approver = await findApprover(context.tenantId, roleRequired);
      if (!approver) skipReason = `No active ${roleRequired.replace('_', ' ')}`;
    }

    if (approver && String(approver._id) === String(context.requester._id)) {
      skipReason = 'The only available approver is the requester';
      approver = null;
    }
    if (approver && usedApprovers.has(String(approver._id))) {
      skipReason = 'This person already holds an earlier step';
      approver = null;
    }

    if (!skipReason) {
      if (roleRequired === 'ceo') {
        const aboveLeave =
          context.type === 'LEAVE' &&
          Number(context.workingDays ?? 0) > Number(context.settings.leaveExecutiveThresholdDays ?? 14);
        const aboveExpense =
          context.type === 'EXPENSE' &&
          Number(context.amountKobo ?? 0) > Number(context.settings.expenseExecutiveLimitKobo ?? 5_000_000);
        const aboveEquipment =
          context.type === 'EQUIPMENT' &&
          Number(context.amountKobo ?? 0) > Number(context.settings.equipmentExecutiveLimitKobo ?? 5_000_000);
        const always = context.type === 'SALARY_ADJUSTMENT';
        if (!aboveLeave && !aboveExpense && !aboveEquipment && !always) {
          skipReason = 'Below the executive threshold';
        }
      }
      if (roleRequired === 'finance_officer') {
        const needed =
          context.type === 'EXPENSE' ||
          context.type === 'SALARY_ADJUSTMENT' ||
          (context.type === 'EQUIPMENT' && Number(context.amountKobo ?? 0) > 0);
        if (!needed) skipReason = 'No payout is needed';
      }
      if (roleRequired === 'hr_manager' && context.type === 'ATTENDANCE') {
        skipReason = 'The day is outside a locked payroll period';
      }
    }

    if (approver) usedApprovers.add(String(approver._id));

    steps.push({
      tenantId: context.tenantId,
      stepNumber,
      roleRequired,
      approverId: approver ? String(approver._id) : undefined,
      status: skipReason ? 'SKIPPED' : 'PENDING',
      skipReason,
      dueAt: skipReason ? undefined : addDays(new Date(), 1),
    });
  }

  return steps;
}

async function createRequestWithSteps(input: {
  tenantId: string;
  requester: Record<string, any>;
  type: RequestType;
  title: string;
  summary?: string;
  amountKobo?: number;
  workingDays?: number;
  batchId?: string;
  previousRequestId?: string;
  settings: Record<string, any>;
}) {
  const request = await Request.create({
    tenantId: input.tenantId,
    type: input.type,
    requesterId: String(input.requester._id),
    status: 'PENDING',
    title: input.title,
    summary: input.summary,
    amountKobo: input.amountKobo,
    batchId: input.batchId,
    previousRequestId: input.previousRequestId,
    submittedAt: new Date(),
  });

  const steps = await buildSteps({
    tenantId: input.tenantId,
    requester: input.requester,
    type: input.type,
    amountKobo: input.amountKobo,
    workingDays: input.workingDays,
    settings: input.settings,
  });

  const pending = steps.filter((step) => step.status === 'PENDING');
  if (pending.length === 0) {
    request.status = 'APPROVED';
    request.completedAt = new Date();
    request.currentStep = undefined;
  } else {
    request.currentStep = Number(pending[0].stepNumber);
  }
  await request.save();

  if (steps.length > 0) {
    await ApprovalStep.insertMany(steps.map((step) => ({ ...step, requestId: String(request._id) })));
  }

  if (pending.length > 0) {
    const first = pending[0];
    if (first.approverId) {
      await notify({
        tenantId: input.tenantId,
        userId: String(first.approverId),
        type: 'request.pending',
        title: 'A request needs your approval',
        body: `${input.requester.firstName} ${input.requester.lastName}: ${input.title}`,
        link: `/requests/${request._id}/review`,
      });
    }
  } else {
    await applyApprovedRequest(String(request._id));
  }

  return request;
}

export async function createLeave(
  actor: ActorLike,
  input: {
    leaveTypeId?: string;
    type?: string;
    startDate: string;
    endDate: string;
    reason: string;
    documentId?: string;
  },
) {
  if (input.endDate < input.startDate) throw ApiError.badRequest('End date cannot be before start date');

  const leaveType = input.leaveTypeId
    ? await LeaveType.findOne({ _id: input.leaveTypeId, tenantId: actor.tenantId }).lean()
    : await LeaveType.findOne({
        tenantId: actor.tenantId,
        code: String(input.type ?? 'annual').toLowerCase(),
      }).lean();
  if (!leaveType) throw ApiError.notFound('Leave type not found');

  const holidays = await holidaySet(actor.tenantId);
  const workingDays = workingDaysBetween(input.startDate, input.endDate, holidays);
  if (workingDays <= 0) throw ApiError.badRequest('The selected dates contain no working days');

  const overlap = await Request.findOne({
    tenantId: actor.tenantId,
    requesterId: actor.userId,
    type: 'LEAVE',
    status: { $in: ['PENDING', 'APPROVED'] },
  }).lean();
  if (overlap) {
    const details = await LeaveRequest.findOne({
      tenantId: actor.tenantId,
      requestId: String(overlap._id),
      startDate: { $lte: input.endDate },
      endDate: { $gte: input.startDate },
    }).lean();
    if (details) throw ApiError.conflict('This leave overlaps an existing request');
  }

  const year = Number(input.startDate.slice(0, 4));
  const balance = await LeaveBalance.findOne({
    tenantId: actor.tenantId,
    userId: actor.userId,
    leaveTypeId: String(leaveType._id),
    year,
  }).lean();
  const remaining = balance
    ? Number(balance.granted) + Number(balance.carriedOver) - Number(balance.used)
    : 0;
  if (remaining < workingDays) {
    throw ApiError.unprocessable('Not enough leave balance', {
      remaining,
      requested: workingDays,
    });
  }

  if (
    leaveType.code === 'sick' &&
    leaveType.needsNoteAfterDays != null &&
    workingDays > Number(leaveType.needsNoteAfterDays) &&
    !input.documentId
  ) {
    throw ApiError.unprocessable('A medical note is required for this sick leave');
  }

  const settings = { ...DEFAULT_SETTINGS, ...(actor.tenant.settings ?? {}) };
  const request = await createRequestWithSteps({
    tenantId: actor.tenantId,
    requester: actor.user,
    type: 'LEAVE',
    title: `${leaveType.name} · ${workingDays} day${workingDays === 1 ? '' : 's'}`,
    summary: input.reason,
    workingDays,
    settings,
  });

  await LeaveRequest.create({
    tenantId: actor.tenantId,
    requestId: String(request._id),
    leaveTypeId: String(leaveType._id),
    startDate: input.startDate,
    endDate: input.endDate,
    workingDays,
    reason: input.reason,
    documentId: input.documentId,
  });

  await writeAudit({
    tenantId: actor.tenantId,
    actorId: actor.userId,
    action: 'request.created',
    entityType: 'request',
    entityId: String(request._id),
    metadata: { type: 'LEAVE', workingDays },
  });

  return getRequest(actor, String(request._id));
}

export async function createExpenses(
  actor: ActorLike,
  entries: Array<{
    category: 'TRAVEL' | 'MEALS' | 'OFFICE_SUPPLIES' | 'OTHER';
    amountKobo: number;
    spentOn: string;
    description: string;
    receiptDocumentId: string;
  }>,
) {
  if (entries.length === 0) throw ApiError.badRequest('Add at least one expense');
  const settings = { ...DEFAULT_SETTINGS, ...(actor.tenant.settings ?? {}) };
  const batchId = uuidv7();
  const created: string[] = [];

  for (const entry of entries) {
    if (entry.amountKobo <= 0) throw ApiError.badRequest('Amount must be greater than zero');
    if (!entry.receiptDocumentId) throw ApiError.badRequest('A receipt is required');

    const request = await createRequestWithSteps({
      tenantId: actor.tenantId,
      requester: actor.user,
      type: 'EXPENSE',
      title: `${entry.category.replace('_', ' ').toLowerCase()} claim`,
      summary: entry.description,
      amountKobo: entry.amountKobo,
      batchId,
      settings,
    });

    await ExpenseClaim.create({
      tenantId: actor.tenantId,
      requestId: String(request._id),
      category: entry.category,
      amountKobo: entry.amountKobo,
      spentOn: entry.spentOn,
      description: entry.description,
      receiptDocumentId: entry.receiptDocumentId,
    });
    created.push(String(request._id));
  }

  await writeAudit({
    tenantId: actor.tenantId,
    actorId: actor.userId,
    action: 'request.created',
    entityType: 'request',
    metadata: { type: 'EXPENSE', count: created.length, batchId },
  });

  return { batchId, requestIds: created };
}

export async function createEquipment(
  actor: ActorLike,
  entries: Array<{
    item: string;
    reason: string;
    urgency?: 'NORMAL' | 'URGENT';
    estimatedCostKobo?: number;
  }>,
) {
  if (entries.length === 0) throw ApiError.badRequest('Add at least one item');
  const settings = { ...DEFAULT_SETTINGS, ...(actor.tenant.settings ?? {}) };
  const batchId = uuidv7();
  const created: string[] = [];

  for (const entry of entries) {
    const request = await createRequestWithSteps({
      tenantId: actor.tenantId,
      requester: actor.user,
      type: 'EQUIPMENT',
      title: entry.item,
      summary: entry.reason,
      amountKobo: entry.estimatedCostKobo,
      batchId,
      settings,
    });
    await EquipmentRequest.create({
      tenantId: actor.tenantId,
      requestId: String(request._id),
      item: entry.item,
      reason: entry.reason,
      urgency: entry.urgency ?? 'NORMAL',
      estimatedCostKobo: entry.estimatedCostKobo,
    });
    created.push(String(request._id));
  }

  return { batchId, requestIds: created };
}

export async function createAttendanceCorrections(
  actor: ActorLike,
  entries: Array<{
    day: string;
    issue: 'FORGOT_IN' | 'FORGOT_OUT' | 'WRONG_TIME' | 'WRONG_PLACE';
    correctTime: string;
    reason: string;
  }>,
) {
  if (entries.length === 0) throw ApiError.badRequest('Add at least one correction');
  const settings = { ...DEFAULT_SETTINGS, ...(actor.tenant.settings ?? {}) };
  const batchId = uuidv7();
  const created: string[] = [];

  for (const entry of entries) {
    const request = await createRequestWithSteps({
      tenantId: actor.tenantId,
      requester: actor.user,
      type: 'ATTENDANCE',
      title: `Attendance correction · ${entry.day}`,
      summary: entry.reason,
      batchId,
      settings,
    });
    await AttendanceCorrection.create({
      tenantId: actor.tenantId,
      requestId: String(request._id),
      day: entry.day,
      issue: entry.issue,
      correctTime: entry.correctTime,
      reason: entry.reason,
    });
    created.push(String(request._id));
  }

  return { batchId, requestIds: created };
}

export async function listRequests(
  actor: { tenantId: string; userId: string },
  options: { type?: string; status?: string; limit?: number; cursor?: string } = {},
) {
  const filter: Record<string, unknown> = { tenantId: actor.tenantId, requesterId: actor.userId };
  if (options.type) filter.type = options.type;
  if (options.status) filter.status = options.status;

  const page = await paginate(Request, filter, options);
  return {
    items: page.items.map((request) => {
      const row = request as Record<string, any>;
      return {
        id: String(row._id),
        type: row.type,
        status: row.status,
        title: row.title,
        summary: row.summary,
        amountKobo: row.amountKobo,
        currentStep: row.currentStep,
        submittedAt: row.submittedAt,
        createdAt: row.createdAt,
      };
    }),
    nextCursor: page.nextCursor,
  };
}

async function canViewRequest(actor: ActorLike, request: Record<string, any>) {
  if (String(request.requesterId) === actor.userId) return true;
  const step = await ApprovalStep.findOne({
    tenantId: actor.tenantId,
    requestId: String(request._id),
    approverId: actor.userId,
  }).lean();
  if (step) return true;
  if (can(actor, 'request.approve.hr')) return true;
  if (can(actor, 'request.approve.exec')) {
    const execStep = await ApprovalStep.findOne({
      tenantId: actor.tenantId,
      requestId: String(request._id),
      roleRequired: 'ceo',
    }).lean();
    return Boolean(execStep);
  }
  return false;
}

async function teamImpact(tenantId: string, request: Record<string, any>) {
  if (request.type !== 'LEAVE') return null;
  const leave = await LeaveRequest.findOne({ tenantId, requestId: String(request._id) }).lean();
  if (!leave) return null;

  const requester = await User.findOne({ _id: request.requesterId, tenantId }).lean();
  const colleagues = await User.find({
    tenantId,
    departmentId: requester?.departmentId,
    _id: { $ne: request.requesterId },
    status: 'ACTIVE',
  }).lean();

  const overlapping = await Request.find({
    tenantId,
    requesterId: { $in: colleagues.map((user) => String(user._id)) },
    type: 'LEAVE',
    status: 'APPROVED',
  }).lean();
  const details = overlapping.length
    ? await LeaveRequest.find({
        tenantId,
        requestId: { $in: overlapping.map((item) => String(item._id)) },
        startDate: { $lte: leave.endDate },
        endDate: { $gte: leave.startDate },
      }).lean()
    : [];

  return {
    teamSize: colleagues.length + 1,
    othersOff: details.length,
    available: Math.max(0, colleagues.length - details.length),
    dates: { startDate: leave.startDate, endDate: leave.endDate },
  };
}

async function policyChecks(tenantId: string, request: Record<string, any>) {
  const checks: Array<{ key: string; label: string; passed: boolean; detail?: string }> = [];

  if (request.type === 'LEAVE') {
    const leave = await LeaveRequest.findOne({ tenantId, requestId: String(request._id) }).lean();
    if (leave) {
      const balance = await LeaveBalance.findOne({
        tenantId,
        userId: request.requesterId,
        leaveTypeId: leave.leaveTypeId,
        year: Number(leave.startDate.slice(0, 4)),
      }).lean();
      const remaining = balance
        ? Number(balance.granted) + Number(balance.carriedOver) - Number(balance.used)
        : 0;
      checks.push({
        key: 'within_balance',
        label: 'Within leave balance',
        passed: remaining >= Number(leave.workingDays),
        detail: `${remaining} day(s) remaining`,
      });
    }
  }

  if (request.type === 'EXPENSE' || request.type === 'EQUIPMENT') {
    const limit = 5_000_000;
    checks.push({
      key: 'under_limit',
      label: 'Under the executive limit',
      passed: Number(request.amountKobo ?? 0) <= limit,
      detail: Number(request.amountKobo ?? 0) > limit ? 'The CEO also signs' : undefined,
    });
  }

  if (request.type === 'ATTENDANCE') {
    const correction = await AttendanceCorrection.findOne({
      tenantId,
      requestId: String(request._id),
    }).lean();
    if (correction) {
      const event = await AttendanceEvent.findOne({
        tenantId,
        userId: request.requesterId,
        occurredAt: {
          $gte: new Date(`${correction.day}T00:00:00.000Z`),
          $lte: new Date(`${correction.day}T23:59:59.999Z`),
        },
      }).lean();
      checks.push({
        key: 'matches_clock_records',
        label: 'Matches clock records',
        passed: Boolean(event),
      });
    }
  }

  return checks;
}

export async function getRequest(actor: ActorLike, id: string) {
  const request = await Request.findOne({ _id: id, tenantId: actor.tenantId }).lean();
  if (!request) throw ApiError.notFound('Request not found');
  if (!(await canViewRequest(actor, request))) throw ApiError.notFound('Request not found');

  const [steps, requester, leave, expense, equipment, correction, impact, checks] =
    await Promise.all([
      ApprovalStep.find({ tenantId: actor.tenantId, requestId: id }).sort({ stepNumber: 1 }).lean(),
      User.findOne({ _id: request.requesterId, tenantId: actor.tenantId }).lean(),
      LeaveRequest.findOne({ tenantId: actor.tenantId, requestId: id }).lean(),
      ExpenseClaim.findOne({ tenantId: actor.tenantId, requestId: id }).lean(),
      EquipmentRequest.findOne({ tenantId: actor.tenantId, requestId: id }).lean(),
      AttendanceCorrection.findOne({ tenantId: actor.tenantId, requestId: id }).lean(),
      teamImpact(actor.tenantId, request),
      policyChecks(actor.tenantId, request),
    ]);

  return {
    ...serialize(request),
    requester: requester
      ? {
          id: String(requester._id),
          firstName: requester.firstName,
          lastName: requester.lastName,
          photoUrl: requester.photoUrl,
          jobTitle: requester.jobTitle,
          departmentId: requester.departmentId,
        }
      : null,
    steps: steps.map((step) => serialize(step)),
    details: {
      leave: leave ? serialize(leave) : null,
      expense: expense ? serialize(expense) : null,
      equipment: equipment ? serialize(equipment) : null,
      attendance: correction ? serialize(correction) : null,
    },
    teamImpact: impact,
    policyChecks: checks,
  };
}

export async function cancelRequest(actor: { tenantId: string; userId: string }, id: string) {
  const request = await Request.findOne({
    _id: id,
    tenantId: actor.tenantId,
    requesterId: actor.userId,
  });
  if (!request) throw ApiError.notFound('Request not found');
  if (!['PENDING', 'DRAFT'].includes(request.status)) {
    throw ApiError.conflict('Only pending requests can be cancelled');
  }
  request.status = 'CANCELLED';
  request.cancelledAt = new Date();
  await request.save();
  await ApprovalStep.updateMany(
    { tenantId: actor.tenantId, requestId: id, status: 'PENDING' },
    { $set: { status: 'SKIPPED', skipReason: 'Request cancelled' } },
  );
  return serialize(request);
}

export async function resubmitRequest(
  actor: ActorLike,
  id: string,
  input: { reason?: string } = {},
) {
  const previous = await Request.findOne({
    _id: id,
    tenantId: actor.tenantId,
    requesterId: actor.userId,
  }).lean();
  if (!previous) throw ApiError.notFound('Request not found');
  if (previous.status !== 'REJECTED') throw ApiError.conflict('Only rejected requests can be resubmitted');

  const settings = { ...DEFAULT_SETTINGS, ...(actor.tenant.settings ?? {}) };
  const leave = await LeaveRequest.findOne({ tenantId: actor.tenantId, requestId: id }).lean();
  const expense = await ExpenseClaim.findOne({ tenantId: actor.tenantId, requestId: id }).lean();
  const equipment = await EquipmentRequest.findOne({ tenantId: actor.tenantId, requestId: id }).lean();
  const correction = await AttendanceCorrection.findOne({ tenantId: actor.tenantId, requestId: id }).lean();

  const request = await createRequestWithSteps({
    tenantId: actor.tenantId,
    requester: actor.user,
    type: previous.type as RequestType,
    title: previous.title,
    summary: input.reason ?? previous.summary,
    amountKobo: previous.amountKobo,
    workingDays: leave?.workingDays,
    previousRequestId: id,
    settings,
  });

  if (leave) {
    await LeaveRequest.create({ ...leave, _id: undefined, requestId: String(request._id) });
  }
  if (expense) {
    await ExpenseClaim.create({ ...expense, _id: undefined, requestId: String(request._id) });
  }
  if (equipment) {
    await EquipmentRequest.create({ ...equipment, _id: undefined, requestId: String(request._id) });
  }
  if (correction) {
    await AttendanceCorrection.create({ ...correction, _id: undefined, requestId: String(request._id) });
  }

  return getRequest(actor, String(request._id));
}

function actorCanActOnStep(actor: ActorLike, step: Record<string, any>): boolean {
  if (step.status !== 'PENDING') return false;
  if (step.roleRequired === 'line_manager') return String(step.approverId) === actor.userId;
  if (step.roleRequired === 'hr_manager') return actor.roles.includes('hr_manager');
  if (step.roleRequired === 'ceo') return actor.roles.includes('ceo');
  if (step.roleRequired === 'finance_officer') {
    return actor.roles.includes('finance_officer') || actor.roles.includes('cfo');
  }
  return false;
}

export async function listApprovals(
  actor: ActorLike,
  options: { status?: string; limit?: number; cursor?: string } = {},
) {
  const status = options.status ?? 'PENDING';
  const roleSteps = actor.roles
    .map((role) =>
      role === 'line_manager'
        ? 'line_manager'
        : role === 'hr_manager'
          ? 'hr_manager'
          : role === 'ceo'
            ? 'ceo'
            : role === 'finance_officer' || role === 'cfo'
              ? 'finance_officer'
              : null,
    )
    .filter(Boolean) as string[];

  // A line-manager step is personal: only the named approver may see or act on it.
  const roleStepsWithoutLineManager = roleSteps.filter((role) => role !== 'line_manager');
  const scope: Array<Record<string, unknown>> = [{ approverId: actor.userId }];
  if (roleStepsWithoutLineManager.length > 0) {
    scope.push({ roleRequired: { $in: roleStepsWithoutLineManager } });
  }

  const steps = await ApprovalStep.find({ tenantId: actor.tenantId, status, $or: scope })
    .sort({ createdAt: -1 })
    .limit(Math.min(options.limit ?? 25, 100))
    .lean();

  const requests = await Request.find({
    tenantId: actor.tenantId,
    _id: { $in: steps.map((step) => step.requestId) },
  }).lean();
  const requesters = await User.find({
    tenantId: actor.tenantId,
    _id: { $in: requests.map((request) => request.requesterId) },
  }).lean();

  return steps
    .map((step) => {
      const request = requests.find((item) => String(item._id) === String(step.requestId));
      if (!request) return null;
      const requester = requesters.find((user) => String(user._id) === String(request.requesterId));
      return {
        stepId: String(step._id),
        requestId: String(request._id),
        stepNumber: step.stepNumber,
        roleRequired: step.roleRequired,
        type: request.type,
        status: request.status,
        title: request.title,
        summary: request.summary,
        amountKobo: request.amountKobo,
        submittedAt: request.submittedAt,
        requester: requester
          ? {
              id: String(requester._id),
              firstName: requester.firstName,
              lastName: requester.lastName,
              photoUrl: requester.photoUrl,
              jobTitle: requester.jobTitle,
            }
          : null,
      };
    })
    .filter(Boolean);
}

export async function getApproval(actor: ActorLike, id: string) {
  const request = await Request.findOne({ _id: id, tenantId: actor.tenantId }).lean();
  if (!request) throw ApiError.notFound('Request not found');

  const step = await ApprovalStep.findOne({
    tenantId: actor.tenantId,
    requestId: id,
    status: 'PENDING',
  })
    .sort({ stepNumber: 1 })
    .lean();
  if (!step || !actorCanActOnStep(actor, step)) throw ApiError.forbidden();

  return getRequest(actor, id);
}

async function actionStep(
  actor: ActorLike,
  id: string,
  action: 'APPROVED' | 'REJECTED',
  comment?: string,
) {
  const request = await Request.findOne({ _id: id, tenantId: actor.tenantId });
  if (!request) throw ApiError.notFound('Request not found');
  if (request.status !== 'PENDING') throw ApiError.conflict('This request is no longer pending');
  if (String(request.requesterId) === actor.userId) {
    throw ApiError.forbidden('You cannot approve your own request');
  }

  const step = await ApprovalStep.findOne({
    tenantId: actor.tenantId,
    requestId: id,
    status: 'PENDING',
  }).sort({ stepNumber: 1 });
  if (!step || !actorCanActOnStep(actor, step)) throw ApiError.forbidden();

  const alreadyActioned = await ApprovalStep.findOne({
    tenantId: actor.tenantId,
    requestId: id,
    approverId: actor.userId,
    status: { $in: ['APPROVED', 'REJECTED'] },
  }).lean();
  if (alreadyActioned) throw ApiError.forbidden('You cannot approve two steps of the same request');

  if (action === 'REJECTED' && !comment?.trim()) {
    throw ApiError.unprocessable('A comment is required to reject');
  }

  step.status = action;
  step.comment = comment;
  step.actionedAt = new Date();
  await step.save();

  if (action === 'REJECTED') {
    request.status = 'REJECTED';
    request.rejectionReason = comment;
    request.completedAt = new Date();
    await request.save();
    await ApprovalStep.updateMany(
      { tenantId: actor.tenantId, requestId: id, status: 'PENDING' },
      { $set: { status: 'SKIPPED', skipReason: 'Request rejected' } },
    );
    await notify({
      tenantId: actor.tenantId,
      userId: String(request.requesterId),
      type: 'request.rejected',
      title: 'Your request was rejected',
      body: comment,
      link: `/requests/${id}`,
    });
  } else {
    const next = await ApprovalStep.findOne({
      tenantId: actor.tenantId,
      requestId: id,
      status: 'PENDING',
    }).sort({ stepNumber: 1 });

    if (next) {
      request.currentStep = next.stepNumber;
      await request.save();
      if (next.approverId) {
        await notify({
          tenantId: actor.tenantId,
          userId: String(next.approverId),
          type: 'request.pending',
          title: 'A request needs your approval',
          body: request.title,
          link: `/requests/${id}/review`,
        });
      }
    } else {
      request.status = 'APPROVED';
      request.completedAt = new Date();
      request.currentStep = undefined;
      await request.save();
      await applyApprovedRequest(id);
      await notify({
        tenantId: actor.tenantId,
        userId: String(request.requesterId),
        type: 'request.approved',
        title: 'Your request was approved',
        body: request.title,
        link: `/requests/${id}`,
      });
    }
  }

  await writeAudit({
    tenantId: actor.tenantId,
    actorId: actor.userId,
    action: `request.${action.toLowerCase()}`,
    entityType: 'request',
    entityId: id,
    metadata: { step: step.stepNumber, comment },
  });

  return getRequest(actor, id);
}

export async function approve(actor: ActorLike, id: string, comment?: string) {
  return actionStep(actor, id, 'APPROVED', comment);
}

export async function reject(actor: ActorLike, id: string, comment: string) {
  return actionStep(actor, id, 'REJECTED', comment);
}

export async function applyApprovedRequest(requestId: string): Promise<void> {
  const request = await Request.findOne({ _id: requestId }).lean();
  if (!request) return;

  if (request.type === 'LEAVE') {
    const leave = await LeaveRequest.findOne({ tenantId: request.tenantId, requestId }).lean();
    if (leave) {
      await LeaveBalance.updateOne(
        {
          tenantId: request.tenantId,
          userId: request.requesterId,
          leaveTypeId: leave.leaveTypeId,
          year: Number(leave.startDate.slice(0, 4)),
        },
        { $inc: { used: Number(leave.workingDays) } },
      );
    }
  }

  if (request.type === 'EXPENSE') {
    const claim = await ExpenseClaim.findOne({ tenantId: request.tenantId, requestId }).lean();
    if (claim) {
      const bank = await EmployeeBankAccount.findOne({
        tenantId: request.tenantId,
        userId: request.requesterId,
        isPrimary: true,
      }).lean();
      await Payout.findOneAndUpdate(
        { tenantId: request.tenantId, expenseRequestId: requestId },
        {
          $setOnInsert: {
            tenantId: request.tenantId,
            expenseRequestId: requestId,
            payeeId: request.requesterId,
            amountKobo: claim.amountKobo,
            bankAccountId: bank ? String(bank._id) : '',
            status: 'READY',
          },
        },
        { upsert: true },
      );
    }
  }
}

export async function delegate(
  actor: { tenantId: string; userId: string },
  input: { delegateId: string; from: string; to: string },
) {
  if (input.delegateId === actor.userId) throw ApiError.badRequest('You cannot delegate to yourself');
  const delegate = await User.findOne({ _id: input.delegateId, tenantId: actor.tenantId }).lean();
  if (!delegate) throw ApiError.notFound('Delegate not found');

  const delegation = await Delegation.create({
    tenantId: actor.tenantId,
    approverId: actor.userId,
    delegateId: input.delegateId,
    from: new Date(input.from),
    to: new Date(input.to),
    active: true,
  });
  return serialize(delegation);
}

export async function requestCounts(tenantId: string, userId: string) {
  const [pending, approved, rejected] = await Promise.all([
    Request.countDocuments({ tenantId, requesterId: userId, status: 'PENDING' }),
    Request.countDocuments({ tenantId, requesterId: userId, status: 'APPROVED' }),
    Request.countDocuments({ tenantId, requesterId: userId, status: 'REJECTED' }),
  ]);
  return { pending, approved, rejected };
}

export async function leaveBalanceFor(tenantId: string, userId: string, year = new Date().getUTCFullYear()) {
  const [balances, types] = await Promise.all([
    LeaveBalance.find({ tenantId, userId, year }).lean(),
    LeaveType.find({ tenantId }).lean(),
  ]);
  return balances.map((balance) => {
    const type = types.find((item) => String(item._id) === String(balance.leaveTypeId));
    return {
      leaveTypeId: balance.leaveTypeId,
      code: type?.code,
      name: type?.name ?? 'Leave',
      granted: balance.granted,
      used: balance.used,
      carriedOver: balance.carriedOver,
      remaining: Number(balance.granted) + Number(balance.carriedOver) - Number(balance.used),
    };
  });
}

export async function upcomingLeave(tenantId: string, userId: string) {
  const requests = await Request.find({
    tenantId,
    requesterId: userId,
    type: 'LEAVE',
    status: 'APPROVED',
  }).lean();
  const details = await LeaveRequest.find({
    tenantId,
    requestId: { $in: requests.map((request) => String(request._id)) },
    endDate: { $gte: toIsoDate(new Date()) },
  })
    .sort({ startDate: 1 })
    .lean();
  return details.map((leave) => serialize(leave));
}
