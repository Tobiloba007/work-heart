import { Router } from 'express';
import { z } from 'zod';
import { authLimiter, strictLimiter, validate } from '../../middleware';
import { sendSuccess } from '../../utils/ApiResponse';
import { asyncHandler } from '../../utils/asyncHandler';
import {
  createOnboardingAccount,
  createWorkspace,
  resendOnboardingCode,
  slugAvailable,
  verifyOnboardingEmail,
} from '../../services/auth.service';

export const onboardingRouter = Router();

const accountSchema = z.object({
  firstName: z.string().trim().min(1).max(80),
  lastName: z.string().trim().min(1).max(80),
  email: z.string().email(),
  phone: z.string().trim().max(30).optional(),
  password: z
    .string()
    .min(8)
    .max(128)
    .regex(/[a-z]/, 'Password must contain a lowercase letter')
    .regex(/[A-Z]/, 'Password must contain an uppercase letter')
    .regex(/\d/, 'Password must contain a number'),
  roleIntent: z.string().max(80).optional(),
  extraGrants: z.array(z.string()).optional(),
});

onboardingRouter.post(
  '/accounts',
  authLimiter,
  validate(accountSchema),
  asyncHandler(async (req, res) => {
    const result = await createOnboardingAccount(req.body);
    return sendSuccess(res, result, 201);
  }),
);

onboardingRouter.post(
  '/verify-email',
  strictLimiter,
  validate(z.object({ email: z.string().email(), code: z.string().length(6) })),
  asyncHandler(async (req, res) => {
    const result = await verifyOnboardingEmail(req.body);
    return sendSuccess(res, result);
  }),
);

onboardingRouter.post(
  '/resend-code',
  authLimiter,
  validate(z.object({ email: z.string().email() })),
  asyncHandler(async (req, res) => {
    const result = await resendOnboardingCode(req.body.email);
    return sendSuccess(res, result, 202);
  }),
);

onboardingRouter.get(
  '/slug-available',
  asyncHandler(async (req, res) => {
    const slug = String(req.query.slug ?? '');
    return sendSuccess(res, await slugAvailable(slug));
  }),
);

onboardingRouter.post(
  '/workspace',
  authLimiter,
  validate(
    z.object({
      onboardingToken: z.string().min(10),
      name: z.string().trim().min(2).max(120),
      slug: z.string().trim().min(3).max(30),
      industry: z.string().max(80).optional(),
      companySize: z.string().max(40).optional(),
      registeredName: z.string().max(160).optional(),
      cacNumber: z.string().max(40).optional(),
      country: z.string().length(2).optional(),
      timezone: z.string().max(60).optional(),
      currency: z.string().length(3).optional(),
      logoUrl: z.string().url().optional(),
      extraGrants: z.array(z.string()).optional(),
    }),
  ),
  asyncHandler(async (req, res) => {
    const result = await createWorkspace(req.body);
    return sendSuccess(res, result, 201);
  }),
);
