import { Router } from 'express';
import { z } from 'zod';
import { requirePermission, validate } from '../../middleware';
import { sendSuccess } from '../../utils/ApiResponse';
import { asyncHandler } from '../../utils/asyncHandler';
import { listNotifications, markNotificationRead } from '../../services/notification.service';

export const notificationsRouter = Router();

notificationsRouter.get(
  '/',
  requirePermission('self.read'),
  validate(
    z.object({
      limit: z.coerce.number().int().min(1).max(100).optional(),
      cursor: z.string().optional(),
    }),
    'query',
  ),
  asyncHandler(async (req, res) =>
    sendSuccess(
      res,
      await listNotifications(req.actor!.tenantId, req.actor!.userId, req.query as any),
    ),
  ),
);

notificationsRouter.post(
  '/:id/read',
  requirePermission('self.read'),
  asyncHandler(async (req, res) => {
    await markNotificationRead(req.actor!.tenantId, req.actor!.userId, String(req.params.id));
    return sendSuccess(res, { read: true });
  }),
);
