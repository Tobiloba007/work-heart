import type { RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { RoleGrant, Tenant, User } from '../models';
import { isRole, permissionsFor, type Role } from '../rbac';
import { ApiError } from '../utils/ApiError';
import type { Actor } from '../types/actor';

export interface AccessTokenPayload {
  sub: string;
  tenantId: string;
  role: Role;
  type: 'access';
}

function extractToken(req: Parameters<RequestHandler>[0]): string | undefined {
  const header = req.headers.authorization;
  if (header?.startsWith('Bearer ')) return header.slice(7);

  const cookieToken: unknown = req.cookies?.accessToken;
  return typeof cookieToken === 'string' ? cookieToken : undefined;
}

export async function buildActor(userId: string, tenantId: string): Promise<Actor> {
  const [user, tenant, grants] = await Promise.all([
    User.findOne({ _id: userId, tenantId }).lean(),
    Tenant.findOne({ _id: tenantId }).lean(),
    RoleGrant.find({ tenantId, userId, revokedAt: null }).lean(),
  ]);

  if (!user || !tenant) throw ApiError.unauthorized('Session is no longer valid');
  if (user.status === 'INACTIVE') throw ApiError.forbidden('This account is inactive');

  const primaryRole: Role = isRole(String(user.primaryRole)) ? user.primaryRole : 'employee';
  const roles: Role[] = [
    primaryRole,
    ...grants
      .map((grant) => grant.roleCode)
      .filter((code): code is Role => isRole(String(code))),
  ];

  return {
    userId: String(user._id),
    tenantId: String(tenant._id),
    role: primaryRole,
    roles: [...new Set(roles)],
    permissions: permissionsFor(roles),
    user: user as Record<string, any>,
    tenant: tenant as Record<string, any>,
  };
}

export const authenticate: RequestHandler = async (req, _res, next) => {
  const token = extractToken(req);
  if (!token) return next(ApiError.unauthorized());

  try {
    const payload = jwt.verify(token, env.JWT_ACCESS_SECRET) as AccessTokenPayload;
    if (payload.type !== 'access') return next(ApiError.unauthorized('Invalid token type'));

    req.actor = await buildActor(payload.sub, payload.tenantId);
    return next();
  } catch (error) {
    if (error instanceof ApiError) return next(error);
    return next(new ApiError(401, 'INVALID_TOKEN', 'Invalid or expired token'));
  }
};

/** Loads the actor when a token is present, but never rejects the request. */
export const optionalAuthenticate: RequestHandler = async (req, _res, next) => {
  const token = extractToken(req);
  if (!token) return next();

  try {
    const payload = jwt.verify(token, env.JWT_ACCESS_SECRET) as AccessTokenPayload;
    if (payload.type === 'access') req.actor = await buildActor(payload.sub, payload.tenantId);
  } catch {
    // Public routes ignore a bad token rather than failing.
  }
  return next();
};
