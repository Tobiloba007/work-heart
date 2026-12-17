import {
  ApprovalChainTemplate,
  CalendarDay,
  Department,
  Invite,
  LeaveType,
  PayrollRuleSet,
  Tenant,
  User,
} from '../models';
import { ApiError } from '../utils/ApiError';
import { serialize } from '../utils/serialize';

export const DEFAULT_SETTINGS = {
  expenseExecutiveLimitKobo: 5_000_000,
  equipmentExecutiveLimitKobo: 5_000_000,
  leaveExecutiveThresholdDays: 14,
  payoutReleaseLimitKobo: 10_000_000,
  approvalServiceLevelHours: 24,
  clockInCutoff: '09:00',
  sickNoteAfterDays: 2,
  nhfBase: 'basic',
  annualLeaveYearStart: '01-01',
  carryOverLimitDays: 5,
  geofenceRadiusM: 100,
};

export const DEFAULT_RULES = {
  payeBands: [
    { upto: 800_000_00, rate: 0 },
    { upto: 3_000_000_00, rate: 0.15 },
    { upto: 12_000_000_00, rate: 0.18 },
    { upto: 25_000_000_00, rate: 0.21 },
    { upto: 50_000_000_00, rate: 0.23 },
    { upto: null, rate: 0.25 },
  ],
  pension: { employee: 0.08, employer: 0.1, base: 'basic_housing_transport' },
  nhf: { rate: 0.025, base: 'basic' },
  nsitf: { rate: 0.01 },
  itf: { rate: 0.01 },
  rentRelief: { rate: 0.2, cap: 500_000_00 },
  dueDates: {
    PAYE: { day: 10, payee: 'State Internal Revenue Service (LIRS)' },
    PENSION: { workingDaysAfterPayDate: 7, payee: 'Pension Fund Administrator' },
    NHF: { day: 15, payee: 'FMBN' },
    NSITF: { day: 16, payee: 'NSITF' },
    ITF: { annual: true, payee: 'ITF' },
  },
};

const NIGERIAN_HOLIDAYS_2026: Array<{ day: string; name: string }> = [
  { day: '2026-01-01', name: "New Year's Day" },
  { day: '2026-03-20', name: 'Eid al-Fitr' },
  { day: '2026-04-03', name: 'Good Friday' },
  { day: '2026-04-06', name: 'Easter Monday' },
  { day: '2026-05-01', name: 'Workers’ Day' },
  { day: '2026-05-27', name: 'Eid al-Adha' },
  { day: '2026-06-12', name: 'Democracy Day' },
  { day: '2026-08-25', name: 'Mawlid' },
  { day: '2026-10-01', name: 'Independence Day' },
  { day: '2026-12-25', name: 'Christmas Day' },
  { day: '2026-12-26', name: 'Boxing Day' },
];

export async function provisionTenantDefaults(tenantId: string): Promise<void> {
  await Promise.all([
    LeaveType.insertMany([
      { tenantId, code: 'annual', name: 'Annual leave', annualDays: 20, needsNoteAfterDays: null },
      { tenantId, code: 'sick', name: 'Sick leave', annualDays: 10, needsNoteAfterDays: 2 },
      { tenantId, code: 'casual', name: 'Casual leave', annualDays: 5, needsNoteAfterDays: null },
      { tenantId, code: 'parental', name: 'Parental leave', annualDays: 0, needsNoteAfterDays: null },
    ]),
    ApprovalChainTemplate.insertMany([
      {
        tenantId,
        requestType: 'LEAVE',
        steps: [
          { stepNumber: 1, roleRequired: 'line_manager' },
          { stepNumber: 2, roleRequired: 'hr_manager' },
          { stepNumber: 3, roleRequired: 'ceo', condition: 'above_leave_threshold' },
        ],
        thresholds: { leaveExecutiveThresholdDays: 14 },
      },
      {
        tenantId,
        requestType: 'EXPENSE',
        steps: [
          { stepNumber: 1, roleRequired: 'line_manager' },
          { stepNumber: 2, roleRequired: 'hr_manager' },
          { stepNumber: 3, roleRequired: 'ceo', condition: 'above_expense_limit' },
          { stepNumber: 4, roleRequired: 'finance_officer' },
        ],
        thresholds: { expenseExecutiveLimitKobo: 5_000_000 },
      },
      {
        tenantId,
        requestType: 'EQUIPMENT',
        steps: [
          { stepNumber: 1, roleRequired: 'line_manager' },
          { stepNumber: 2, roleRequired: 'hr_manager' },
          { stepNumber: 3, roleRequired: 'ceo', condition: 'above_equipment_limit' },
        ],
        thresholds: { equipmentExecutiveLimitKobo: 5_000_000 },
      },
      {
        tenantId,
        requestType: 'ATTENDANCE',
        steps: [
          { stepNumber: 1, roleRequired: 'line_manager' },
          { stepNumber: 2, roleRequired: 'hr_manager', condition: 'inside_locked_payroll' },
        ],
        thresholds: {},
      },
      {
        tenantId,
        requestType: 'SALARY_ADJUSTMENT',
        steps: [
          { stepNumber: 1, roleRequired: 'line_manager' },
          { stepNumber: 2, roleRequired: 'hr_manager' },
          { stepNumber: 3, roleRequired: 'ceo' },
          { stepNumber: 4, roleRequired: 'finance_officer' },
        ],
        thresholds: {},
      },
    ]),
    CalendarDay.insertMany(
      NIGERIAN_HOLIDAYS_2026.map((holiday) => ({
        tenantId,
        day: holiday.day,
        kind: 'PUBLIC_HOLIDAY',
        name: holiday.name,
      })),
    ),
    PayrollRuleSet.create({
      tenantId,
      effectiveFrom: '2026-01-01',
      rules: DEFAULT_RULES,
      version: 1,
    }),
  ]);
}

export async function getSettings(tenantId: string) {
  const tenant = await Tenant.findOne({ _id: tenantId }).lean();
  if (!tenant) throw ApiError.notFound('Workspace not found');
  return {
    ...serialize(tenant),
    settings: { ...DEFAULT_SETTINGS, ...(tenant.settings ?? {}) },
  };
}

export async function updateSettings(tenantId: string, patch: Record<string, unknown>) {
  const tenant = await Tenant.findOneAndUpdate(
    { _id: tenantId },
    { $set: { settings: { ...DEFAULT_SETTINGS, ...patch } } },
    { new: true, lean: true },
  );
  if (!tenant) throw ApiError.notFound('Workspace not found');
  return serialize(tenant);
}

export async function listApprovalChains(tenantId: string) {
  const chains = await ApprovalChainTemplate.find({ tenantId }).lean();
  return chains.map((chain) => serialize(chain));
}

export async function upsertApprovalChain(
  tenantId: string,
  requestType: string,
  input: { steps: unknown[]; thresholds?: Record<string, unknown>; active?: boolean },
) {
  const chain = await ApprovalChainTemplate.findOneAndUpdate(
    { tenantId, requestType },
    {
      $set: {
        steps: input.steps,
        thresholds: input.thresholds ?? {},
        active: input.active ?? true,
      },
      $setOnInsert: { tenantId, requestType },
    },
    { upsert: true, new: true, lean: true },
  );
  return serialize(chain);
}

/** FR-ONB-13: the Workspace ready screen. */
export async function workspaceReady(tenantId: string, actorId: string) {
  const [tenant, invites, users, departments, leaveTypes, chains, actor] = await Promise.all([
    Tenant.findOne({ _id: tenantId }).lean(),
    Invite.find({ tenantId }).lean(),
    User.find({ tenantId }).lean(),
    Department.countDocuments({ tenantId }),
    LeaveType.countDocuments({ tenantId }),
    ApprovalChainTemplate.countDocuments({ tenantId }),
    User.findOne({ _id: actorId, tenantId }).lean(),
  ]);
  if (!tenant) throw ApiError.notFound('Workspace not found');

  const accepted = invites.filter((invite) => invite.status === 'ACCEPTED').length;
  const pending = invites.filter((invite) =>
    ['QUEUED', 'SENT', 'OPENED'].includes(String(invite.status)),
  ).length;
  const skipped = users.filter((user) => user.status === 'INVITED').length - invites.length;

  return {
    workspace: {
      name: tenant.name,
      slug: tenant.slug,
      address: `${tenant.slug}.workhearthq.com`,
      logoUrl: tenant.logoUrl,
    },
    invites: {
      sent: invites.length,
      accepted,
      pending,
      skipped: Math.max(0, skipped),
    },
    setup: {
      departments,
      leaveTypes,
      approvalChains: chains,
      mfaEnabled: Boolean(actor?.mfaEnabled),
      ssoEnabled: Boolean((tenant.settings as Record<string, any>)?.sso?.enabled),
    },
    nextSteps: {
      forYou: [
        { key: 'sso', label: 'Connect Google or Microsoft sign-in', done: Boolean((tenant.settings as Record<string, any>)?.sso?.enabled) },
        { key: 'approval_chains', label: 'Choose approval steps and limits', done: chains > 0 },
        { key: 'access_review', label: 'Review access levels', done: false },
      ],
      handOver: [
        { key: 'leave_policies', label: 'Leave policies and holidays go to HR', owner: 'hr' },
        { key: 'payroll_rules', label: 'Payroll rules and pay dates go to the payroll officer', owner: 'payroll' },
      ],
    },
  };
}

export async function holidaySet(tenantId: string): Promise<Set<string>> {
  const days = await CalendarDay.find({ tenantId }).lean();
  return new Set(days.map((day) => String(day.day)));
}
