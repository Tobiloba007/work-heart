import { model, models } from 'mongoose';
import { defineSchema } from './base';

const attendanceEventSchema = defineSchema(
  {
    userId: { type: String, required: true, index: true },
    kind: { type: String, enum: ['CLOCK_IN', 'CLOCK_OUT'], required: true },
    occurredAt: { type: Date, required: true, index: true },
    deviceTime: Date,
    workMode: { type: String, enum: ['office', 'remote'], default: 'office' },
    locationCheck: { type: String, enum: ['PASSED', 'FAILED', 'NOT_REQUIRED'] },
    officeLocationId: String,
    source: { type: String, default: 'WEB' },
    syncedOffline: { type: Boolean, default: false },
    driftFlag: { type: Boolean, default: false },
  },
  { collection: 'attendance_events' },
);
attendanceEventSchema.index({ tenantId: 1, userId: 1, occurredAt: -1 });

const streakSchema = defineSchema(
  {
    userId: { type: String, required: true, index: true },
    currentStreak: { type: Number, default: 0 },
    bestStreak: { type: Number, default: 0 },
    lastCountedDay: String,
  },
  { collection: 'streaks' },
);
streakSchema.index({ tenantId: 1, userId: 1 }, { unique: true });

export const AttendanceEvent =
  models.AttendanceEvent ?? model('AttendanceEvent', attendanceEventSchema);
export const Streak = models.Streak ?? model('Streak', streakSchema);
