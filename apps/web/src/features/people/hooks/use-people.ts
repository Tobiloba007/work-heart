'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createPerson,
  getPerson,
  listAssignablePeople,
  listDepartments,
  listDirectory,
  listPeople,
  listTeamMembers,
  offboardPerson,
  sendPasswordResetEmail,
  updateOffboardChecklist,
  updatePerson,
} from '../api';

export const peopleKeys = {
  all: ['people'] as const,
  directory: (params: { q?: string; limit?: number }) => ['people', 'directory', params] as const,
  team: ['people', 'team'] as const,
  assignable: (params: { scope?: string; q?: string }) => ['people', 'assignable', params] as const,
  departments: ['people', 'departments'] as const,
  list: (params: { status?: string; dept?: string; q?: string }) => ['people', 'list', params] as const,
  detail: (id: string) => ['people', 'detail', id] as const,
};

export function useDirectory(params: { q?: string; limit?: number } = {}) {
  return useQuery({
    queryKey: peopleKeys.directory(params),
    queryFn: () => listDirectory(params),
  });
}

export function useTeamMembers() {
  return useQuery({ queryKey: peopleKeys.team, queryFn: listTeamMembers });
}

export function useAssignablePeople(params: { scope?: 'team' | 'everyone'; q?: string } = {}) {
  return useQuery({
    queryKey: peopleKeys.assignable(params),
    queryFn: () => listAssignablePeople(params),
  });
}

export function useDepartments() {
  return useQuery({ queryKey: peopleKeys.departments, queryFn: listDepartments });
}

export function usePeopleList(params: { status?: string; dept?: string; q?: string } = {}) {
  return useQuery({
    queryKey: peopleKeys.list(params),
    queryFn: () => listPeople(params),
  });
}

export function usePerson(id: string) {
  return useQuery({
    queryKey: peopleKeys.detail(id),
    queryFn: () => getPerson(id),
    enabled: Boolean(id),
  });
}

export function useCreatePerson() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createPerson,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: peopleKeys.all });
    },
  });
}

export function useUpdatePerson(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: Record<string, unknown>) => updatePerson(id, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: peopleKeys.all });
    },
  });
}

export function useSendPasswordReset() {
  return useMutation({ mutationFn: sendPasswordResetEmail });
}

export function useOffboardPerson() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: string;
      input: { lastWorkingDay: string; reason: string; checklist?: string[] };
    }) => offboardPerson(id, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: peopleKeys.all });
    },
  });
}

export function useUpdateOffboardChecklist() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, item, done }: { id: string; item: string; done: boolean }) =>
      updateOffboardChecklist(id, item, done),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: peopleKeys.all });
    },
  });
}
