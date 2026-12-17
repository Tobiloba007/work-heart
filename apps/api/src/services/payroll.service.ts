import {
  EmployeeBankAccount,
  EmployeeCompensation,
  PayrollItem,
  PayrollRuleSet,
  PayrollRun,
  Payslip,
  Remittance,
  User,
} from '../models';
import { can, type Permission } from '../rbac';
import { ApiError } from '../utils/ApiError';
import { decrypt } from '../utils/crypto';
import { addDays, toIsoDate } from '../utils/dates';
import { roundKobo } from '../utils/money';
import { serialize } from '../utils/serialize';
import { toCsv } from '../utils/csv';
import { writeAudit } from './audit.service';

interface ActorLike {
  tenantId: string;
  userId: string;
  roles: string[];
  permissions: Set<Permission>;
  user: Record<string, any>;
}

export interface PayrollInput {
  basic: number;
  housing: number;
  transport: number;
  otherAllowances: number;
  annualRent?: number;
}

export interface PayrollResult {
  gross: number;
  pensionEmployee: number;
  pensionEmployer: number;
  nhf: number;
  annualTaxable: number;
  annualTax: number;
  paye: number;
  net: number;
  nsitf: number;
  itf: number;
  employerCost: number;
}

/**
 * PRD §4.5. All amounts are integer kobo. The golden test in §4.5.3 is
 * reproduced in `tests/payroll.test.ts`.
 */
export function calculatePayroll(input: PayrollInput, rules: Record<string, any>): PayrollResult {
  const gross = input.basic + input.housing + input.transport + input.otherAllowances;
  const pensionBase = input.basic + input.housing + input.transport;
  const pensionEmployee = roundKobo(pensionBase * Number(rules.pension?.employee ?? 0.08));
  const pensionEmployer = roundKobo(pensionBase * Number(rules.pension?.employer ?? 0.1));

  const nhfBase = rules.nhf?.base === 'gross' ? gross : input.basic;
  const nhf = roundKobo(nhfBase * Number(rules.nhf?.rate ?? 0.025));

  const rentRelief = input.annualRent
    ? Math.min(
        roundKobo(input.annualRent * Number(rules.rentRelief?.rate ?? 0.2)),
        Number(rules.rentRelief?.cap ?? 50_000_000),
      )
    : 0;

  const annualTaxable = Math.max(0, (gross - pensionEmployee - nhf) * 12 - rentRelief);

  let remaining = annualTaxable;
  let lower = 0;
  let annualTax = 0;
  for (const band of rules.payeBands ?? []) {
    const upper = band.upto == null ? Number.POSITIVE_INFINITY : Number(band.upto);
    const taxable = Math.min(remaining, upper - lower);
    if (taxable <= 0) break;
    annualTax += taxable * Number(band.rate ?? 0);
    remaining -= taxable;
    lower = upper;
  }
  annualTax = roundKobo(annualTax);
  const paye = roundKobo(annualTax / 12);

  const net = gross - paye - pensionEmployee - nhf;
  const nsitf = roundKobo(gross * Number(rules.nsitf?.rate ?? 0.01));
  const itf = roundKobo(gross * Number(rules.itf?.rate ?? 0.01));
  const employerCost = gross + pensionEmployer + nsitf + itf;

  return {
    gross,
    pensionEmployee,
    pensionEmployer,
    nhf,
    annualTaxable,
    annualTax,
    paye,
    net,
    nsitf,
    itf,
    employerCost,
  };
}

async function effectiveRuleSet(tenantId: string, period: string) {
  const periodStart = `${period}-01`;
  const periodEnd = `${period}-31`;
  return PayrollRuleSet.findOne({
    tenantId,
    effectiveFrom: { $lte: periodEnd },
    $or: [{ effectiveTo: null }, { effectiveTo: { $gte: periodStart } }],
  })
    .sort({ effectiveFrom: -1, version: -1 })
    .lean();
}

async function buildItems(tenantId: string, runId: string, period: string, rules: Record<string, any>) {
  const periodEnd = `${period}-31`;
  const users = await User.find({ tenantId, status: { $in: ['ACTIVE', 'OFFBOARDING'] } }).lean();
  const items: Array<Record<string, unknown>> = [];

  for (const user of users) {
    const compensation = await EmployeeCompensation.findOne({
      tenantId,
      userId: String(user._id),
      effectiveFrom: { $lte: periodEnd },
    })
      .sort({ effectiveFrom: -1 })
      .lean();
    if (!compensation) continue;

    const result = calculatePayroll(
      {
        basic: Number(compensation.basic),
        housing: Number(compensation.housing),
        transport: Number(compensation.transport),
        otherAllowances: Number(compensation.otherAllowances ?? 0),
        annualRent: compensation.annualRent ? Number(compensation.annualRent) : undefined,
      },
      rules,
    );

    items.push({
      tenantId,
      runId,
      userId: String(user._id),
      isExecutive: Boolean(user.isExecutive),
      basic: compensation.basic,
      housing: compensation.housing,
      transport: compensation.transport,
      otherAllowances: compensation.otherAllowances ?? 0,
      gross: result.gross,
      paye: result.paye,
      pensionEmployee: result.pensionEmployee,
      nhf: result.nhf,
      net: result.net,
      pensionEmployer: result.pensionEmployer,
      nsitf: result.nsitf,
      itf: result.itf,
    });
  }

  if (items.length > 0) await PayrollItem.insertMany(items);
  return items.length;
}

export async function listRuleSets(actor: { tenantId: string }) {
  const ruleSets = await PayrollRuleSet.find({ tenantId: actor.tenantId })
    .sort({ effectiveFrom: -1, version: -1 })
    .lean();
  return { items: ruleSets.map((ruleSet) => serialize(ruleSet)), nextCursor: null };
}

export async function createRuleSet(
  actor: ActorLike,
  input: { effectiveFrom: string; effectiveTo?: string; rules: Record<string, unknown> },
) {
  if (!can(actor, 'payroll.rules')) {
    throw ApiError.forbidden('Only the CFO can change payroll rules');
  }
  const existing = await PayrollRuleSet.find({
    tenantId: actor.tenantId,
    effectiveFrom: input.effectiveFrom,
  }).lean();
  const version = existing.reduce((max, item) => Math.max(max, Number(item.version)), 0) + 1;

  const ruleSet = await PayrollRuleSet.create({
    tenantId: actor.tenantId,
    effectiveFrom: input.effectiveFrom,
    effectiveTo: input.effectiveTo,
    rules: input.rules,
    approvedBy: actor.userId,
    approvedAt: new Date(),
    version,
  });

  await writeAudit({
    tenantId: actor.tenantId,
    actorId: actor.userId,
    action: 'payroll.rule_set_created',
    entityType: 'payroll_rule_set',
    entityId: String(ruleSet._id),
    metadata: { effectiveFrom: input.effectiveFrom, version },
  });

  return serialize(ruleSet);
}

export async function listRuns(actor: { tenantId: string }) {
  const runs = await PayrollRun.find({ tenantId: actor.tenantId }).sort({ period: -1 }).lean();
  return { items: runs.map((run) => serialize(run)), nextCursor: null };
}

export async function createRun(
  actor: ActorLike,
  input: { period: string; payDate: string; parentRunId?: string },
) {
  if (!/^\d{4}-\d{2}$/.test(input.period)) throw ApiError.badRequest('Period must be YYYY-MM');

  const ruleSet = await effectiveRuleSet(actor.tenantId, input.period);
  if (!ruleSet) throw ApiError.badRequest('No payroll rule set is effective for this period');

  const existing = await PayrollRun.findOne({
    tenantId: actor.tenantId,
    period: input.period,
    parentRunId: input.parentRunId ?? null,
  }).lean();
  if (existing) throw ApiError.conflict('A run already exists for this period');

  const run = await PayrollRun.create({
    tenantId: actor.tenantId,
    period: input.period,
    payDate: input.payDate,
    ruleSetId: String(ruleSet._id),
    status: 'DRAFT',
    preparedBy: actor.userId,
    parentRunId: input.parentRunId,
  });

  await buildItems(actor.tenantId, String(run._id), input.period, ruleSet.rules as Record<string, any>);

  await writeAudit({
    tenantId: actor.tenantId,
    actorId: actor.userId,
    action: 'payroll.run_created',
    entityType: 'payroll_run',
    entityId: String(run._id),
    metadata: { period: input.period },
  });

  return getRun(actor, String(run._id));
}

export async function getRun(actor: ActorLike, id: string) {
  const run = await PayrollRun.findOne({ _id: id, tenantId: actor.tenantId }).lean();
  if (!run) throw ApiError.notFound('Payroll run not found');

  const items = await PayrollItem.find({ tenantId: actor.tenantId, runId: id }).lean();
  const users = await User.find({
    tenantId: actor.tenantId,
    _id: { $in: items.map((item) => item.userId) },
  }).lean();

  const canViewExec = can(actor, 'payroll.view.exec');
  const canPrepare = can(actor, 'payroll.prepare');
  const canSummary = can(actor, 'payroll.summary') || canPrepare || canViewExec;

  const visibleItems = canViewExec ? items : canPrepare ? items.filter((item) => !item.isExecutive) : [];

  const summary = canSummary
    ? visibleItems.reduce(
        (total, item) => ({
          gross: total.gross + Number(item.gross),
          deductions:
            total.deductions + Number(item.paye) + Number(item.pensionEmployee) + Number(item.nhf),
          net: total.net + Number(item.net),
          employerCost:
            total.employerCost +
            Number(item.gross) +
            Number(item.pensionEmployer) +
            Number(item.nsitf) +
            Number(item.itf),
        }),
        { gross: 0, deductions: 0, net: 0, employerCost: 0 },
      )
    : null;

  return {
    ...serialize(run),
    itemCount: items.length,
    hiddenItemCount: items.length - visibleItems.length,
    summary,
    items: visibleItems.map((item) => {
      const user = users.find((candidate) => String(candidate._id) === String(item.userId));
      return {
        ...serialize(item),
        employee: user
          ? {
              id: String(user._id),
              firstName: user.firstName,
              lastName: user.lastName,
              jobTitle: user.jobTitle,
              isExecutive: user.isExecutive,
            }
          : null,
      };
    }),
  };
}

export async function recalculate(actor: ActorLike, id: string) {
  const run = await PayrollRun.findOne({ _id: id, tenantId: actor.tenantId });
  if (!run) throw ApiError.notFound('Payroll run not found');
  if (run.status !== 'DRAFT') throw ApiError.conflict('Only a draft run can be recalculated');

  const ruleSet = await PayrollRuleSet.findOne({ _id: run.ruleSetId, tenantId: actor.tenantId }).lean();
  if (!ruleSet) throw ApiError.badRequest('The rule set for this run no longer exists');

  await PayrollItem.deleteMany({ tenantId: actor.tenantId, runId: id });
  await buildItems(actor.tenantId, id, run.period, ruleSet.rules as Record<string, any>);
  return getRun(actor, id);
}

async function transition(
  actor: ActorLike,
  id: string,
  from: string[],
  to: string,
  update: Record<string, unknown> = {},
) {
  const run = await PayrollRun.findOne({ _id: id, tenantId: actor.tenantId });
  if (!run) throw ApiError.notFound('Payroll run not found');
  if (!from.includes(run.status)) throw ApiError.conflict(`Run is ${run.status}, not ${from.join(' or ')}`);

  Object.assign(run, update, { status: to });
  await run.save();
await writeAudit({
tenantId: actor.tenantId,
actorId: actor.userId,
action: `payroll.run_${to.toLowerCase()}`,
entityType: 'payroll_run',
entityId: id,
metadata: { from: from.join('|'), to },
});
  return getRun(actor, id);
}

export async function submitHr(actor: ActorLike, id: string) {
  return transition(actor, id, ['DRAFT'], 'HR_REVIEW');
}

export async function hrReview(actor: ActorLike, id: string) {
  if (!can(actor, 'payroll.hr')) throw ApiError.forbidden('Only HR can review payroll');
  return transition(actor, id, ['HR_REVIEW'], 'CFO_APPROVAL', { hrReviewedBy: actor.userId });
}

export async function approveRun(actor: ActorLike, id: string) {
  if (!can(actor, 'payroll.approve')) {
    throw ApiError.forbidden('Only the CFO can approve payroll');
  }
  const run = await PayrollRun.findOne({ _id: id, tenantId: actor.tenantId }).lean();
  if (!run) throw ApiError.notFound('Payroll run not found');
  if (String(run.preparedBy) === actor.userId) {
    throw ApiError.forbidden('The person who prepared payroll cannot approve it');
  }
  if (run.hrReviewedBy && String(run.hrReviewedBy) === actor.userId) {
    throw ApiError.forbidden('The person who reviewed payroll cannot also approve it');
  }
  return transition(actor, id, ['CFO_APPROVAL'], 'LOCKED', {
    approvedBy: actor.userId,
    lockedAt: new Date(),
  });
}

export async function lockRun(actor: ActorLike, id: string) {
  if (!can(actor, 'payroll.approve')) {
    throw ApiError.forbidden('Only the CFO can lock payroll');
  }
  const run = await PayrollRun.findOne({ _id: id, tenantId: actor.tenantId }).lean();
  if (!run) throw ApiError.notFound('Payroll run not found');
  if (run.status === 'LOCKED' || run.status === 'PAYSLIPS_ISSUED') return getRun(actor, id);
  return transition(actor, id, ['CFO_APPROVAL'], 'LOCKED', {
    approvedBy: actor.userId,
    lockedAt: new Date(),
  });
}

async function createRemittances(tenantId: string, runId: string, period: string, payDate: string) {
  const items = await PayrollItem.find({ tenantId, runId }).lean();
  const ruleSet = await PayrollRuleSet.findOne({
    tenantId,
    _id: (await PayrollRun.findOne({ _id: runId, tenantId }).lean())?.ruleSetId,
  }).lean();
  const rules = (ruleSet?.rules ?? {}) as Record<string, any>;

  const totals = items.reduce(
    (total, item) => ({
      paye: total.paye + Number(item.paye),
      pension: total.pension + Number(item.pensionEmployee) + Number(item.pensionEmployer),
      nhf: total.nhf + Number(item.nhf),
      nsitf: total.nsitf + Number(item.nsitf),
      itf: total.itf + Number(item.itf),
    }),
    { paye: 0, pension: 0, nhf: 0, nsitf: 0, itf: 0 },
  );

  const nextMonth = new Date(`${period}-01T00:00:00.000Z`);
  nextMonth.setUTCMonth(nextMonth.getUTCMonth() + 1);
  const nextMonthIso = toIsoDate(nextMonth);

  const rows = [
    {
      kind: 'PAYE',
      payee: rules.dueDates?.PAYE?.payee ?? 'State Internal Revenue Service',
      amount: totals.paye,
      dueOn: `${nextMonthIso.slice(0, 7)}-${String(rules.dueDates?.PAYE?.day ?? 10).padStart(2, '0')}`,
    },
    {
      kind: 'PENSION',
      payee: rules.dueDates?.PENSION?.payee ?? 'Pension Fund Administrator',
      amount: totals.pension,
      dueOn: toIsoDate(addDays(new Date(`${payDate}T00:00:00.000Z`), 7)),
    },
    {
      kind: 'NHF',
      payee: rules.dueDates?.NHF?.payee ?? 'FMBN',
      amount: totals.nhf,
      dueOn: `${nextMonthIso.slice(0, 7)}-${String(rules.dueDates?.NHF?.day ?? 15).padStart(2, '0')}`,
    },
    {
      kind: 'NSITF',
      payee: rules.dueDates?.NSITF?.payee ?? 'NSITF',
      amount: totals.nsitf,
      dueOn: `${nextMonthIso.slice(0, 7)}-${String(rules.dueDates?.NSITF?.day ?? 16).padStart(2, '0')}`,
    },
    {
      kind: 'ITF',
      payee: rules.dueDates?.ITF?.payee ?? 'ITF',
      amount: totals.itf,
      dueOn: `${nextMonthIso.slice(0, 7)}-28`,
    },
  ];

  for (const row of rows) {
    await Remittance.findOneAndUpdate(
      { tenantId, runId, kind: row.kind },
      { $setOnInsert: { tenantId, runId, ...row, status: 'SCHEDULE_READY' } },
      { upsert: true },
    );
  }
}

export async function generatePayslips(actor: ActorLike, id: string) {
  const run = await PayrollRun.findOne({ _id: id, tenantId: actor.tenantId }).lean();
  if (!run) throw ApiError.notFound('Payroll run not found');
  if (!['LOCKED', 'PAYSLIPS_ISSUED'].includes(run.status)) {
    throw ApiError.conflict('Lock the run before generating payslips');
  }

  const items = await PayrollItem.find({ tenantId: actor.tenantId, runId: id }).lean();
  for (const item of items) {
    await Payslip.findOneAndUpdate(
      { tenantId: actor.tenantId, runId: id, userId: item.userId },
      {
        $setOnInsert: {
          tenantId: actor.tenantId,
          runId: id,
          userId: item.userId,
          documentId: `payslip:${id}:${item.userId}`,
          visibleFrom: run.payDate,
          emailedAt: new Date(),
        },
      },
      { upsert: true },
    );
  }

  await PayrollRun.updateOne(
    { _id: id, tenantId: actor.tenantId },
    { $set: { status: 'PAYSLIPS_ISSUED' } },
  );
  await createRemittances(actor.tenantId, id, run.period, run.payDate);

  await writeAudit({
    tenantId: actor.tenantId,
    actorId: actor.userId,
    action: 'payroll.payslips_generated',
    entityType: 'payroll_run',
    entityId: id,
    metadata: { count: items.length },
  });

  return { generated: items.length };
}

export async function getPayslip(actor: ActorLike, runId: string, userId: string) {
  const [run, item, user, payslip] = await Promise.all([
    PayrollRun.findOne({ _id: runId, tenantId: actor.tenantId }).lean(),
    PayrollItem.findOne({ tenantId: actor.tenantId, runId, userId }).lean(),
    User.findOne({ _id: userId, tenantId: actor.tenantId }).lean(),
    Payslip.findOne({ tenantId: actor.tenantId, runId, userId }).lean(),
  ]);
  if (!run || !item || !user) throw ApiError.notFound('Payslip not found');
  if (item.isExecutive && !can(actor, 'payroll.view.exec')) throw ApiError.notFound('Payslip not found');

  return {
    run: serialize(run),
    payslip: payslip ? serialize(payslip) : null,
    employee: {
      id: String(user._id),
      firstName: user.firstName,
      lastName: user.lastName,
      jobTitle: user.jobTitle,
      email: user.email,
    },
    item: serialize(item),
  };
}

export async function payslipDownload(
  actor: { tenantId: string; userId: string },
  payslipId: string,
) {
  const payslip = await Payslip.findOne({
    _id: payslipId,
    tenantId: actor.tenantId,
    userId: actor.userId,
  }).lean();
  if (!payslip) throw ApiError.notFound('Payslip not found');

  const [run, item, user] = await Promise.all([
    PayrollRun.findOne({ _id: payslip.runId, tenantId: actor.tenantId }).lean(),
    PayrollItem.findOne({ tenantId: actor.tenantId, runId: payslip.runId, userId: actor.userId }).lean(),
    User.findOne({ _id: actor.userId, tenantId: actor.tenantId }).lean(),
  ]);
  if (!run || !item || !user) throw ApiError.notFound('Payslip not found');

  const naira = (kobo: number) => (kobo / 100).toFixed(2);
  const text = [
    'WORKHEART PAYSLIP',
    `Period: ${run.period}`,
    `Pay date: ${run.payDate}`,
    `Employee: ${user.firstName} ${user.lastName}`,
    `Job title: ${user.jobTitle ?? ''}`,
    '',
    'EARNINGS (NGN)',
    `Basic: ${naira(Number(item.basic))}`,
    `Housing: ${naira(Number(item.housing))}`,
    `Transport: ${naira(Number(item.transport))}`,
    `Other allowances: ${naira(Number(item.otherAllowances))}`,
    `Gross: ${naira(Number(item.gross))}`,
    '',
    'DEDUCTIONS (NGN)',
    `PAYE: ${naira(Number(item.paye))}`,
    `Pension (employee 8%): ${naira(Number(item.pensionEmployee))}`,
    `NHF (2.5%): ${naira(Number(item.nhf))}`,
    '',
    `NET PAY: ${naira(Number(item.net))}`,
    '',
    'Paid by the company, not deducted:',
    `Employer pension (10%): ${naira(Number(item.pensionEmployer))}`,
    `NSITF (1%): ${naira(Number(item.nsitf))}`,
    `ITF (1%): ${naira(Number(item.itf))}`,
  ].join('\n');

  return { filename: `payslip-${run.period}-${user.lastName}.txt`, text };
}

export async function bankFile(actor: ActorLike, runId: string) {
  const run = await PayrollRun.findOne({ _id: runId, tenantId: actor.tenantId }).lean();
  if (!run) throw ApiError.notFound('Payroll run not found');
  if (!['LOCKED', 'PAYSLIPS_ISSUED'].includes(run.status)) {
    throw ApiError.conflict('The run must be locked before exporting a bank file');
  }
  if (!run.approvedBy) throw ApiError.forbidden('CFO release is required before export');

  const items = await PayrollItem.find({ tenantId: actor.tenantId, runId }).lean();
  const users = await User.find({
    tenantId: actor.tenantId,
    _id: { $in: items.map((item) => item.userId) },
  }).lean();
  const accounts = await EmployeeBankAccount.find({
    tenantId: actor.tenantId,
    userId: { $in: items.map((item) => item.userId) },
    isPrimary: true,
  }).lean();

  const rows: Array<Array<string | number>> = [
    ['Employee', 'Bank', 'Account number', 'Amount (kobo)', 'Narration'],
  ];
  for (const item of items) {
    const user = users.find((candidate) => String(candidate._id) === String(item.userId));
    const account = accounts.find((candidate) => String(candidate.userId) === String(item.userId));
    rows.push([
      user ? `${user.firstName} ${user.lastName}` : String(item.userId),
      account?.bankName ?? '',
      account ? decrypt(account.accountNumberEnc) : '',
      Number(item.net),
      `Salary ${run.period}`,
    ]);
  }

  await writeAudit({
    tenantId: actor.tenantId,
    actorId: actor.userId,
    action: 'payroll.bank_file_exported',
    entityType: 'payroll_run',
    entityId: runId,
    metadata: { rows: items.length },
  });

  return { filename: `payroll-${run.period}.csv`, csv: toCsv(rows) };
}

export async function listRemittances(actor: { tenantId: string }) {
  const remittances = await Remittance.find({ tenantId: actor.tenantId })
    .sort({ dueOn: 1 })
    .lean();
  return { items: remittances.map((remittance) => serialize(remittance)), nextCursor: null };
}

export async function remit(
  actor: { tenantId: string; userId: string },
  id: string,
  input: { reference: string; remittedOn?: string },
) {
  const remittance = await Remittance.findOneAndUpdate(
    { _id: id, tenantId: actor.tenantId },
    {
      $set: {
        status: 'REMITTED',
        remittedBy: actor.userId,
        remittedOn: input.remittedOn ?? toIsoDate(new Date()),
        reference: input.reference,
      },
    },
    { new: true, lean: true },
  );
  if (!remittance) throw ApiError.notFound('Remittance not found');
  await writeAudit({
tenantId: actor.tenantId,
actorId: actor.userId,
action: 'remittance.remitted',
entityType: 'remittance',
entityId: id,
metadata: { kind: remittance.kind, reference: input.reference },
});
return serialize(remittance);
}

export async function remittanceSchedule(actor: { tenantId: string }, id: string) {
  const remittance = await Remittance.findOne({ _id: id, tenantId: actor.tenantId }).lean();
  if (!remittance) throw ApiError.notFound('Remittance not found');

  const rows: Array<Array<string | number>> = [
    ['Kind', 'Payee', 'Amount (kobo)', 'Due on', 'Status', 'Reference'],
    [
      remittance.kind,
      remittance.payee,
      Number(remittance.amount),
      remittance.dueOn,
      remittance.status,
      remittance.reference ?? '',
    ],
  ];
  return { filename: `remittance-${remittance.kind}-${remittance.dueOn}.csv`, csv: toCsv(rows) };
}
