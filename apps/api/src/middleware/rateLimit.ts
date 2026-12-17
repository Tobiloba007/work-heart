import rateLimit from 'express-rate-limit';

const tooManyRequests = {
  success: false as const,
  error: { code: 'TOO_MANY_REQUESTS', message: 'Too many requests, please try again later.' },
};

/** Broad limiter for the whole API surface. */
export const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 100,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: tooManyRequests,
});

/** Tighter limiter for credential endpoints. */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: tooManyRequests,
});

/** Code verification and AI endpoints. */
export const strictLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: tooManyRequests,
});
