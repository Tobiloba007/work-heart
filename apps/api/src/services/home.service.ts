import { Notification, Payout, PayrollRun, Remittance, Request, Task, User } from '../models';
import { can, type Permission } from '../rbac';
import { toIsoDate } from '../utils/dates';
import { getStreak, todayAttendance } from './attendance.service';
import { listActiveNotices } from './notice.service';
import { listApprovals } from './request.service';
import { dailyStatusForUsers } from './status.service';
import { listTasks } from './task.service';
import { celebrationsToday, profileCompleteness, teamMembers } from './user.service';

interface ActorLike {
  tenantId: string;
  userId: string;
  roles: string[];
  permissions: Set<Permission>;
  user: Record<string, any>;
  tenant: Record<string, any>;
}

export async function getHome(actor: ActorLike) {
  const [notices, attendance, streak, tasks, unread, celebrations] = await Promise.all([
    listActiveNotices(actor),
    todayAttendance(actor.tenantId, actor.userId),
    getStreak(actor.tenantId, actor.userId),
    listTasks(actor, { status: 'OPEN', limit: 5 }),
    Notification.countDocuments({ tenantId: actor.tenantId, userId: actor.userId, readAt: null }),
    celebrationsToday(actor),
  ]);

  const cards: Record<string, unknown> = {
    notices: notices.slice(0, 3),
    clock: {
      events: attendance,
      clockedIn: attendance.some((event) => (event as Record<string, any>).kind === 'CLOCK_IN'),
      streak,
    },
    tasks: tasks.items,
    notifications: { unread },
    celebrations,
    profileCompleteness: profileCompleteness(actor.user),
  };

  if (can(actor, 'request.approve.step1') || can(actor, 'request.approve.hr') || can(actor, 'request.approve.exec')) {
    const approvals = await listApprovals(actor, { status: 'PENDING', limit: 5 });
    cards.approvals = { count: approvals.length, items: approvals };
  }

  if (can(actor, 'team.read')) {
    const team = await teamMembers(actor);
    cards.team = {
      count: team.length,
      onLeave: team.filter((member) => member.status === 'ON_LEAVE').length,
      members: team.slice(0, 8),
    };
  }

  if (can(actor, 'people.read.all')) {
    const [employees, onLeave, waiting] = await Promise.all([
      User.countDocuments({ tenantId: actor.tenantId, status: 'ACTIVE' }),
      Request.countDocuments({
        tenantId: actor.tenantId,
        type: 'LEAVE',
        status: 'APPROVED',
      }),
      Request.countDocuments({ tenantId: actor.tenantId, status: 'PENDING' }),
    ]);
    const statuses = await dailyStatusForUsers(
      actor.tenantId,
      (await User.find({ tenantId: actor.tenantId, status: 'ACTIVE' }).lean()).map((user) => String(user._id)),
    );
    cards.hrNumbers = {
      employees,
      workingToday: [...statuses.values()].filter((status) => status === 'IN_OFFICE' || status === 'REMOTE').length,
      onLeave,
      waitingForHr: waiting,
    };
  }

  if (can(actor, 'finance.payout.view') || can(actor, 'payroll.prepare') || can(actor, 'payroll.approve')) {
  const [readyToPay, releaseNeeded, remittancesDue, openRun] = await Promise.all([
    Payout.find({ tenantId: actor.tenantId, status: 'READY' }).lean(),
    Payout.countDocuments({ tenantId: actor.tenantId, status: 'RELEASE_NEEDED' }),
    Remittance.countDocuments({ tenantId: actor.tenantId, status: { $ne: 'REMITTED' } }),
    PayrollRun.findOne({
      tenantId: actor.tenantId,
      status: { $in: ['DRAFT', 'HR_REVIEW', 'CFO_APPROVAL'] },
    })
      .sort({ period: -1 })
      .lean(),
  ]);
  cards.finance = {
    payoutsToPay: readyToPay.length,
    payoutsToPayKobo: readyToPay.reduce((total, payout) => total + Number(payout.amountKobo), 0),
    payoutsNeedingRelease: releaseNeeded,
    remittancesDue,
    currentRun: openRun
      ? { id: String(openRun._id), period: openRun.period, status: openRun.status, payDate: openRun.payDate }
      : null,
  };
}

if (can(actor, 'task.create')) {
    cards.openTasksCreated = await Task.countDocuments({
      tenantId: actor.tenantId,
      createdBy: actor.userId,
      status: 'OPEN',
    });
  }

  return { date: toIsoDate(new Date()), cards };
}
