import { model, models } from 'mongoose';
import { defineSchema, json } from './base';

const auditLogSchema = defineSchema(
  {
    actorId: String,
    action: { type: String, required: true, index: true },
    entityType: String,
    entityId: String,
    metadata: { type: json, default: {} },
    ip: String,
    userAgent: String,
  },
  { collection: 'audit_logs', timestamps: true },
);
auditLogSchema.index({ tenantId: 1, createdAt: -1 });

export const AuditLog = models.AuditLog ?? model('AuditLog', auditLogSchema);
