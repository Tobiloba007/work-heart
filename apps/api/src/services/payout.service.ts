import {
  Document,
  EmployeeBankAccount,
  ExpenseClaim,
  Payout,
  Request,
  User,
} from '../models';
import { ApiError } from '../utils/ApiError';
import { decrypt } from '../utils/crypto';
import { toCsv } from '../utils/csv';
import { toIsoDate } from '../utils/dates';
import { uuidv7 } from '../utils/id';
import { serialize } from '../utils/serialize';
import { writeAudit } from './audit.service';
import { notify } from './notification.service';
import { DEFAULT_SETTINGS } from './tenant.service';

interface ActorLike {
  tenantId: string;
  userId: string;
  user: Record<string, any>;
  tenant: Record<string, any>;
}

async function payoutShape(payout: Record<string, any>, tenantId: string) {
  const [claim, request, payee, bank] = await Promise.all([
    ExpenseClaim.findOne({ tenantId, requestId: payout.expenseRequestId }).lean(),
    Request.findOne({ _id: payout.expenseRequestId, tenantId }).lean(),
    User.findOne({ _id: payout.payeeId, tenantId }).lean(),
    payout.bankAccountId
      ? EmployeeBankAccount.findOne({ _id: payout.bankAccountId, tenantId }).lean()
      : null,
  ]);

  return {
    ...serialize(payout),
    claim: claim ? serialize(claim) : null,
    request: request ? serialize(request) : null,
    employee: payee
      ? {
          id: String(payee._id),
          firstName: payee.firstName,
          lastName: payee.lastName,
          photoUrl: payee.photoUrl,
          jobTitle: payee.jobTitle,
        }
      : null,
    bank: bank
      ? { bankName: bank.bankName, accountName: bank.accountName, last4: bank.last4 }
      : null,
  };
}

export async function listPayouts(
  actor: ActorLike,
  options: { tab?: 'to-pay' | 'paid'; limit?: number; cursor?: string } = {},
) {
  const statuses =
    options.tab === 'paid' ? ['PAID'] : ['READY', 'FLAGGED', 'RELEASE_NEEDED'];
  const payouts = await Payout.find({ tenantId: actor.tenantId, status: { $in: statuses } })
    .sort({ createdAt: -1 })
    .limit(Math.min(options.limit ?? 25, 100))
    .lean();
  return {
items: await Promise.all(payouts.map((payout) => payoutShape(payout, actor.tenantId))),
nextCursor: null,
};
}

export async function getPayout(actor: ActorLike, id: string) {
  const payout = await Payout.findOne({
    tenantId: actor.tenantId,
    $or: [{ _id: id }, { expenseRequestId: id }],
  }).lean();
  if (!payout) throw ApiError.notFound('Payout not found');

  const shaped = await payoutShape(payout, actor.tenantId);
  const claim = shaped.claim as Record<string, any> | null;
  const receipt = claim?.receiptDocumentId
    ? await Document.findOne({ _id: claim.receiptDocumentId, tenantId: actor.tenantId }).lean()
    : null;

  const settings = { ...DEFAULT_SETTINGS, ...(actor.tenant.settings ?? {}) };
  const limit = Number(settings.expenseExecutiveLimitKobo ?? 5_000_000);
  const spentOn = claim?.spentOn ? new Date(`${claim.spentOn}T00:00:00.000Z`) : null;
  const daysOld = spentOn ? Math.floor((Date.now() - spentOn.getTime()) / 86_400_000) : null;

  return {
    ...shaped,
    receipt: receipt
      ? { id: String(receipt._id), name: receipt.name, mimeType: receipt.mimeType, url: `/api/v1/documents/${receipt._id}` }
      : null,
    checks: [
      {
        key: 'amount_matches_receipt',
        label: 'Amount matches the receipt',
        passed: claim?.receiptStatus === 'VERIFIED',
      },
      {
        key: 'within_policy_window',
        label: 'Date within the policy window',
        passed: daysOld != null && daysOld <= 90,
        detail: daysOld != null ? `${daysOld} day(s) ago` : undefined,
      },
      {
        key: 'within_policy_limit',
        label: 'Within the policy limit',
        passed: Number(payout.amountKobo) <= limit,
      },
      {
        key: 'approved_by_manager_and_hr',
        label: 'Approved by manager and HR',
        passed: shaped.request?.status === 'APPROVED' || shaped.request?.status === 'PAID',
      },
    ],
    canPay: String(payout.payeeId) !== actor.userId && payout.status !== 'FLAGGED',
  };
}

export async function verifyPayout(
  actor: ActorLike,
  id: string,
  input: { verified: boolean; note?: string },
) {
  const payout = await Payout.findOne({
    tenantId: actor.tenantId,
    $or: [{ _id: id }, { expenseRequestId: id }],
  }).lean();
  if (!payout) throw ApiError.notFound('Payout not found');

  await ExpenseClaim.updateOne(
    { tenantId: actor.tenantId, requestId: payout.expenseRequestId },
    {
      $set: {
        receiptStatus: input.verified ? 'VERIFIED' : 'MISMATCH',
        receiptCheckedBy: actor.userId,
        receiptCheckedAt: new Date(),
      },
    },
  );

  if (!input.verified) {
    await Payout.updateOne(
      { _id: payout._id, tenantId: actor.tenantId },
      { $set: { status: 'FLAGGED', flaggedReason: input.note ?? 'Receipt does not match the claim' } },
    );
  }

  return getPayout(actor, String(payout._id));
}

export async function flagPayout(actor: ActorLike, id: string, reason: string) {
  const payout = await Payout.findOneAndUpdate(
    { tenantId: actor.tenantId, $or: [{ _id: id }, { expenseRequestId: id }] },
    { $set: { status: 'FLAGGED', flaggedReason: reason } },
    { new: true, lean: true },
  );
  if (!payout) throw ApiError.notFound('Payout not found');
  return serialize(payout);
}

export async function payPayouts(actor: ActorLike, ids: string[]) {
  if (ids.length === 0) throw ApiError.badRequest('Select at least one claim');

  const settings = { ...DEFAULT_SETTINGS, ...(actor.tenant.settings ?? {}) };
  const releaseLimit = Number(settings.payoutReleaseLimitKobo ?? 10_000_000);
  const batchId = uuidv7();
  const paid: string[] = [];
  const releaseRequired: string[] = [];
  const skipped: Array<{ id: string; reason: string }> = [];

  for (const id of ids) {
    const payout = await Payout.findOne({
      tenantId: actor.tenantId,
      $or: [{ _id: id }, { expenseRequestId: id }],
    });
    if (!payout) {
      skipped.push({ id, reason: 'Not found' });
      continue;
    }
    if (String(payout.payeeId) === actor.userId) {
      skipped.push({ id, reason: 'You cannot pay your own claim' });
      continue;
    }
    if (payout.status === 'FLAGGED') {
      skipped.push({ id, reason: 'This claim has a problem' });
      continue;
    }
    if (payout.status === 'PAID') {
      skipped.push({ id, reason: 'Already paid' });
      continue;
    }
    if (payout.status === 'RELEASE_NEEDED') {
      skipped.push({ id, reason: 'Waiting for CFO release' });
      continue;
    }
    const claim = await Request.findOne({
      _id: payout.expenseRequestId,
      tenantId: actor.tenantId,
    }).lean();
    if (!claim || claim.status !== 'APPROVED') {
      skipped.push({ id, reason: 'Claim is not approved' });
      continue;
    }
    if (Number(payout.amountKobo) > releaseLimit) {
      payout.status = 'RELEASE_NEEDED';
      await payout.save();
      releaseRequired.push(String(payout._id));
      continue;
    }

    payout.status = 'PAID';
    payout.paidBy = actor.userId;
    payout.paidAt = new Date();
    payout.batchId = batchId;
    payout.bankReference = `PAY-${batchId.slice(0, 8).toUpperCase()}`;
    await payout.save();

    await Request.updateOne(
      { _id: payout.expenseRequestId, tenantId: actor.tenantId },
      { $set: { status: 'PAID', completedAt: new Date() } },
    );
    await notify({
      tenantId: actor.tenantId,
      userId: String(payout.payeeId),
      type: 'payout.paid',
      title: 'Your expense claim was paid',
      body: `Reference ${payout.bankReference}`,
      link: `/requests/${payout.expenseRequestId}`,
    });
    paid.push(String(payout._id));
  }

  await writeAudit({
    tenantId: actor.tenantId,
    actorId: actor.userId,
    action: 'payout.paid',
    entityType: 'payout',
    metadata: { paid: paid.length, releaseRequired: releaseRequired.length, batchId },
  });

  return { paid, releaseRequired, skipped, batchId };
}

export async function releasePayouts(actor: ActorLike, ids: string[]) {
  const released: string[] = [];
  for (const id of ids) {
    const payout = await Payout.findOneAndUpdate(
      { tenantId: actor.tenantId, $or: [{ _id: id }, { expenseRequestId: id }], status: 'RELEASE_NEEDED' },
      { $set: { status: 'READY', releasedBy: actor.userId } },
      { new: true, lean: true },
    );
    if (payout) released.push(String(payout._id));
  }

  await writeAudit({
    tenantId: actor.tenantId,
    actorId: actor.userId,
    action: 'payout.released',
    entityType: 'payout',
    metadata: { released: released.length },
  });

  return { released };
}

export async function payoutBankFile(actor: ActorLike, ids: string[]) {
  const payouts = await Payout.find({
    tenantId: actor.tenantId,
    _id: { $in: ids },
    status: { $in: ['READY', 'PAID'] },
  }).lean();

  const rows: Array<Array<string | number>> = [
    ['Payee', 'Bank', 'Account number', 'Amount (kobo)', 'Reference'],
  ];
  for (const payout of payouts) {
    const [payee, bank] = await Promise.all([
      User.findOne({ _id: payout.payeeId, tenantId: actor.tenantId }).lean(),
      payout.bankAccountId
        ? EmployeeBankAccount.findOne({ _id: payout.bankAccountId, tenantId: actor.tenantId }).lean()
        : null,
    ]);
    rows.push([
      payee ? `${payee.firstName} ${payee.lastName}` : String(payout.payeeId),
      bank?.bankName ?? '',
      bank ? decrypt(bank.accountNumberEnc) : '',
      Number(payout.amountKobo),
      payout.bankReference ?? '',
    ]);
  }

  await writeAudit({
    tenantId: actor.tenantId,
    actorId: actor.userId,
    action: 'payout.bank_file_exported',
    entityType: 'payout',
    metadata: { rows: payouts.length },
  });

  return { filename: `payouts-${toIsoDate(new Date())}.csv`, csv: toCsv(rows) };
}
