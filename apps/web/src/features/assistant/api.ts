import { apiFetch } from '@/lib/api';
import type { AiChatResponse } from '@/lib/api-types';

export function chat(message: string) {
  return apiFetch<AiChatResponse>('/ai/chat', { method: 'POST', body: { message } });
}
