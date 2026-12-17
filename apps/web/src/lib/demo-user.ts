import { cookies } from 'next/headers';
import { cacheLife } from 'next/cache';
import {
  DEFAULT_DEMO_USER,
  DEMO_SESSION_COOKIE,
  findDemoUserById,
  type DemoUser,
} from './demo-session';

/**
 * The signed-in demo person for this request. Server components call this so
 * the shell and every screen agree on who is signed in; middleware has already
 * guaranteed the cookie exists on dashboard routes.
 */
export async function getDemoUser(): Promise<DemoUser> {
  'use cache: private';
  cacheLife({ stale: Infinity });

  const cookieStore = await cookies();
  return findDemoUserById(cookieStore.get(DEMO_SESSION_COOKIE)?.value) ?? DEFAULT_DEMO_USER;
}
