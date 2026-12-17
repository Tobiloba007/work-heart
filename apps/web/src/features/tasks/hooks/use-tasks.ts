'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createTask,
  getTask,
  getTaskPeople,
  getTeamReports,
  listReports,
  listTasks,
  submitReport,
  updateTask,
} from '../api';

export const taskKeys = {
  all: ['tasks'] as const,
  list: (params: { status?: string; limit?: number }) => ['tasks', 'list', params] as const,
  detail: (id: string) => ['tasks', 'detail', id] as const,
  people: (id: string, params: { q?: string }) => ['tasks', 'people', id, params] as const,
  reports: (id: string) => ['tasks', 'reports', id] as const,
  teamReports: (id: string) => ['tasks', 'team-reports', id] as const,
};

export function useTasks(params: { status?: string; limit?: number } = {}) {
  return useQuery({
    queryKey: taskKeys.list(params),
    queryFn: () => listTasks(params),
  });
}

export function useTask(id: string) {
  return useQuery({
    queryKey: taskKeys.detail(id),
    queryFn: () => getTask(id),
    enabled: Boolean(id),
  });
}

export function useTaskPeople(id: string, params: { q?: string } = {}) {
  return useQuery({
    queryKey: taskKeys.people(id, params),
    queryFn: () => getTaskPeople(id, params),
    enabled: Boolean(id),
  });
}

export function useTaskReports(id: string) {
  return useQuery({
    queryKey: taskKeys.reports(id),
    queryFn: () => listReports(id),
    enabled: Boolean(id),
  });
}

export function useTeamReports(id: string) {
  return useQuery({
    queryKey: taskKeys.teamReports(id),
    queryFn: () => getTeamReports(id),
    enabled: Boolean(id),
  });
}

export function useCreateTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createTask,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: taskKeys.all });
      void queryClient.invalidateQueries({ queryKey: ['home'] });
    },
  });
}

export function useUpdateTask(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: Record<string, unknown>) => updateTask(id, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: taskKeys.all });
    },
  });
}

export function useSubmitReport(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: {
      kind: 'DAILY' | 'WEEKLY' | 'MONTHLY';
      periodDate?: string;
      body: Record<string, unknown>;
    }) => submitReport(id, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: taskKeys.reports(id) });
      void queryClient.invalidateQueries({ queryKey: taskKeys.detail(id) });
    },
  });
}
