'use client';

import { createContext, useContext, type ReactNode } from 'react';
import { useMe } from '../hooks/use-auth';
import type { MeResponse, Role } from '@/lib/api-types';

interface SessionValue {
  me: MeResponse | undefined;
  isLoading: boolean;
  isError: boolean;
  refetch: () => void;
}

const SessionContext = createContext<SessionValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const query = useMe();

  return (
    <SessionContext.Provider
      value={{
        me: query.data,
        isLoading: query.isLoading,
        isError: query.isError,
        refetch: () => void query.refetch(),
      }}
    >
      {children}
    </SessionContext.Provider>
  );
}

export function useSession(): SessionValue {
  const value = useContext(SessionContext);
  if (!value) throw new Error('useSession must be used inside SessionProvider');
  return value;
}

/** The signed-in person, or null while the session is still loading. */
export function useCurrentUser() {
  return useSession().me?.user ?? null;
}

export function useTenant() {
  return useSession().me?.tenant ?? null;
}

export function useRoles(): Role[] {
  return useSession().me?.roles ?? [];
}

export function useHasRole(...roles: Role[]) {
  const mine = useRoles();
  return roles.some((role) => mine.includes(role));
}

export function usePermissions() {
  return useSession().me?.permissions ?? [];
}

export function useCan(permission: string) {
  return usePermissions().includes(permission);
}
