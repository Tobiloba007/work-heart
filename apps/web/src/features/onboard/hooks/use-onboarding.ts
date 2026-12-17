'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  acceptInvite,
  checkSlug,
  confirmImport,
  createAccount,
  createImport,
  createWorkspace,
  downloadImportErrors,
  fixImportRow,
  getImport,
  getInvite,
  listInvites,
  resendCode,
  sendInvites,
  verifyEmail,
} from '../api';

export const onboardingKeys = {
  slug: (slug: string) => ['onboarding', 'slug', slug] as const,
  invite: (token: string) => ['invites', token] as const,
  importJob: (id: string) => ['setup', 'import', id] as const,
  invites: ['setup', 'invites'] as const,
};

export function useSlugAvailability(slug: string) {
  return useQuery({
    queryKey: onboardingKeys.slug(slug),
    queryFn: () => checkSlug(slug),
    enabled: slug.length >= 3,
  });
}

export function useInvite(token: string) {
  return useQuery({
    queryKey: onboardingKeys.invite(token),
    queryFn: () => getInvite(token),
    enabled: Boolean(token),
  });
}

export function useImportJob(id: string) {
  return useQuery({
    queryKey: onboardingKeys.importJob(id),
    queryFn: () => getImport(id),
    enabled: Boolean(id),
  });
}

export function useInvites() {
  return useQuery({ queryKey: onboardingKeys.invites, queryFn: listInvites });
}

export function useCreateAccount() {
  return useMutation({ mutationFn: createAccount });
}

export function useVerifyEmail() {
  return useMutation({ mutationFn: verifyEmail });
}

export function useResendCode() {
  return useMutation({ mutationFn: resendCode });
}

export function useCreateWorkspace() {
  return useMutation({ mutationFn: createWorkspace });
}

export function useAcceptInvite() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ token, password }: { token: string; password: string }) =>
      acceptInvite(token, password),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['auth'] });
    },
  });
}

export function useCreateImport() {
  return useMutation({
    mutationFn: ({ csv, fileName }: { csv: string; fileName?: string }) =>
      createImport(csv, fileName),
  });
}

export function useFixImportRow() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      rowId,
      patch,
    }: {
      id: string;
      rowId: string;
      patch: Record<string, unknown>;
    }) => fixImportRow(id, rowId, patch),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({ queryKey: onboardingKeys.importJob(variables.id) });
    },
  });
}

export function useConfirmImport() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, confirmElevated }: { id: string; confirmElevated?: string[] }) =>
      confirmImport(id, confirmElevated),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['setup'] });
    },
  });
}

export function useDownloadImportErrors() {
  return useMutation({ mutationFn: downloadImportErrors });
}

export function useSendInvites() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: sendInvites,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: onboardingKeys.invites });
    },
  });
}
