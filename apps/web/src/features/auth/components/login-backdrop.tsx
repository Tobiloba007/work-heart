'use client';

import { usePathname } from 'next/navigation';

import { DoodleBackdrop } from '@/components/brand/doodle-backdrop';

/**
 * The doodle backdrop only belongs to the sign-in screen on mobile.
 * Every other auth route (forgot / reset password) stays on a plain surface.
 */
export function LoginBackdrop() {
  const pathname = usePathname();

  if (pathname !== '/login') return null;

  return <DoodleBackdrop variant="screen" className="lg:hidden" />;
}
