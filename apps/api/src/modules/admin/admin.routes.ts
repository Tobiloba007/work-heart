import { Router } from 'express';
import { z } from 'zod';
import { requirePermission, validate } from '../../middleware';
import { sendSuccess } from '../../utils/ApiResponse';
import { asyncHandler } from '../../utils/asyncHandler';
import {
  auditLogsCsv,
  createHandoverRequest,
  getSsoSettings,
  listAuditLogs,
  updateSsoSettings,
} from '../../services/admin.service';
import {
  getSettings,
  listApprovalChains,
  updateSettings,
  upsertApprovalChain,
} from '../../services/tenant.service';

export const adminRouter = Router();

adminRouter.get(
  '/settings',
  requirePermission('tenant.admin'),
  asyncHandler(async (req, res) => sendSuccess(res, await getSettings(req.actor!.tenantId))),
);

adminRouter.patch(
  '/settings',
  requirePermission('tenant.admin'),
  validate(z.record(z.string(), z.unknown())),
  asyncHandler(async (req, res) =>
    sendSuccess(res, await updateSettings(req.actor!.tenantId, req.body)),
  ),
);

adminRouter.get(
  '/approval-chains',
  requirePermission('tenant.admin'),
  asyncHandler(async (req, res) => sendSuccess(res, await listApprovalChains(req.actor!.tenantId))),
);

adminRouter.put(
  '/approval-chains/:type',
  requirePermission('tenant.admin'),
  validate(
    z.object({
      steps: z.array(z.record(z.string(), z.unknown())),
      thresholds: z.record(z.string(), z.unknown()).optional(),
      active: z.boolean().optional(),
    }),
  ),
  asyncHandler(async (req, res) =>
    sendSuccess(
      res,
      await upsertApprovalChain(req.actor!.tenantId, String(req.params.type), req.body),
    ),
  ),
);

adminRouter.get(
  '/audit-logs',
  requirePermission('audit.read'),
  validate(
    z.object({
      action: z.string().optional(),
      actorId: z.string().optional(),
      from: z.string().optional(),
      to: z.string().optional(),
      limit: z.coerce.number().int().min(1).max(100).optional(),
      cursor: z.string().optional(),
    }),
    'query',
  ),
  asyncHandler(async (req, res) => sendSuccess(res, await listAuditLogs(req.actor!, req.query as any))),
);

adminRouter.get(
  '/audit-logs.csv',
  requirePermission('audit.read'),
  validate(
    z.object({
      action: z.string().optional(),
      actorId: z.string().optional(),
      from: z.string().optional(),
      to: z.string().optional(),
    }),
    'query',
  ),
  asyncHandler(async (req, res) => {
    const result = await auditLogsCsv(req.actor!, req.query as any);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${result.filename}"`);
    return res.send(result.csv);
  }),
);

adminRouter.get(
  '/sso',
  requirePermission('tenant.admin'),
  asyncHandler(async (req, res) => sendSuccess(res, await getSsoSettings(req.actor!.tenantId))),
);

adminRouter.put(
  '/sso',
  requirePermission('tenant.admin'),
  validate(
    z.object({
      provider: z.enum(['google', 'microsoft']).nullable(),
      enabled: z.boolean(),
      clientId: z.string().max(200).optional(),
      clientSecret: z.string().max(500).optional(),
    }),
  ),
  asyncHandler(async (req, res) =>
    sendSuccess(res, await updateSsoSettings(req.actor!, req.body)),
  ),
);

adminRouter.post(
  '/handover-requests',
  requirePermission('tenant.admin'),
  validate(
    z.object({
      to: z.enum(['hr', 'payroll']),
      message: z.string().max(1000).optional(),
    }),
  ),
  asyncHandler(async (req, res) =>
    sendSuccess(res, await createHandoverRequest(req.actor!, req.body), 201),
  ),
);
