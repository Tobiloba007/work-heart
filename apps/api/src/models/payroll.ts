import { model, models } from 'mongoose';
import { defineSchema, json } from './base';

const payrollRuleSetSchema = defineSchema(
  {
    effectiveFrom: { type: String, required: true },
    effectiveTo: String,
    rules: { type: json, required: true },
    approvedBy: String,
    approvedAt: Date,
    version: { type: Number, default: 1 },
  },
  { collection: 'payroll_rule_sets' },
);
payrollRuleSetSchema.index(
  { tenantId: 1, effectiveFrom: 1, version: 1 },
  { unique: true },
);

const payrollRunSchema = defineSchema(
  {
    period: { type: String, required: true },
    payDate: { type: String, required: true },
    ruleSetId: { type: String, required: true },
    status: {
      type: String,
      enum: ['DRAFT', 'HR_REVIEW', 'CFO_APPROVAL', 'LOCKED', 'PAYSLIPS_ISSUED'],
      default: 'DRAFT',
      index: true,
    },
    preparedBy: { type: String, required: true },
    hrReviewedBy: String,
    approvedBy: String,
    lockedAt: Date,
    parentRunId: String,
  },
  { collection: 'payroll_runs' },
);
payrollRunSchema.index({ tenantId: 1, period: 1, parentRunId: 1 }, { unique: true });

const payrollItemSchema = defineSchema(
  {
    runId: { type: String, required: true, index: true },
    userId: { type: String, required: true, index: true },
    isExecutive: { type: Boolean, default: false },
    basic: { type: Number, required: true },
    housing: { type: Number, required: true },
    transport: { type: Number, required: true },
    otherAllowances: { type: Number, required: true },
    gross: { type: Number, required: true },
    paye: { type: Number, required: true },
    pensionEmployee: { type: Number, required: true },
    nhf: { type: Number, required: true },
    net: { type: Number, required: true },
    pensionEmployer: { type: Number, required: true },
    nsitf: { type: Number, required: true },
    itf: { type: Number, required: true },
  },
  { collection: 'payroll_items' },
);
payrollItemSchema.index({ tenantId: 1, runId: 1, userId: 1 }, { unique: true });

const payslipSchema = defineSchema(
  {
    runId: { type: String, required: true, index: true },
    userId: { type: String, required: true, index: true },
    documentId: { type: String, required: true },
    visibleFrom: { type: String, required: true },
    emailedAt: Date,
  },
  { collection: 'payslips' },
);
payslipSchema.index({ tenantId: 1, runId: 1, userId: 1 }, { unique: true });

const remittanceSchema = defineSchema(
  {
    runId: { type: String, required: true, index: true },
    kind: { type: String, enum: ['PAYE', 'PENSION', 'NHF', 'NSITF', 'ITF'], required: true },
    payee: { type: String, required: true },
    amount: { type: Number, required: true },
    dueOn: { type: String, required: true },
    status: {
      type: String,
      enum: ['SCHEDULE_READY', 'REMITTED', 'ACCRUING'],
      default: 'SCHEDULE_READY',
    },
    remittedBy: String,
    remittedOn: String,
    reference: String,
    scheduleDocumentId: String,
  },
  { collection: 'remittances' },
);

export const PayrollRuleSet =
  models.PayrollRuleSet ?? model('PayrollRuleSet', payrollRuleSetSchema);
export const PayrollRun = models.PayrollRun ?? model('PayrollRun', payrollRunSchema);
export const PayrollItem = models.PayrollItem ?? model('PayrollItem', payrollItemSchema);
export const Payslip = models.Payslip ?? model('Payslip', payslipSchema);
export const Remittance = models.Remittance ?? model('Remittance', remittanceSchema);
