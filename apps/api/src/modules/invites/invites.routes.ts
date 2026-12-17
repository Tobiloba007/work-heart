import { Router } from 'express';
import { z } from 'zod';
import { authLimiter, validate } from '../../middleware';
import { sendSuccess } from '../../utils/ApiResponse';
import { asyncHandler } from '../../utils/asyncHandler';
import { acceptInvite, inviteDetails } from '../../services/auth.service';

export const invitesRouter = Router();

invitesRouter.get(
  '/:token',
  asyncHandler(async (req, res) => {
    const result = await inviteDetails(String(req.params.token));
    return sendSuccess(res, result);
  }),
);

invitesRouter.post(
  '/:token/accept',
  authLimiter,
  validate(
    z.object({
      password: z
        .string()
        .min(8)
        .max(128)
        .regex(/[a-z]/, 'Password must contain a lowercase letter')
        .regex(/[A-Z]/, 'Password must contain an uppercase letter')
        .regex(/\d/, 'Password must contain a number'),
    }),
  ),
  asyncHandler(async (req, res) => {
    const result = await acceptInvite({ token: String(req.params.token), password: req.body.password });
    return sendSuccess(res, result);
  }),
);
