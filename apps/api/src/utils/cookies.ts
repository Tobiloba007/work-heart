import type { Response } from 'express';
import { env } from '../config/env';

const base = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: env.COOKIE_SECURE || env.NODE_ENV === 'production',
  domain: env.COOKIE_DOMAIN,
  path: '/',
};

export function setAuthCookies(
  res: Response,
  tokens: { accessToken: string; refreshToken: string; refreshMaxAgeMs: number },
): void {
  res.cookie('accessToken', tokens.accessToken, { ...base, maxAge: 15 * 60 * 1000 });
  res.cookie('refreshToken', tokens.refreshToken, {
    ...base,
    maxAge: tokens.refreshMaxAgeMs,
  });
}

export function clearAuthCookies(res: Response): void {
  res.clearCookie('accessToken', base);
  res.clearCookie('refreshToken', base);
}
