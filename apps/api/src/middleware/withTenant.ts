import type { RequestHandler } from 'express';
import { env } from '../config/env';
import { Tenant } from '../models';
import { ApiError } from '../utils/ApiError';
import { isUuid } from '../utils/id';

function tenantSlugFromHost(host: string | undefined): string | undefined {
  if (!host) return undefined;
  const hostname = host.split(':')[0];
  const parts = hostname.split('.');
  if (parts.length < 3) return undefined;
  return parts[0];
}

/**
 * Resolves the tenant for public routes. The tenant is never accepted from a
 * request body; it comes from the subdomain or the `X-Tenant-ID` header.
 */
export const withTenant: RequestHandler = async (req, _res, next) => {
  try {
    const header = req.headers['x-tenant-id'];
    const candidate =
      (typeof header === 'string' && header.trim()) ||
      tenantSlugFromHost(req.headers.host) ||
      env.DEFAULT_TENANT_SLUG;

    const tenant = isUuid(candidate)
      ? await Tenant.findOne({ _id: candidate, status: 'ACTIVE' }).lean()
      : await Tenant.findOne({ slug: candidate.toLowerCase(), status: 'ACTIVE' }).lean();

    if (!tenant) return next(ApiError.notFound('Workspace not found'));

    req.tenant = tenant as Record<string, any>;
    return next();
  } catch (error) {
    return next(error);
  }
};
