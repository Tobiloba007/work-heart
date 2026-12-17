import { Router } from 'express';
import { z } from 'zod';
import { idempotency, requirePermission, validate } from '../../middleware';
import { sendSuccess } from '../../utils/ApiResponse';
import { asyncHandler } from '../../utils/asyncHandler';
import { createInvites, listInvites, resendInvite, revokeInvite } from '../../services/auth.service';
import {
  IMPORT_TEMPLATE_CSV,
  confirmImport,
  createImport,
  errorsCsv,
  fixRow,
  getImport,
  saveMapping,
} from '../../services/import.service';
import { workspaceReady } from '../../services/tenant.service';

export const setupRouter = Router();

setupRouter.use(requirePermission('tenant.admin'));

setupRouter.get(
  '/ready',
  asyncHandler(async (req, res) =>
    sendSuccess(res, await workspaceReady(req.actor!.tenantId, req.actor!.userId)),
  ),
);

setupRouter.get('/imports/template', (_req, res) => {
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="workheart-people-template.csv"');
  return res.send(IMPORT_TEMPLATE_CSV);
});

setupRouter.get(
  '/invites',
  asyncHandler(async (req, res) => sendSuccess(res, await listInvites(req.actor!.tenantId))),
);

setupRouter.post(
  '/invites/:id/resend',
  asyncHandler(async (req, res) =>
    sendSuccess(
      res,
      await resendInvite({
        tenantId: req.actor!.tenantId,
        actorId: req.actor!.userId,
        inviteId: String(req.params.id),
      }),
    ),
  ),
);

setupRouter.post(
  '/invites/:id/revoke',
  asyncHandler(async (req, res) =>
    sendSuccess(
      res,
      await revokeInvite({
        tenantId: req.actor!.tenantId,
        actorId: req.actor!.userId,
        inviteId: String(req.params.id),
      }),
    ),
  ),
);

setupRouter.post(
  '/imports',
  asyncHandler(async (req, res) => {
    const csv =
      typeof req.body === 'string'
        ? req.body
        : typeof req.body?.csv === 'string'
          ? req.body.csv
          : '';
    if (!csv.trim()) {
      return res.status(400).json({
        success: false,
        error: { code: 'BAD_REQUEST', message: 'Send the CSV as text/csv or as { csv }' },
      });
    }
    const result = await createImport(req.actor!, csv, req.body?.fileName);
    return sendSuccess(res, result, 201);
  }),
);

setupRouter.put(
  '/imports/:id/mapping',
  validate(z.object({ columnMap: z.record(z.string(), z.unknown()) })),
  asyncHandler(async (req, res) => {
    const result = await saveMapping(req.actor!, String(req.params.id), req.body.columnMap);
    return sendSuccess(res, result);
  }),
);

setupRouter.get(
  '/imports/:id',
  asyncHandler(async (req, res) => {
    const result = await getImport(req.actor!, String(req.params.id));
    return sendSuccess(res, result);
  }),
);

setupRouter.patch(
  '/imports/:id/rows/:rowId',
  validate(z.record(z.string(), z.unknown())),
  asyncHandler(async (req, res) => {
    const result = await fixRow(req.actor!, String(req.params.id), String(req.params.rowId), req.body);
    return sendSuccess(res, result);
  }),
);

setupRouter.get(
  '/imports/:id/errors.csv',
  asyncHandler(async (req, res) => {
    const result = await errorsCsv(req.actor!, String(req.params.id));
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${result.filename}"`);
    return res.send(result.csv);
  }),
);

setupRouter.post(
  '/imports/:id/confirm',
  validate(z.object({ confirmElevated: z.array(z.string()).optional() })),
  asyncHandler(async (req, res) => {
    const result = await confirmImport(req.actor!, String(req.params.id), req.body);
    return sendSuccess(res, result);
  }),
);

setupRouter.post(
  '/invites/send',
  idempotency,
  validate(
    z.object({
      userIds: z.array(z.string()).min(1),
      message: z.string().max(1000).optional(),
      sendAt: z.string().datetime().optional(),
    }),
  ),
  asyncHandler(async (req, res) => {
    const result = await createInvites({
      tenantId: req.actor!.tenantId,
      actorId: req.actor!.userId,
      userIds: req.body.userIds,
      message: req.body.message,
      sendAt: req.body.sendAt ? new Date(req.body.sendAt) : undefined,
    });
    return sendSuccess(res, result, 202);
  }),
);
