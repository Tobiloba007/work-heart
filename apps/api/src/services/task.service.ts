import { Task, TaskAssignee, TaskReport, User } from '../models';
import { can, type Permission } from '../rbac';
import { ApiError } from '../utils/ApiError';
import {
  addDays,
  lastWorkingDayOfMonth,
  previousWorkingDay,
  toIsoDate,
} from '../utils/dates';
import { paginate } from '../utils/pagination';
import { serialize } from '../utils/serialize';
import { notify } from './notification.service';
import { holidaySet } from './tenant.service';

interface ActorLike {
  tenantId: string;
  userId: string;
  roles: string[];
  permissions: Set<Permission>;
  user: Record<string, any>;
}

async function assigneeIdsFor(taskId: string, tenantId: string): Promise<string[]> {
  const rows = await TaskAssignee.find({ tenantId, taskId }).lean();
  return rows.map((row) => String(row.userId));
}

async function canViewTask(actor: ActorLike, task: Record<string, any>): Promise<boolean> {
  if (String(task.createdBy) === actor.userId) return true;
  const assignees = await assigneeIdsFor(String(task._id), actor.tenantId);
  if (assignees.includes(actor.userId)) return true;
  if (can(actor, 'team.read')) {
    const reports = await User.find({
      tenantId: actor.tenantId,
      lineManagerId: actor.userId,
      _id: { $in: assignees },
    }).lean();
    if (reports.length > 0) return true;
  }
  return can(actor, 'people.read.all');
}

async function canManageTask(actor: ActorLike, task: Record<string, any>): Promise<boolean> {
  if (!can(actor, 'task.manage')) return false;
  if (String(task.createdBy) === actor.userId) return true;
  if (can(actor, 'people.read.all')) return true;
  const assignees = await assigneeIdsFor(String(task._id), actor.tenantId);
  const reports = await User.find({
    tenantId: actor.tenantId,
    lineManagerId: actor.userId,
    _id: { $in: assignees },
  }).lean();
  return reports.length > 0;
}

async function taskShape(task: Record<string, any>, tenantId: string) {
  const [assignees, reports] = await Promise.all([
    TaskAssignee.find({ tenantId, taskId: String(task._id) }).lean(),
    TaskReport.find({ tenantId, taskId: String(task._id) }).sort({ submittedAt: -1 }).limit(5).lean(),
  ]);
  const users = await User.find({
    tenantId,
    _id: { $in: assignees.map((assignee) => assignee.userId) },
  }).lean();

  return {
    ...serialize(task),
    assignees: assignees.map((assignee) => {
      const user = users.find((item) => String(item._id) === String(assignee.userId));
      return {
        id: String(assignee.userId),
        firstName: user?.firstName,
        lastName: user?.lastName,
        photoUrl: user?.photoUrl,
        jobTitle: user?.jobTitle,
        isLead: assignee.isLead,
      };
    }),
    recentReports: reports.map((report) => serialize(report)),
  };
}

export async function listTasks(
  actor: ActorLike,
  options: { status?: string; limit?: number; cursor?: string } = {},
) {
  const assignments = await TaskAssignee.find({ tenantId: actor.tenantId, userId: actor.userId }).lean();
  const scope: Array<Record<string, unknown>> = [
    { createdBy: actor.userId },
    { _id: { $in: assignments.map((row) => row.taskId) } },
  ];
  // S-TASK-M1: a line manager also sees tasks their direct reports are on.
  if (can(actor, 'team.read')) {
    const reports = await User.find({
      tenantId: actor.tenantId,
      lineManagerId: actor.userId,
      status: { $in: ['ACTIVE', 'OFFBOARDING'] },
    }).lean();
    if (reports.length > 0) {
      const reportTasks = await TaskAssignee.find({
        tenantId: actor.tenantId,
        userId: { $in: reports.map((report) => String(report._id)) },
      }).lean();
      scope.push({ _id: { $in: reportTasks.map((row) => row.taskId) } });
    }
  }
  const filter: Record<string, unknown> = { tenantId: actor.tenantId, $or: scope };
  if (options.status) filter.status = options.status;

  const page = await paginate(Task, filter, options);
  return {
    items: await Promise.all(page.items.map((task) => taskShape(task as Record<string, any>, actor.tenantId))),
    nextCursor: page.nextCursor,
  };
}

export async function getTask(actor: ActorLike, id: string) {
  const task = await Task.findOne({ _id: id, tenantId: actor.tenantId }).lean();
  if (!task) throw ApiError.notFound('Task not found');
  if (!(await canViewTask(actor, task))) throw ApiError.notFound('Task not found');
  return taskShape(task, actor.tenantId);
}

export async function getTaskPeople(
  actor: ActorLike,
  id: string,
  options: { q?: string; limit?: number; cursor?: string } = {},
) {
  const task = await Task.findOne({ _id: id, tenantId: actor.tenantId }).lean();
  if (!task) throw ApiError.notFound('Task not found');
  if (!(await canViewTask(actor, task))) throw ApiError.notFound('Task not found');

  const assignments = await TaskAssignee.find({ tenantId: actor.tenantId, taskId: id }).lean();
  const filter: Record<string, unknown> = {
    tenantId: actor.tenantId,
    _id: { $in: assignments.map((row) => row.userId) },
  };
  if (options.q) {
    const regex = new RegExp(options.q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ firstName: regex }, { lastName: regex }, { jobTitle: regex }];
  }
  const page = await paginate(User, filter, options);
  return {
    items: page.items.map((user) => {
      const row = user as Record<string, any>;
      const assignment = assignments.find((item) => String(item.userId) === String(row._id));
      return {
        id: String(row._id),
        firstName: row.firstName,
        lastName: row.lastName,
        photoUrl: row.photoUrl,
        jobTitle: row.jobTitle,
        isLead: assignment?.isLead ?? false,
      };
    }),
    nextCursor: page.nextCursor,
  };
}

export async function createTask(
  actor: ActorLike,
  input: {
    title: string;
    description?: string;
    assigneeIds: string[];
    leadId?: string;
    dueAt?: string;
    priority?: 'LOW' | 'MEDIUM' | 'HIGH';
    requiresDaily?: boolean;
    requiresWeekly?: boolean;
    requiresMonthly?: boolean;
  },
) {
  if (input.assigneeIds.length === 0) throw ApiError.badRequest('Assign at least one person');

  const users = await User.find({
    tenantId: actor.tenantId,
    _id: { $in: input.assigneeIds },
    status: { $in: ['ACTIVE', 'OFFBOARDING'] },
  }).lean();
  if (users.length !== input.assigneeIds.length) throw ApiError.badRequest('One or more people were not found');

  const task = await Task.create({
    tenantId: actor.tenantId,
    title: input.title,
    description: input.description,
    createdBy: actor.userId,
    dueAt: input.dueAt ? new Date(input.dueAt) : undefined,
    priority: input.priority ?? 'MEDIUM',
    requiresDaily: input.requiresDaily ?? true,
    requiresWeekly: input.requiresWeekly ?? true,
    requiresMonthly: input.requiresMonthly ?? false,
  });

  await TaskAssignee.insertMany(
    input.assigneeIds.map((userId) => ({
      tenantId: actor.tenantId,
      taskId: String(task._id),
      userId,
      isLead: userId === (input.leadId ?? input.assigneeIds[0]),
    })),
  );

  await Promise.all(
    input.assigneeIds.map((userId) =>
      notify({
        tenantId: actor.tenantId,
        userId,
        type: 'task.assigned',
        title: 'You were added to a task',
        body: input.title,
        link: `/tasks/${task._id}`,
      }),
    ),
  );

  return getTask(actor, String(task._id));
}

export async function updateTask(
  actor: ActorLike,
  id: string,
  patch: {
    title?: string;
    description?: string;
    dueAt?: string;
    priority?: 'LOW' | 'MEDIUM' | 'HIGH';
    status?: 'OPEN' | 'DONE' | 'CANCELLED';
    addAssigneeIds?: string[];
    removeAssigneeIds?: string[];
    leadId?: string;
    requiresDaily?: boolean;
    requiresWeekly?: boolean;
    requiresMonthly?: boolean;
  },
) {
  const task = await Task.findOne({ _id: id, tenantId: actor.tenantId });
  if (!task) throw ApiError.notFound('Task not found');
  if (!(await canManageTask(actor, task.toObject()))) throw ApiError.forbidden();

  const update: Record<string, unknown> = {};
  for (const key of ['title', 'description', 'priority', 'requiresDaily', 'requiresWeekly', 'requiresMonthly'] as const) {
    if (patch[key] !== undefined) update[key] = patch[key];
  }
  if (patch.dueAt !== undefined) update.dueAt = new Date(patch.dueAt);
  if (patch.status !== undefined) {
    update.status = patch.status;
    if (patch.status === 'DONE') {
      update.completedBy = actor.userId;
      update.completedAt = new Date();
    }
  }
  await Task.updateOne({ _id: id, tenantId: actor.tenantId }, { $set: update });

  if (patch.addAssigneeIds?.length) {
    await TaskAssignee.bulkWrite(
      patch.addAssigneeIds.map((userId) => ({
        updateOne: {
          filter: { tenantId: actor.tenantId, taskId: id, userId },
          update: { $setOnInsert: { tenantId: actor.tenantId, taskId: id, userId, isLead: false } },
          upsert: true,
        },
      })),
    );
  }
  if (patch.removeAssigneeIds?.length) {
    await TaskAssignee.deleteMany({
      tenantId: actor.tenantId,
      taskId: id,
      userId: { $in: patch.removeAssigneeIds },
    });
  }
  if (patch.leadId) {
    await TaskAssignee.updateMany({ tenantId: actor.tenantId, taskId: id }, { $set: { isLead: false } });
    await TaskAssignee.updateOne(
      { tenantId: actor.tenantId, taskId: id, userId: patch.leadId },
      { $set: { isLead: true } },
    );
  }

  return getTask(actor, id);
}

function reportDeadline(kind: 'DAILY' | 'WEEKLY' | 'MONTHLY', periodDate: string, holidays: Set<string>) {
  if (kind === 'DAILY') return new Date(`${periodDate}T17:00:00.000Z`);
  if (kind === 'WEEKLY') {
    const date = new Date(`${periodDate}T00:00:00.000Z`);
    const day = date.getUTCDay();
    const friday = addDays(date, (5 - day + 7) % 7);
    const iso = toIsoDate(friday);
    const dueDay = holidays.has(iso) ? previousWorkingDay(friday, holidays) : iso;
    return new Date(`${dueDay}T17:00:00.000Z`);
  }
  const month = periodDate.slice(0, 7);
  return new Date(`${lastWorkingDayOfMonth(month, holidays)}T17:00:00.000Z`);
}

export async function submitReport(
  actor: ActorLike,
  taskId: string,
  input: {
    kind: 'DAILY' | 'WEEKLY' | 'MONTHLY';
    periodDate?: string;
    body: Record<string, unknown>;
    documentId?: string;
  },
) {
  const task = await Task.findOne({ _id: taskId, tenantId: actor.tenantId }).lean();
  if (!task) throw ApiError.notFound('Task not found');

  const assignment = await TaskAssignee.findOne({
    tenantId: actor.tenantId,
    taskId,
    userId: actor.userId,
  }).lean();
  if (!assignment) throw ApiError.forbidden('Only people on this task can submit a report');

  const periodDate = input.periodDate ?? toIsoDate(new Date());
  const holidays = await holidaySet(actor.tenantId);
  const deadline = reportDeadline(input.kind, periodDate, holidays);
  const submittedAt = new Date();

  const report = await TaskReport.findOneAndUpdate(
    {
      tenantId: actor.tenantId,
      taskId,
      authorId: actor.userId,
      kind: input.kind,
      periodDate,
    },
    {
      $set: {
        body: input.body,
        documentId: input.documentId,
        submittedAt,
        onTime: submittedAt <= deadline,
      },
      $setOnInsert: {
        tenantId: actor.tenantId,
        taskId,
        authorId: actor.userId,
        kind: input.kind,
        periodDate,
      },
    },
    { upsert: true, new: true, lean: true },
  );

  if (task.createdBy) {
    await notify({
      tenantId: actor.tenantId,
      userId: String(task.createdBy),
      type: 'report.submitted',
      title: 'A report was submitted',
      body: `${actor.user.firstName} submitted a ${input.kind.toLowerCase()} report`,
      link: `/tasks/${taskId}`,
    });
  }

  return serialize(report);
}

export async function listReports(actor: ActorLike, taskId: string) {
  const task = await Task.findOne({ _id: taskId, tenantId: actor.tenantId }).lean();
  if (!task) throw ApiError.notFound('Task not found');
  if (!(await canViewTask(actor, task))) throw ApiError.notFound('Task not found');

  const reports = await TaskReport.find({ tenantId: actor.tenantId, taskId })
    .sort({ submittedAt: -1 })
    .lean();
  return reports.map((report) => serialize(report));
}

export async function teamReports(actor: ActorLike, taskId: string) {
  const task = await Task.findOne({ _id: taskId, tenantId: actor.tenantId }).lean();
  if (!task) throw ApiError.notFound('Task not found');
  if (!(await canManageTask(actor, task))) throw ApiError.forbidden();

  const assignments = await TaskAssignee.find({ tenantId: actor.tenantId, taskId }).lean();
  const users = await User.find({
    tenantId: actor.tenantId,
    _id: { $in: assignments.map((row) => row.userId) },
  }).lean();

  const weekStart = addDays(new Date(), -new Date().getUTCDay() + 1);
  const reports = await TaskReport.find({
    tenantId: actor.tenantId,
    taskId,
    kind: 'WEEKLY',
    submittedAt: { $gte: weekStart },
  }).lean();
  const submitted = new Set(reports.map((report) => String(report.authorId)));

  return {
    expected: assignments.length,
    submitted: submitted.size,
    missing: users
      .filter((user) => !submitted.has(String(user._id)))
      .map((user) => ({
        id: String(user._id),
        firstName: user.firstName,
        lastName: user.lastName,
        photoUrl: user.photoUrl,
      })),
  };
}
