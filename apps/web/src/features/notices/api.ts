import { apiFetch } from '@/lib/api';
import type { Notice } from '@/lib/api-types';

export function listActiveNotices() {
  return apiFetch<Notice[]>('/notices');
}

export function listManagedNotices() {
  return apiFetch<Notice[]>('/notices/manage');
}

export function postNotice(input: {
  title: string;
  body: string;
  audienceDepartmentId?: string;
  requiresAck?: boolean;
  showUntil?: string;
  status?: 'DRAFT' | 'LIVE';
}) {
  return apiFetch<Notice>('/notices', { method: 'POST', body: input });
}

export function acknowledgeNotice(id: string) {
  return apiFetch<{ acknowledged: boolean }>(`/notices/${id}/ack`, { method: 'POST' });
}

export function updateNotice(id: string, input: Record<string, unknown>) {
  return apiFetch<Notice>(`/notices/${id}`, { method: 'PATCH', body: input });
}

export function endNotice(id: string) {
  return apiFetch<Notice>(`/notices/${id}/end`, { method: 'POST' });
}

export function remindNotice(id: string) {
  return apiFetch<{ reminded: number }>(`/notices/${id}/remind`, { method: 'POST' });
}
