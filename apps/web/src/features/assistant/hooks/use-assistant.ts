'use client';

import { useMutation } from '@tanstack/react-query';
import { chat } from '../api';

export function useChat() {
  return useMutation({ mutationFn: chat });
}
