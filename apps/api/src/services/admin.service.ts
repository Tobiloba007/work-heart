import { AuditLog, RoleGrant, Tenant, User } from '../models';
import { ApiError } from '../utils/ApiError';
import { encrypt } from '../utils/crypto';
import { toCsv } from '../utils/csv';
import { paginate } from '../utils/pagination';
import { serialize } from '../utils/serialize';
import { writeAudit } from './audit.service';
import { notify } from './notification.service';

export async function listAuditLogs(
  actor: { tenantId: string },
  options: {
    action?: string;
    actorId?: string;
    from?: string;
    to?: string;
    limit?: number;
    cursor?: string;
  } = {},
) {
  const filter: Record<string, unknown> = { tenantId: actor.tenantId };
  if (options.action) filter.action = options.action;
  if (options.actorId) filter.actorId = options.actorId;
  if (options.from || options.to) {
    filter.createdAt = {
      ...(options.from ? { $gte: new Date(options.from) } : {}),
      ...(options.to ? { $lte: new Date(options.to) } : {}),
    };
  }

  const page = await paginate(AuditLog, filter, options);
  return { items: page.items.map((item) => serialize(item)), nextCursor: page.nextCursor };
}

export async function auditLogsCsv(
  actor: { tenantId: string; userId: string },
  options: { action?: string; actorId?: string; from?: string; to?: string } = {},
) {
  const filter: Record<string, unknown> = { tenantId: actor.tenantId };
  if (options.action) filter.action = options.action;
  if (options.actorId) filter.actorId = options.actorId;
  if (options.from || options.to) {
    filter.createdAt = {
      ...(options.from ? { $gte: new Date(options.from) } : {}),
      ...(options.to ? { $lte: new Date(options.to) } : {}),
    };
  }

  const logs = await AuditLog.find(filter).sort({ createdAt: -1 }).limit(10_000).lean();
  const rows: Array<Array<string | number>> = [
    ['When', 'Actor', 'Action', 'Entity type', 'Entity id', 'IP'],
    ...logs.map((log) => [
      log.createdAt ? new Date(log.createdAt).toISOString() : '',
      log.actorId ?? '',
      log.action,
      log.entityType ?? '',
      log.entityId ?? '',
      log.ip ?? '',
    ]),
  ];

  await writeAudit({
    tenantId: actor.tenantId,
    actorId: actor.userId,
    action: 'audit.exported',
    entityType: 'audit_log',
    metadata: { rows: logs.length },
  });

  return { filename: `audit-logs-${new Date().toISOString().slice(0, 10)}.csv`, csv: toCsv(rows) };
}

export async function getSsoSettings(tenantId: string) {
  const tenant = await Tenant.findOne({ _id: tenantId }).lean();
  if (!tenant) throw ApiError.notFound('Workspace not found');
  const sso = ((tenant.settings as Record<string, any>)?.sso ?? {}) as Record<string, any>;
  return {
    provider: sso.provider ?? null,
    enabled: Boolean(sso.enabled),
    clientId: sso.clientId ?? null,
    hasClientSecret: Boolean(sso.clientSecretEnc),
  };
}

export async function updateSsoSettings(
  actor: { tenantId: string; userId: string },
  input: {
    provider: 'google' | 'microsoft' | null;
    enabled: boolean;
    clientId?: string;
    clientSecret?: string;
  },
) {
  const tenant = await Tenant.findOne({ _id: actor.tenantId });
  if (!tenant) throw ApiError.notFound('Workspace not found');

  const settings = { ...((tenant.settings as Record<string, any>) ?? {}) };
  const current = (settings.sso ?? {}) as Record<string, any>;
  settings.sso = {
    provider: input.provider,
    enabled: input.enabled,
    clientId: input.clientId ?? current.clientId ?? null,
    clientSecretEnc: input.clientSecret ? encrypt(input.clientSecret) : current.clientSecretEnc,
  };
  tenant.settings = settings;
  await tenant.save();

  await writeAudit({
    tenantId: actor.tenantId,
    actorId: actor.userId,
    action: 'admin.sso_updated',
    entityType: 'tenant',
    entityId: actor.tenantId,
    metadata: { provider: input.provider, enabled: input.enabled },
  });

  return getSsoSettings(actor.tenantId);
}

export async function createHandoverRequest(
  actor: { tenantId: string; userId: string },
  input: { to: 'hr' | 'payroll'; message?: string },
) {
  const role = input.to === 'hr' ? 'hr_manager' : 'finance_officer';
  const direct = await User.find({ tenantId: actor.tenantId, primaryRole: role, status: 'ACTIVE' }).lean();
  const grants = await RoleGrant.find({ tenantId: actor.tenantId, roleCode: role, revokedAt: null }).lean();
  const grantedUsers = await User.find({
    tenantId: actor.tenantId,
    _id: { $in: grants.map((grant) => grant.userId) },
    status: 'ACTIVE',
  }).lean();

  const recipients = [...direct, ...grantedUsers].filter(
    (user, index, list) => list.findIndex((item) => String(item._id) === String(user._id)) === index,
  );

  await Promise.all(
    recipients.map((user) =>
      notify({
        tenantId: actor.tenantId,
        userId: String(user._id),
        type: 'handover.request',
        title: input.to === 'hr' ? 'A handover request from the Super Admin' : 'A payroll handover request',
        body: input.message ?? 'Please review the workspace setup.',
        link: input.to === 'hr' ? '/people' : '/payroll',
      }),
    ),
  );

  return { sent: recipients.length, to: input.to };
}
