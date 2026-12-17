import { Router } from 'express';
import { z } from 'zod';
import { requirePermission, validate } from '../../middleware';
import { sendSuccess } from '../../utils/ApiResponse';
import { asyncHandler } from '../../utils/asyncHandler';
import {
  acknowledgeNotice,
  listActiveNotices,
  manageNotices,
  postNotice,
  remindNotice,
  updateNotice,
  endNotice,
} from '../../services/notice.service';

export const noticesRouter = Router();

noticesRouter.get(
  '/',
  requirePermission('self.read'),
  asyncHandler(async (req, res) => sendSuccess(res, await listActiveNotices(req.actor!))),
);

noticesRouter.get(
  '/manage',
  requirePermission('notice.post'),
  asyncHandler(async (req, res) => sendSuccess(res, await manageNotices(req.actor!))),
);

noticesRouter.post(
  '/',
  requirePermission('notice.post'),
  validate(
    z.object({
      title: z.string().trim().min(1).max(200),
      body: z.string().trim().min(1).max(5000),
      audienceDepartmentId: z.string().optional(),
      requiresAck: z.boolean().optional(),
      showUntil: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
      status: z.enum(['DRAFT', 'LIVE']).optional(),
    }),
  ),
  asyncHandler(async (req, res) => sendSuccess(res, await postNotice(req.actor!, req.body), 201)),
);

noticesRouter.post(
  '/:id/ack',
  requirePermission('self.read'),
  asyncHandler(async (req, res) =>
    sendSuccess(res, await acknowledgeNotice(req.actor!, String(req.params.id))),
  ),
);

noticesRouter.patch(
  '/:id',
  requirePermission('notice.post'),
  // Edit a posted notice.
  validate(
    z.object({
      title: z.string().trim().min(1).max(200).optional(),
      body: z.string().trim().min(1).max(5000).optional(),
      audienceDepartmentId: z.string().nullable().optional(),
      requiresAck: z.boolean().optional(),
      showUntil: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
      status: z.enum(['DRAFT', 'LIVE', 'ENDED']).optional(),
    }),
  ),
  asyncHandler(async (req, res) =>
    sendSuccess(res, await updateNotice(req.actor!, String(req.params.id), req.body)),
  ),
);

noticesRouter.post(
  '/:id/end',
  requirePermission('notice.post'),
  asyncHandler(async (req, res) => sendSuccess(res, await endNotice(req.actor!, String(req.params.id)))),
);

noticesRouter.post(
  '/:id/remind',
  requirePermission('notice.post'),
  asyncHandler(async (req, res) => sendSuccess(res, await remindNotice(req.actor!, String(req.params.id)))),
);
