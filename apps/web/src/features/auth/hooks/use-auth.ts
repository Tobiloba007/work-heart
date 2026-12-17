'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  finishMfaEnroll,
  forgotPassword,
  getMe,
  login,
  logout,
  refreshSession,
  resetPassword,
  startMfaEnroll,
  verifyMfa,
  verifyResetCode,
} from '../api';

export const authKeys = {
  me: ['auth', 'me'] as const,
};

export function useMe(options: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: authKeys.me,
    queryFn: getMe,
    enabled: options.enabled ?? true,
    staleTime: 60_000,
    retry: false,
  });
}

export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: login,
    onSuccess: (result) => {
      if (!result.mfaRequired) {
        void queryClient.invalidateQueries({ queryKey: authKeys.me });
      }
    },
  });
}

export function useVerifyMfa() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: verifyMfa,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: authKeys.me });
    },
  });
}

export function useStartMfaEnroll() {
  return useMutation({ mutationFn: startMfaEnroll });
}

export function useFinishMfaEnroll() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: finishMfaEnroll,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: authKeys.me });
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: logout,
    onSettled: () => {
      queryClient.clear();
    },
  });
}

export function useRefreshSession() {
  return useMutation({ mutationFn: refreshSession });
}

export function useForgotPassword() {
  return useMutation({ mutationFn: forgotPassword });
}

export function useVerifyResetCode() {
  return useMutation({ mutationFn: verifyResetCode });
}

export function useResetPassword() {
  return useMutation({ mutationFn: resetPassword });
}
