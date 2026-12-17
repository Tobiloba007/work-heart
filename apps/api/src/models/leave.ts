import { model, models } from 'mongoose';
import { defineSchema } from './base';

const leaveTypeSchema = defineSchema(
  {
    code: { type: String, required: true, lowercase: true },
    name: { type: String, required: true },
    annualDays: { type: Number, required: true, min: 0 },
    needsNoteAfterDays: Number,
  },
  { collection: 'leave_types' },
);
leaveTypeSchema.index({ tenantId: 1, code: 1 }, { unique: true });

const leaveBalanceSchema = defineSchema(
  {
    userId: { type: String, required: true, index: true },
    leaveTypeId: { type: String, required: true },
    year: { type: Number, required: true },
    granted: { type: Number, required: true, default: 0 },
    used: { type: Number, required: true, default: 0 },
    carriedOver: { type: Number, required: true, default: 0 },
  },
  { collection: 'leave_balances' },
);
leaveBalanceSchema.index(
  { tenantId: 1, userId: 1, leaveTypeId: 1, year: 1 },
  { unique: true },
);

export const LeaveType = models.LeaveType ?? model('LeaveType', leaveTypeSchema);
export const LeaveBalance = models.LeaveBalance ?? model('LeaveBalance', leaveBalanceSchema);
