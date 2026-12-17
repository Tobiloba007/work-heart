import type { RequestHandler } from 'express';
import { requiresMfa } from '../rbac';
import { ApiError } from '../utils/ApiError';

/**
 * RBAC-07 / FR-AUTH-03: every account at Level 2 or above must finish
 * two-step enrolment before using the workspace. Only the enrolment, session
 * and profile routes stay open.
 */
const ALLOWED = [
  '/auth/mfa/enroll',
  '/auth/logout',
  '/auth/refresh',
  '/me',
  '/me/notification-settings',
];

export const requireMfaEnrolled: RequestHandler = (req, _res, next) => {
  if (!req.actor) return next(ApiError.unauthorized());
  if (!requiresMfa(req.actor.roles)) return next();
  if (req.actor.user.mfaEnabled) return next();
  if (ALLOWED.some((path) => req.path === path || req.path.startsWith(`${path}/`))) return next();

  return next(
    new ApiError(
      403,
      'MFA_SETUP_REQUIRED',
      'Set up two-step verification before using the workspace',
    ),
  );
};
