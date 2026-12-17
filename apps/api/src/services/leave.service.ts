import { CalendarDay, LeaveBalance, LeaveType, User } from '../models';
import { ApiError } from '../utils/ApiError';
import { serialize } from '../utils/serialize';
import { writeAudit } from './audit.service';

interface ActorLike {
  tenantId: string;
  userId: string;
}

export async function listLeaveTypes(actor: { tenantId: string }) {
  const types = await LeaveType.find({ tenantId: actor.tenantId }).sort({ name: 1 }).lean();
  return { items: types.map((type) => serialize(type)), nextCursor: null };
}

export async function createLeaveType(
  actor: ActorLike,
  input: { code: string; name: string; annualDays: number; needsNoteAfterDays?: number | null },
) {
  const code = input.code.trim().toLowerCase();
  const existing = await LeaveType.findOne({ tenantId: actor.tenantId, code }).lean();
  if (existing) throw ApiError.conflict('A leave type with this code already exists');

  const type = await LeaveType.create({
    tenantId: actor.tenantId,
    code,
    name: input.name,
    annualDays: input.annualDays,
    needsNoteAfterDays: input.needsNoteAfterDays ?? null,
  });

  await writeAudit({
    tenantId: actor.tenantId,
    actorId: actor.userId,
    action: 'leave.type_created',
    entityType: 'leave_type',
    entityId: String(type._id),
    metadata: { code, annualDays: input.annualDays },
  });

  return serialize(type);
}

export async function updateLeaveType(
  actor: ActorLike,
  id: string,
  patch: { name?: string; annualDays?: number; needsNoteAfterDays?: number | null },
) {
  const update: Record<string, unknown> = {};
  if (patch.name !== undefined) update.name = patch.name;
  if (patch.annualDays !== undefined) update.annualDays = patch.annualDays;
  if (patch.needsNoteAfterDays !== undefined) update.needsNoteAfterDays = patch.needsNoteAfterDays;

  const type = await LeaveType.findOneAndUpdate(
    { _id: id, tenantId: actor.tenantId },
    { $set: update },
    { new: true, lean: true },
  );
  if (!type) throw ApiError.notFound('Leave type not found');

  await writeAudit({
    tenantId: actor.tenantId,
    actorId: actor.userId,
    action: 'leave.type_updated',
    entityType: 'leave_type',
    entityId: id,
    metadata: { fields: Object.keys(update) },
  });

  return serialize(type);
}

export async function listHolidays(actor: { tenantId: string }, year?: number) {
  const filter: Record<string, unknown> = { tenantId: actor.tenantId };
  if (year) filter.day = { $regex: `^${year}-` };
  const days = await CalendarDay.find(filter).sort({ day: 1 }).lean();
  return { items: days.map((day) => serialize(day)), nextCursor: null };
}

export async function addHoliday(
  actor: ActorLike,
  input: { day: string; name: string; kind?: 'PUBLIC_HOLIDAY' | 'CLOSURE' },
) {
  const existing = await CalendarDay.findOne({ tenantId: actor.tenantId, day: input.day }).lean();
  if (existing) throw ApiError.conflict('That day is already on the calendar');

  const day = await CalendarDay.create({
    tenantId: actor.tenantId,
    day: input.day,
    name: input.name,
    kind: input.kind ?? 'PUBLIC_HOLIDAY',
  });

  await writeAudit({
    tenantId: actor.tenantId,
    actorId: actor.userId,
    action: 'leave.holiday_added',
    entityType: 'calendar_day',
    entityId: String(day._id),
    metadata: { day: input.day, kind: day.kind },
  });

  return serialize(day);
}

export async function removeHoliday(actor: ActorLike, id: string) {
  const day = await CalendarDay.findOneAndDelete({ _id: id, tenantId: actor.tenantId }).lean();
  if (!day) throw ApiError.notFound('Calendar day not found');

  await writeAudit({
    tenantId: actor.tenantId,
    actorId: actor.userId,
    action: 'leave.holiday_removed',
    entityType: 'calendar_day',
    entityId: id,
    metadata: { day: day.day },
  });

  return { removed: true };
}

/**
 * HR adjusts one person's balance for a year. `granted` is the full
 * entitlement, so the remaining figure is always granted + carriedOver - used.
 */
export async function adjustLeaveBalance(
  actor: ActorLike,
  userId: string,
  input: { leaveTypeId: string; year: number; granted?: number; carriedOver?: number; used?: number },
) {
  const [user, type] = await Promise.all([
    User.findOne({ _id: userId, tenantId: actor.tenantId }).lean(),
    LeaveType.findOne({ _id: input.leaveTypeId, tenantId: actor.tenantId }).lean(),
  ]);
  if (!user) throw ApiError.notFound('Employee not found');
  if (!type) throw ApiError.notFound('Leave type not found');

  const update: Record<string, unknown> = {};
  if (input.granted !== undefined) update.granted = input.granted;
  if (input.carriedOver !== undefined) update.carriedOver = input.carriedOver;
  if (input.used !== undefined) update.used = input.used;

  const balance = await LeaveBalance.findOneAndUpdate(
    { tenantId: actor.tenantId, userId, leaveTypeId: input.leaveTypeId, year: input.year },
    { $set: update, $setOnInsert: { tenantId: actor.tenantId, userId, leaveTypeId: input.leaveTypeId, year: input.year } },
    { upsert: true, new: true, lean: true },
  );

  await writeAudit({
    tenantId: actor.tenantId,
    actorId: actor.userId,
    action: 'leave.balance_adjusted',
    entityType: 'leave_balance',
    entityId: String(balance?._id),
    metadata: { userId, leaveTypeId: input.leaveTypeId, year: input.year, fields: Object.keys(update) },
  });

  return {
    ...serialize(balance),
    remaining:
      Number(balance?.granted ?? 0) + Number(balance?.carriedOver ?? 0) - Number(balance?.used ?? 0),
  };
}
