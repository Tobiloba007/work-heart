'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  acknowledgeNotice,
  endNotice,
  listActiveNotices,
  listManagedNotices,
  postNotice,
  remindNotice,
  updateNotice,
} from '../api';

export const noticeKeys = {
  all: ['notices'] as const,
  active: ['notices', 'active'] as const,
  manage: ['notices', 'manage'] as const,
};

export function useActiveNotices() {
  return useQuery({ queryKey: noticeKeys.active, queryFn: listActiveNotices });
}

export function useManagedNotices() {
  return useQuery({ queryKey: noticeKeys.manage, queryFn: listManagedNotices });
}

export function usePostNotice() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: postNotice,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: noticeKeys.all });
      void queryClient.invalidateQueries({ queryKey: ['home'] });
    },
  });
}

export function useAcknowledgeNotice() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: acknowledgeNotice,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: noticeKeys.all });
    },
  });
}

export function useUpdateNotice() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Record<string, unknown> }) =>
      updateNotice(id, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: noticeKeys.all });
    },
  });
}

export function useEndNotice() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: endNotice,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: noticeKeys.all });
    },
  });
}

export function useRemindNotice() {
  return useMutation({ mutationFn: remindNotice });
}
