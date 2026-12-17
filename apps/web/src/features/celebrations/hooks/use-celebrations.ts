'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getCelebrationsToday, sendWish } from '../api';

export const celebrationKeys = {
  today: ['celebrations', 'today'] as const,
};

export function useCelebrationsToday() {
  return useQuery({ queryKey: celebrationKeys.today, queryFn: getCelebrationsToday });
}

export function useSendWish() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, message }: { userId: string; message: string }) =>
      sendWish(userId, message),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: celebrationKeys.today });
      void queryClient.invalidateQueries({ queryKey: ['home'] });
    },
  });
}
