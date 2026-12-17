import { Router } from 'express';
import { z } from 'zod';
import { requirePermission, validate } from '../../middleware';
import { sendSuccess } from '../../utils/ApiResponse';
import { asyncHandler } from '../../utils/asyncHandler';
import { celebrationsToday, sendWish } from '../../services/user.service';

export const celebrationsRouter = Router();

celebrationsRouter.get(
  '/today',
  requirePermission('self.read'),
  asyncHandler(async (req, res) => sendSuccess(res, await celebrationsToday(req.actor!))),
);

celebrationsRouter.post(
  '/:userId/wishes',
  requirePermission('self.write'),
  validate(z.object({ message: z.string().trim().min(1).max(500) })),
  asyncHandler(async (req, res) =>
    sendSuccess(res, await sendWish(req.actor!, String(req.params.userId), req.body.message), 201),
  ),
);
