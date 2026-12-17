import type { RequestHandler } from 'express';
import { can, canAny, type Permission, type Role } from '../rbac';
import { ApiError } from '../utils/ApiError';

/** Permission guard — must run after `authenticate`. */
export const requirePermission =
  (...permissions: Permission[]): RequestHandler =>
  (req, _res, next) => {
    if (!req.actor) return next(ApiError.unauthorized());
    if (!permissions.every((permission) => can(req.actor!, permission))) {
      return next(ApiError.forbidden());
    }
    return next();
  };

/** Any one of the listed permissions is enough. */
export const requireAnyPermission =
  (permissions: Permission[]): RequestHandler =>
  (req, _res, next) => {
    if (!req.actor) return next(ApiError.unauthorized());
    if (!canAny(req.actor, permissions)) return next(ApiError.forbidden());
    return next();
  };

/** Role guard kept for the few places where a role is the resource itself. */
export const authorize =
  (...roles: Role[]): RequestHandler =>
  (req, _res, next) => {
    if (!req.actor) return next(ApiError.unauthorized());
    if (roles.length > 0 && !roles.some((role) => req.actor!.roles.includes(role))) {
      return next(ApiError.forbidden());
    }
    return next();
  };
