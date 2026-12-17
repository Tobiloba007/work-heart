import { model, models } from 'mongoose';
import { defineSchema } from './base';

const requestSchema = defineSchema(
  {
    type: {
      type: String,
      enum: ['LEAVE', 'EXPENSE', 'EQUIPMENT', 'ATTENDANCE', 'SALARY_ADJUSTMENT'],
      required: true,
      index: true,
    },
    requesterId: { type: String, required: true, index: true },
    status: {
      type: String,
      enum: ['DRAFT', 'PENDING', 'APPROVED', 'REJECTED', 'CANCELLED', 'PAID'],
      default: 'PENDING',
      index: true,
    },
    currentStep: { type: Number, min: 1, max: 4 },
    title: { type: String, required: true },
    summary: String,
    batchId: { type: String, index: true },
    previousRequestId: String,
    amountKobo: { type: Number, min: 0 },
    submittedAt: Date,
    completedAt: Date,
    cancelledAt: Date,
    rejectionReason: String,
  },
  { collection: 'requests' },
);
requestSchema.index({ tenantId: 1, requesterId: 1, status: 1 });
requestSchema.index({ tenantId: 1, createdAt: -1 });

const approvalStepSchema = defineSchema(
  {
    requestId: { type: String, required: true, index: true },
    stepNumber: { type: Number, required: true, min: 1, max: 4 },
    roleRequired: { type: String, required: true },
    approverId: { type: String, index: true },
    status: {
      type: String,
      enum: ['PENDING', 'APPROVED', 'REJECTED', 'SKIPPED'],
      default: 'PENDING',
      index: true,
    },
    skipReason: String,
    comment: String,
    dueAt: Date,
    actionedAt: Date,
  },
  { collection: 'approval_steps' },
);
approvalStepSchema.index({ tenantId: 1, requestId: 1, stepNumber: 1 }, { unique: true });

const leaveRequestSchema = defineSchema(
  {
    requestId: { type: String, required: true, unique: true },
    leaveTypeId: { type: String, required: true },
    startDate: { type: String, required: true },
    endDate: { type: String, required: true },
    workingDays: { type: Number, required: true, min: 0 },
    reason: String,
    documentId: String,
  },
  { collection: 'leave_requests' },
);

const expenseClaimSchema = defineSchema(
  {
    requestId: { type: String, required: true, unique: true },
    category: {
      type: String,
      enum: ['TRAVEL', 'MEALS', 'OFFICE_SUPPLIES', 'OTHER'],
      required: true,
    },
    amountKobo: { type: Number, required: true, min: 1 },
    spentOn: { type: String, required: true },
    description: { type: String, required: true },
    receiptDocumentId: { type: String, required: true },
    receiptStatus: {
      type: String,
      enum: ['TO_VERIFY', 'VERIFIED', 'MISMATCH'],
      default: 'TO_VERIFY',
    },
    receiptCheckedBy: String,
    receiptCheckedAt: Date,
  },
  { collection: 'expense_claims' },
);

const equipmentRequestSchema = defineSchema(
  {
    requestId: { type: String, required: true, unique: true },
    item: { type: String, required: true },
    reason: { type: String, required: true },
    urgency: { type: String, enum: ['NORMAL', 'URGENT'], default: 'NORMAL' },
    estimatedCostKobo: { type: Number, min: 0 },
  },
  { collection: 'equipment_requests' },
);

const attendanceCorrectionSchema = defineSchema(
  {
    requestId: { type: String, required: true, unique: true },
    day: { type: String, required: true },
    issue: {
      type: String,
      enum: ['FORGOT_IN', 'FORGOT_OUT', 'WRONG_TIME', 'WRONG_PLACE'],
      required: true,
    },
    correctTime: { type: String, required: true },
    reason: { type: String, required: true },
  },
  { collection: 'attendance_corrections' },
);

const payoutSchema = defineSchema(
  {
    expenseRequestId: { type: String, required: true, unique: true },
    payeeId: { type: String, required: true, index: true },
    amountKobo: { type: Number, required: true, min: 1 },
    bankAccountId: { type: String, required: true },
    status: {
      type: String,
      enum: ['READY', 'FLAGGED', 'RELEASE_NEEDED', 'PAID'],
      default: 'READY',
      index: true,
    },
    flaggedReason: String,
    batchId: { type: String, index: true },
    releasedBy: String,
    paidBy: String,
    paidAt: Date,
    bankReference: String,
  },
  { collection: 'payouts' },
);

export const Request = models.Request ?? model('Request', requestSchema);
export const ApprovalStep = models.ApprovalStep ?? model('ApprovalStep', approvalStepSchema);
export const LeaveRequest = models.LeaveRequest ?? model('LeaveRequest', leaveRequestSchema);
export const ExpenseClaim = models.ExpenseClaim ?? model('ExpenseClaim', expenseClaimSchema);
export const EquipmentRequest =
  models.EquipmentRequest ?? model('EquipmentRequest', equipmentRequestSchema);
export const AttendanceCorrection =
  models.AttendanceCorrection ?? model('AttendanceCorrection', attendanceCorrectionSchema);
export const Payout = models.Payout ?? model('Payout', payoutSchema);
