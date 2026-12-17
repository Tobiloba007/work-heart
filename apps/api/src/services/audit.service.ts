import { AuditLog } from '../models';

export interface AuditInput {
  tenantId: string;
  actorId?: string;
  action: string;
  entityType?: string;
  entityId?: string;
  metadata?: Record<string, unknown>;
  ip?: string;
  userAgent?: string;
}

/** Append-only. The audit collection is never updated or deleted by the app. */
export async function writeAudit(input: AuditInput): Promise<void> {
  await AuditLog.create({
    tenantId: input.tenantId,
    actorId: input.actorId,
    action: input.action,
    entityType: input.entityType,
    entityId: input.entityId,
    metadata: input.metadata ?? {},
    ip: input.ip,
    userAgent: input.userAgent,
  });
}

export function auditFromRequest(
  req: { actor?: { tenantId: string; userId: string }; ip?: string; headers: Record<string, unknown> },
  action: string,
  entityType?: string,
  entityId?: string,
  metadata?: Record<string, unknown>,
): Promise<void> {
  if (!req.actor) return Promise.resolve();
  return writeAudit({
    tenantId: req.actor.tenantId,
    actorId: req.actor.userId,
    action,
    entityType,
    entityId,
    metadata,
    ip: req.ip,
    userAgent: typeof req.headers['user-agent'] === 'string' ? req.headers['user-agent'] : undefined,
  });
}
