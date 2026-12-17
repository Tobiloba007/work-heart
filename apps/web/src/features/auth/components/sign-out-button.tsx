'use client';

import { useRouter } from 'next/navigation';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { useLogout } from '../hooks/use-auth';

/**
 * The actual teardown, exposed so a caller can confirm first and only then
 * drop the session — the bare button below signs out on click.
 */
export function useSignOut() {
  const router = useRouter();
  const logout = useLogout();

  return function signOut() {
    logout.mutate(undefined, {
      onSettled: () => {
        document.cookie = 'wh_session=; path=/; max-age=0; samesite=lax';
        router.replace('/login');
        router.refresh();
      },
    });
  };
}

export function SignOutButton({
  className,
  children,
}: {
  className?: string;
  children?: ReactNode;
} = {}) {
  const signOut = useSignOut();

  return (
    <button
      type="button"
      onClick={signOut}
      className={cn(
        'rounded-xl border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink transition hover:bg-page focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15',
        className,
      )}
    >
      {children ?? 'Sign out'}
    </button>
  );
}
