import {
  AttendanceEvent,
  CalendarDay,
  Department,
  LeaveRequest,
  OfficeLocation,
  Request,
  Streak,
  User,
} from '../models';
import { can, type Permission } from '../rbac';
import { ApiError } from '../utils/ApiError';
import {
  addDays,
  eachDay,
  isWorkingDay,
  monthRange,
  timeToMinutes,
  toIsoDate,
} from '../utils/dates';
import { serialize } from '../utils/serialize';
import { DEFAULT_SETTINGS } from './tenant.service';
import type { DailyStatus } from './status.service';

function ipInCidr(ip: string, cidr: string): boolean {
  const [range, bitsRaw] = cidr.split('/');
  const bits = Number(bitsRaw ?? 32);
  const toNumber = (value: string) =>
    value.split('.').reduce((total, part) => (total << 8) + Number(part), 0) >>> 0;
  if (!range || Number.isNaN(bits)) return false;
  const mask = bits === 0 ? 0 : (0xffffffff << (32 - bits)) >>> 0;
  return (toNumber(ip) & mask) === (toNumber(range) & mask);
}

function distanceMeters(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6_371_000;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

async function locationCheck(
  tenantId: string,
  input: { workMode?: string; coordinates?: { lat: number; lng: number }; officeLocationId?: string; ip?: string },
): Promise<{ result: 'PASSED' | 'FAILED' | 'NOT_REQUIRED'; officeLocationId?: string }> {
  if (input.workMode === 'remote') return { result: 'NOT_REQUIRED' };

  const locations = await OfficeLocation.find({ tenantId }).lean();
  if (locations.length === 0) return { result: 'NOT_REQUIRED' };

  const location = input.officeLocationId
    ? locations.find((item) => String(item._id) === input.officeLocationId)
    : locations[0];
  if (!location) return { result: 'FAILED' };

  if (
    (location.method === 'GEOFENCE' || location.method === 'BOTH') &&
    input.coordinates &&
    location.latitude != null &&
    location.longitude != null
  ) {
    const distance = distanceMeters(input.coordinates, {
      lat: Number(location.latitude),
      lng: Number(location.longitude),
    });
    if (distance <= Number(location.radiusM ?? 100)) {
      return { result: 'PASSED', officeLocationId: String(location._id) };
    }
  }

  if (
    (location.method === 'IP' || location.method === 'BOTH') &&
    input.ip &&
    (location.allowedIpCidrs ?? []).some((cidr: string) => ipInCidr(input.ip!, cidr))
  ) {
    return { result: 'PASSED', officeLocationId: String(location._id) };
  }

  return { result: 'FAILED', officeLocationId: String(location._id) };
}

async function updateStreak(
  tenantId: string,
  userId: string,
  occurredAt: Date,
  workMode: string,
): Promise<void> {
  if (workMode === 'remote') return;

  const iso = toIsoDate(occurredAt);
  const [tenantHoliday, leave, streak] = await Promise.all([
    CalendarDay.findOne({ tenantId, day: iso }).lean(),
    Request.findOne({ tenantId, requesterId: userId, type: 'LEAVE', status: 'APPROVED' }).lean(),
    Streak.findOneAndUpdate(
      { tenantId, userId },
      { $setOnInsert: { tenantId, userId } },
      { upsert: true, new: true },
    ),
  ]);
  if (tenantHoliday || leave) return;
  if (!isWorkingDay(occurredAt)) return;
  if (streak.lastCountedDay === iso) return;

  const previous = streak.lastCountedDay ? new Date(`${streak.lastCountedDay}T00:00:00.000Z`) : null;
  const expectedPrevious = addDays(occurredAt, -1);
  const continues = previous ? toIsoDate(previous) === toIsoDate(expectedPrevious) : false;

  streak.currentStreak = continues ? streak.currentStreak + 1 : 1;
  streak.bestStreak = Math.max(streak.bestStreak, streak.currentStreak);
  streak.lastCountedDay = iso;
  await streak.save();
}

export async function clock(
  actor: { tenantId: string; userId: string; tenant: Record<string, any> },
  kind: 'CLOCK_IN' | 'CLOCK_OUT',
  input: {
    deviceTime?: string;
    coordinates?: { lat: number; lng: number };
    workMode?: 'office' | 'remote';
    source?: string;
    officeLocationId?: string;
    ip?: string;
  },
) {
  const occurredAt = new Date();
  const workMode = input.workMode ?? 'office';
  const check = await locationCheck(actor.tenantId, { ...input, workMode });

  const event = await AttendanceEvent.create({
    tenantId: actor.tenantId,
    userId: actor.userId,
    kind,
    occurredAt,
    deviceTime: input.deviceTime ? new Date(input.deviceTime) : occurredAt,
    workMode,
    locationCheck: check.result,
    officeLocationId: check.officeLocationId,
    source: input.source ?? 'WEB',
    driftFlag: input.deviceTime
      ? Math.abs(new Date(input.deviceTime).getTime() - occurredAt.getTime()) > 5 * 60 * 1000
      : false,
  });

  if (kind === 'CLOCK_IN') await updateStreak(actor.tenantId, actor.userId, occurredAt, workMode);

  const settings = { ...DEFAULT_SETTINGS, ...(actor.tenant.settings ?? {}) };
  const cutoff = timeToMinutes(String(settings.clockInCutoff ?? '09:00'));
  const minutes = occurredAt.getUTCHours() * 60 + occurredAt.getUTCMinutes();

  return {
    event: serialize(event),
    onTime: kind === 'CLOCK_IN' ? minutes <= cutoff : undefined,
    locationVerified: check.result === 'PASSED',
  };
}

export async function syncOffline(
  actor: { tenantId: string; userId: string },
  events: Array<{
    kind: 'CLOCK_IN' | 'CLOCK_OUT';
    occurredAt: string;
    deviceTime?: string;
    workMode?: 'office' | 'remote';
    source?: string;
  }>,
) {
  const created = [];
  for (const event of events) {
    const occurredAt = new Date(event.occurredAt);
    const deviceTime = event.deviceTime ? new Date(event.deviceTime) : occurredAt;
    created.push(
      await AttendanceEvent.create({
        tenantId: actor.tenantId,
        userId: actor.userId,
        kind: event.kind,
        occurredAt,
        deviceTime,
        workMode: event.workMode ?? 'office',
        locationCheck: 'NOT_REQUIRED',
        source: event.source ?? 'PWA',
        syncedOffline: true,
        driftFlag: Math.abs(deviceTime.getTime() - occurredAt.getTime()) > 5 * 60 * 1000,
      }),
    );
  }
  return { synced: created.length };
}

async function monthStatuses(
  tenantId: string,
  userIds: string[],
  month: string,
): Promise<Map<string, Map<string, DailyStatus>>> {
  const { start, end } = monthRange(month);
  const days = eachDay(start, end).map((day) => toIsoDate(day));

  const [closures, leaveRequests, events] = await Promise.all([
    CalendarDay.find({ tenantId, day: { $gte: days[0], $lte: days[days.length - 1] } }).lean(),
    Request.find({
      tenantId,
      requesterId: { $in: userIds },
      type: 'LEAVE',
      status: 'APPROVED',
    }).lean(),
    AttendanceEvent.find({
      tenantId,
      userId: { $in: userIds },
      kind: 'CLOCK_IN',
      occurredAt: { $gte: start, $lte: end },
    }).lean(),
  ]);

  const leaveDetails = leaveRequests.length
    ? await LeaveRequest.find({
        tenantId,
        requestId: { $in: leaveRequests.map((request) => String(request._id)) },
      }).lean()
    : [];

  const closureSet = new Set(closures.map((day) => String(day.day)));
  const result = new Map<string, Map<string, DailyStatus>>();

  for (const userId of userIds) {
    const perDay = new Map<string, DailyStatus>();
    const userLeave = leaveDetails.filter((leave) =>
      leaveRequests.some(
        (request) =>
          String(request._id) === String(leave.requestId) &&
          String(request.requesterId) === userId,
      ),
    );
    for (const day of days) {
      if (closureSet.has(day)) {
        perDay.set(day, 'OFFICE_CLOSED');
        continue;
      }
      if (userLeave.some((leave) => leave.startDate <= day && leave.endDate >= day)) {
        perDay.set(day, 'ON_LEAVE');
        continue;
      }
      const event = events.find(
        (item) => String(item.userId) === userId && toIsoDate(item.occurredAt) === day,
      );
      if (event) {
        perDay.set(
          day,
          event.workMode === 'remote'
            ? 'REMOTE'
            : event.locationCheck === 'PASSED' || event.locationCheck === 'NOT_REQUIRED'
              ? 'IN_OFFICE'
              : 'OUT_OF_OFFICE',
        );
        continue;
      }
      perDay.set(day, 'OUT_OF_OFFICE');
    }
    result.set(userId, perDay);
  }
  return result;
}

export async function calendar(actor: { tenantId: string; userId: string }, month: string) {
  const statuses = await monthStatuses(actor.tenantId, [actor.userId], month);
  const perDay = statuses.get(actor.userId) ?? new Map<string, DailyStatus>();
  const days = [...perDay.entries()].map(([day, status]) => ({ day, status }));
  const counts = days.reduce<Record<string, number>>((total, item) => {
    total[item.status] = (total[item.status] ?? 0) + 1;
    return total;
  }, {});
  return { month, days, counts };
}

export async function teamCalendar(
  actor: { tenantId: string; userId: string },
  month: string,
) {
  const reports = await User.find({
    tenantId: actor.tenantId,
    lineManagerId: actor.userId,
    status: { $in: ['ACTIVE', 'OFFBOARDING'] },
  }).lean();
  const ids = reports.map((user) => String(user._id));
  const statuses = await monthStatuses(actor.tenantId, ids, month);

  const days = new Map<string, { off: number; pending: number }>();
  for (const perDay of statuses.values()) {
    for (const [day, status] of perDay) {
      const entry = days.get(day) ?? { off: 0, pending: 0 };
      if (status === 'ON_LEAVE') entry.off += 1;
      days.set(day, entry);
    }
  }

  const pending = await Request.find({
    tenantId: actor.tenantId,
    requesterId: { $in: ids },
    type: 'LEAVE',
    status: 'PENDING',
  }).lean();
  const pendingDetails = pending.length
    ? await LeaveRequest.find({
        tenantId: actor.tenantId,
        requestId: { $in: pending.map((request) => String(request._id)) },
      }).lean()
    : [];
  for (const leave of pendingDetails) {
    for (const day of eachDay(new Date(`${leave.startDate}T00:00:00.000Z`), new Date(`${leave.endDate}T00:00:00.000Z`))) {
      const iso = toIsoDate(day);
      const entry = days.get(iso) ?? { off: 0, pending: 0 };
      entry.pending += 1;
      days.set(iso, entry);
    }
  }

  return {
    month,
    days: [...days.entries()].map(([day, value]) => ({ day, ...value })),
    whoIsOff: reports
      .filter((user) => {
        const perDay = statuses.get(String(user._id));
        return perDay && [...perDay.values()].includes('ON_LEAVE');
      })
      .map((user) => ({ id: String(user._id), firstName: user.firstName, lastName: user.lastName })),
  };
}

export async function companyLeaveHeat(actor: { tenantId: string }, month: string) {
  const users = await User.find({ tenantId: actor.tenantId, status: 'ACTIVE' }).lean();
  const statuses = await monthStatuses(
    actor.tenantId,
    users.map((user) => String(user._id)),
    month,
  );
  const departments = await Department.find({ tenantId: actor.tenantId }).lean();

  const perDay = new Map<string, number>();
  const perDepartment = new Map<string, number>();
  for (const [userId, days] of statuses) {
    const user = users.find((item) => String(item._id) === userId);
    for (const [day, status] of days) {
      if (status !== 'ON_LEAVE') continue;
      perDay.set(day, (perDay.get(day) ?? 0) + 1);
      const departmentId = String(user?.departmentId ?? 'unassigned');
      perDepartment.set(departmentId, (perDepartment.get(departmentId) ?? 0) + 1);
    }
  }

  return {
    month,
    days: [...perDay.entries()].map(([day, count]) => ({ day, count })),
    departments: [...perDepartment.entries()].map(([departmentId, count]) => ({
      departmentId,
      name: departments.find((department) => String(department._id) === departmentId)?.name ?? 'Unassigned',
      count,
    })),
  };
}

export async function getStreak(tenantId: string, userId: string) {
  const streak = await Streak.findOneAndUpdate(
    { tenantId, userId },
    { $setOnInsert: { tenantId, userId } },
    { upsert: true, new: true, lean: true },
  );
  return serialize(streak);
}

export async function todayAttendance(tenantId: string, userId: string) {
  const iso = toIsoDate(new Date());
  const events = await AttendanceEvent.find({
    tenantId,
    userId,
    occurredAt: {
      $gte: new Date(`${iso}T00:00:00.000Z`),
      $lte: new Date(`${iso}T23:59:59.999Z`),
    },
  })
    .sort({ occurredAt: 1 })
    .lean();
  return events.map((event) => serialize(event));
}

/**
 * HR view of one person's month: the same day-by-day statuses the employee
 * sees, plus the raw clock events so HR can check a correction request.
 */
export async function personCalendar(
actor: { tenantId: string; permissions: Set<Permission> },
userId: string,
month: string,
) {
const user = await User.findOne({ _id: userId, tenantId: actor.tenantId }).lean();
if (!user) throw ApiError.notFound('Employee not found');
if (user.isExecutive && !can(actor, 'people.read.exec')) throw ApiError.notFound('Employee not found');

const statuses = await monthStatuses(actor.tenantId, [userId], month);
const perDay = statuses.get(userId) ?? new Map<string, DailyStatus>();
const { start, end } = monthRange(month);
const events = await AttendanceEvent.find({
tenantId: actor.tenantId,
userId,
occurredAt: { $gte: start, $lte: end },
})
.sort({ occurredAt: 1 })
.lean();

const days = [...perDay.entries()].map(([day, status]) => ({ day, status }));
const counts = days.reduce<Record<string, number>>((total, item) => {
total[item.status] = (total[item.status] ?? 0) + 1;
return total;
}, {});

return {
month,
employee: {
id: String(user._id),
firstName: user.firstName,
lastName: user.lastName,
jobTitle: user.jobTitle,
departmentId: user.departmentId,
},
days,
counts,
events: events.map((event) => serialize(event)),
};
}

export async function requireOfficeLocation(tenantId: string, id: string) {
  const location = await OfficeLocation.findOne({ _id: id, tenantId }).lean();
  if (!location) throw ApiError.notFound('Office location not found');
  return serialize(location);
}
