import { apiFetch } from '@/lib/api';
import type { HomeResponse } from '@/lib/api-types';

export function getHome() {
  return apiFetch<HomeResponse>('/home');
}
