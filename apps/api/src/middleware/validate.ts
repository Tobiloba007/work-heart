import type { RequestHandler } from 'express';
import type { ZodType } from 'zod';
import { ApiError } from '../utils/ApiError';

export type RequestPart = 'body' | 'query' | 'params';

/**
 * Parses and coerces one part of the request against a zod schema from
 * `@workheart/shared`, so the API validates with the exact same rules the
 * frontend forms use.
 *
 * In Express 5 `req.query` and `req.params` are getters, so the parsed value has
 * to be redefined as an own property rather than assigned.
 */
export const validate =
  (schema: ZodType, part: RequestPart = 'body'): RequestHandler =>
  (req, _res, next) => {
    const result = schema.safeParse(req[part]);

    if (!result.success) {
      return next(ApiError.unprocessable('Validation failed', result.error.issues));
    }

    if (part === 'body') {
      req.body = result.data;
    } else {
      Object.defineProperty(req, part, {
        value: result.data,
        writable: true,
        enumerable: true,
        configurable: true,
      });
    }

    next();
  };
