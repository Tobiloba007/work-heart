import { Router } from 'express';
import { z } from 'zod';
import { requirePermission, strictLimiter, validate } from '../../middleware';
import { sendSuccess } from '../../utils/ApiResponse';
import { asyncHandler } from '../../utils/asyncHandler';
import { chat } from '../../services/ai.service';

export const aiRouter = Router();

aiRouter.post(
  '/chat',
  requirePermission('self.read'),
  strictLimiter,
  validate(z.object({ message: z.string().trim().min(1).max(2000) })),
  asyncHandler(async (req, res) => sendSuccess(res, await chat(req.actor!, req.body.message))),
);
