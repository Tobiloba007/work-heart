import { apiFetch } from '@/lib/api';
import type { Celebration } from '@/lib/api-types';

export function getCelebrationsToday() {
  return apiFetch<Celebration[]>('/celebrations/today');
}

export function sendWish(userId: string, message: string) {
  return apiFetch<{ sent: boolean }>(`/celebrations/${userId}/wishes`, {
    method: 'POST',
    body: { message },
  });
}
