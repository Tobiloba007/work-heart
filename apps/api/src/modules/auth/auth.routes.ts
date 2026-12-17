import { Router } from 'express';
import { z } from 'zod';
import {
  authLimiter,
  authenticate,
  optionalAuthenticate,
  strictLimiter,
  validate,
  withTenant,
} from '../../middleware';
import { sendSuccess } from '../../utils/ApiResponse';
import { asyncHandler } from '../../utils/asyncHandler';
import { clearAuthCookies, setAuthCookies } from '../../utils/cookies';
import {
  forgotPassword,
  login,
  logout,
  mfaEnrollFinish,
  mfaEnrollStart,
  mfaVerify,
  refreshSession,
  resetPassword,
  verifyResetCode,
} from '../../services/auth.service';

export const authRouter = Router();

authRouter.post(
  '/login',
  withTenant,
  authLimiter,
  validate(
    z.object({
      email: z.string().email(),
      password: z.string().min(1),
      remember: z.boolean().optional(),
    }),
  ),
  asyncHandler(async (req, res) => {
    const result = await login({
      email: req.body.email,
      password: req.body.password,
      remember: req.body.remember,
      tenant: req.tenant!,
      userAgent: req.headers['user-agent'],
      ip: req.ip,
    });

    if (result.mfaRequired) return sendSuccess(res, result);

    setAuthCookies(res, result.tokens);
    return sendSuccess(res, {
      user: result.user,
      tenant: result.tenant,
      accessToken: result.tokens.accessToken,
    });
  }),
);

authRouter.post(
  '/mfa/verify',
  strictLimiter,
  validate(
    z.object({
      mfaToken: z.string().min(10),
      code: z.string().min(6).max(12),
      remember: z.boolean().optional(),
    }),
  ),
  asyncHandler(async (req, res) => {
    const result = await mfaVerify({
      mfaToken: req.body.mfaToken,
      code: req.body.code,
      remember: req.body.remember,
      userAgent: req.headers['user-agent'],
      ip: req.ip,
    });
    setAuthCookies(res, result.tokens);
    return sendSuccess(res, {
      user: result.user,
      tenant: result.tenant,
      accessToken: result.tokens.accessToken,
    });
  }),
);

authRouter.post(
  '/mfa/enroll',
  authenticate,
  validate(z.object({ code: z.string().min(6).max(12).optional() })),
  asyncHandler(async (req, res) => {
    if (req.body.code) {
      const result = await mfaEnrollFinish(req.actor!, req.body.code);
      return sendSuccess(res, result);
    }
    const result = await mfaEnrollStart(req.actor!);
    return sendSuccess(res, result);
  }),
);

authRouter.post(
  '/logout',
  optionalAuthenticate,
  asyncHandler(async (req, res) => {
    await logout(req.cookies?.refreshToken);
    clearAuthCookies(res);
    return sendSuccess(res, { signedOut: true });
  }),
);

authRouter.post(
  '/refresh',
  asyncHandler(async (req, res) => {
    const token = req.cookies?.refreshToken;
    if (!token) {
      return res.status(401).json({
        success: false,
        error: { code: 'UNAUTHENTICATED', message: 'No refresh token' },
      });
    }
    const result = await refreshSession(token, {
      userAgent: req.headers['user-agent'],
      ip: req.ip,
    });
    setAuthCookies(res, result.tokens);
    return sendSuccess(res, {
      user: result.user,
      tenant: result.tenant,
      accessToken: result.tokens.accessToken,
    });
  }),
);

authRouter.post(
  '/forgot',
  withTenant,
  authLimiter,
  validate(z.object({ email: z.string().email() })),
  asyncHandler(async (req, res) => {
    const result = await forgotPassword({ email: req.body.email, tenant: req.tenant! });
    return sendSuccess(res, result, 202);
  }),
);

authRouter.post(
  '/forgot/verify',
  withTenant,
  strictLimiter,
  validate(z.object({ email: z.string().email(), code: z.string().length(6) })),
  asyncHandler(async (req, res) => {
    const result = await verifyResetCode({
      email: req.body.email,
      code: req.body.code,
      tenant: req.tenant!,
    });
    return sendSuccess(res, result);
  }),
);

authRouter.post(
  '/forgot/reset',
  strictLimiter,
  validate(
    z.object({
      resetToken: z.string().min(10),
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
    const result = await resetPassword(req.body);
    return sendSuccess(res, result);
  }),
);

authRouter.get('/sso/:provider/start', (_req, res) => {
  res.status(501).json({
    success: false,
    error: {
      code: 'NOT_IMPLEMENTED',
      message: 'Google and Microsoft SSO are configured per tenant in a later milestone',
    },
  });
});

authRouter.get('/sso/:provider/callback', (_req, res) => {
  res.status(501).json({
    success: false,
    error: { code: 'NOT_IMPLEMENTED', message: 'SSO callback is not enabled yet' },
  });
});
