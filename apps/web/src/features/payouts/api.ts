import { apiFetch, apiFetchText } from '@/lib/api';
import type { PayPayoutsResponse, Payout, PayoutDetail } from '@/lib/api-types';

export function listPayouts(params: { tab?: 'to-pay' | 'paid'; limit?: number } = {}) {
  return apiFetch<{ items: Payout[]; nextCursor: string | null }>('/payouts', {
    query: params as Record<string, string | number | undefined>,
  });
}

export function getPayout(id: string) {
  return apiFetch<PayoutDetail>(`/payouts/${id}`);
}

export function verifyPayout(id: string, input: { verified: boolean; note?: string }) {
  return apiFetch<PayoutDetail>(`/payouts/${id}/verify`, { method: 'POST', body: input });
}

export function flagPayout(id: string, reason: string) {
  return apiFetch<Payout>(`/payouts/${id}/flag`, { method: 'POST', body: { reason } });
}

export function payPayouts(claimIds: string[]) {
  return apiFetch<PayPayoutsResponse>('/payouts/pay', { method: 'POST', body: { claimIds } });
}

export function releasePayouts(claimIds: string[]) {
  return apiFetch<{ released: string[] }>('/payouts/release', {
    method: 'POST',
    body: { claimIds },
  });
}

export function downloadPayoutBankFile(ids: string[]) {
  return apiFetchText('/payouts/bank-file', { query: { ids: ids.join(',') } });
}
