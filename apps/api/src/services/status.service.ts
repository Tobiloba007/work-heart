import { AttendanceEvent, CalendarDay, LeaveRequest, Request } from '../models';
import { toIsoDate } from '../utils/dates';

export type DailyStatus = 'OFFICE_CLOSED' | 'ON_LEAVE' | 'REMOTE' | 'IN_OFFICE' | 'OUT_OF_OFFICE';

export const DAILY_STATUS_LABELS: Record<DailyStatus, string> = {
  OFFICE_CLOSED: 'Office closed',
  ON_LEAVE: 'On leave',
  REMOTE: 'Remote',
  IN_OFFICE: 'In the office',
  OUT_OF_OFFICE: 'Out of office',
};

export async function dailyStatusForUsers(
  tenantId: string,
  userIds: string[],
  day: Date | string = new Date(),
): Promise<Map<string, DailyStatus>> {
  const iso = toIsoDate(day);
  const start = new Date(`${iso}T00:00:00.000Z`);
  const end = new Date(`${iso}T23:59:59.999Z`);

  const [closure, leaveRequests, events] = await Promise.all([
    CalendarDay.findOne({ tenantId, day: iso }).lean(),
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

  const leaveIds = leaveRequests.map((request) => String(request._id));
  const leaveDetails = leaveIds.length
    ? await LeaveRequest.find({
        tenantId,
        requestId: { $in: leaveIds },
        startDate: { $lte: iso },
        endDate: { $gte: iso },
      }).lean()
    : [];
  const onLeave = new Set(leaveDetails.map((leave) => String(leave.requestId)));

  const result = new Map<string, DailyStatus>();
  for (const userId of userIds) {
    if (closure) {
      result.set(userId, 'OFFICE_CLOSED');
      continue;
    }
    const hasLeave = leaveRequests.some(
      (request) => String(request.requesterId) === userId && onLeave.has(String(request._id)),
    );
    if (hasLeave) {
      result.set(userId, 'ON_LEAVE');
      continue;
    }
    const event = events.find((item) => String(item.userId) === userId);
    if (event) {
      if (event.workMode === 'remote') result.set(userId, 'REMOTE');
      else if (event.locationCheck === 'PASSED' || event.locationCheck === 'NOT_REQUIRED') {
        result.set(userId, 'IN_OFFICE');
      } else result.set(userId, 'OUT_OF_OFFICE');
      continue;
    }
    result.set(userId, 'OUT_OF_OFFICE');
  }
  return result;
}

export async function dailyStatusForUser(
  tenantId: string,
  userId: string,
  day: Date | string = new Date(),
): Promise<DailyStatus> {
  const map = await dailyStatusForUsers(tenantId, [userId], day);
  return map.get(userId) ?? 'OUT_OF_OFFICE';
}
