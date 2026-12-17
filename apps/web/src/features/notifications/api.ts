import { apiFetch } from '@/lib/api';
import type { NotificationItem, NotificationSettings } from '@/lib/api-types';

export function listNotifications(params: { limit?: number; cursor?: string } = {}) {
  return apiFetch<{ items: NotificationItem[]; nextCursor: string | null }>('/notifications', {
    query: params as Record<string, string | number | undefined>,
  });
}

export function markNotificationRead(id: string) {
  return apiFetch<{ read: boolean }>(`/notifications/${id}/read`, { method: 'POST' });
}

export function getNotificationSettings() {
  return apiFetch<NotificationSettings>('/me/notification-settings');
}

export function updateNotificationSettings(input: Partial<NotificationSettings>) {
  return apiFetch<NotificationSettings>('/me/notification-settings', {
    method: 'PATCH',
    body: input,
  });
}
