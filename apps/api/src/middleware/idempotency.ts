import type { RequestHandler } from 'express';
import { IdempotencyKey } from '../models';
import { ApiError } from '../utils/ApiError';

const TTL_MS = 24 * 60 * 60 * 1000;

/**
 * Money-moving and invite-sending endpoints require `Idempotency-Key`.
 * A replay returns the original status and body instead of repeating the work.
 */
export const idempotency: RequestHandler = async (req, res, next) => {
  const key = req.headers['idempotency-key'];
  if (typeof key !== 'string' || key.trim().length < 8) {
    return next(ApiError.badRequest('Idempotency-Key header is required'));
  }
  if (!req.actor) return next(ApiError.unauthorized());

  const existing = await IdempotencyKey.findOne({
    tenantId: req.actor.tenantId,
    userId: req.actor.userId,
    key: key.trim(),
  }).lean();

  if (existing?.response) {
    return res.status(existing.statusCode ?? 200).json(existing.response);
  }

  const originalJson = res.json.bind(res);
  res.json = ((body: unknown) => {
    void IdempotencyKey.create({
      tenantId: req.actor!.tenantId,
      userId: req.actor!.userId,
      key: key.trim(),
      method: req.method,
      path: req.originalUrl,
      statusCode: res.statusCode,
      response: body,
      expiresAt: new Date(Date.now() + TTL_MS),
    }).catch(() => undefined);
    return originalJson(body);
  }) as typeof res.json;

  return next();
};
