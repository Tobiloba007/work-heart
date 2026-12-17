'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  downloadPayoutBankFile,
  flagPayout,
  getPayout,
  listPayouts,
  payPayouts,
  releasePayouts,
  verifyPayout,
} from '../api';

export const payoutKeys = {
  all: ['payouts'] as const,
  list: (params: { tab?: 'to-pay' | 'paid' }) => ['payouts', 'list', params] as const,
  detail: (id: string) => ['payouts', 'detail', id] as const,
};

export function usePayouts(params: { tab?: 'to-pay' | 'paid' } = {}) {
  return useQuery({
    queryKey: payoutKeys.list(params),
    queryFn: () => listPayouts(params),
  });
}

export function usePayout(id: string) {
  return useQuery({
    queryKey: payoutKeys.detail(id),
    queryFn: () => getPayout(id),
    enabled: Boolean(id),
  });
}

function invalidatePayouts(queryClient: ReturnType<typeof useQueryClient>) {
  void queryClient.invalidateQueries({ queryKey: payoutKeys.all });
  void queryClient.invalidateQueries({ queryKey: ['home'] });
}

export function useVerifyPayout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: { verified: boolean; note?: string } }) =>
      verifyPayout(id, input),
    onSuccess: () => invalidatePayouts(queryClient),
  });
}

export function useFlagPayout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) => flagPayout(id, reason),
    onSuccess: () => invalidatePayouts(queryClient),
  });
}

export function usePayPayouts() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: payPayouts,
    onSuccess: () => invalidatePayouts(queryClient),
  });
}

export function useReleasePayouts() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: releasePayouts,
    onSuccess: () => invalidatePayouts(queryClient),
  });
}

export function useDownloadPayoutBankFile() {
  return useMutation({ mutationFn: downloadPayoutBankFile });
}
