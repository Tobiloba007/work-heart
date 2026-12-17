'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  downloadMyPayslip,
  getMyDocuments,
  getMyPayslips,
  updateEmergencyContact,
  updateMe,
  uploadDocument,
} from '../api';
import { authKeys } from '@/features/auth/hooks/use-auth';

export const profileKeys = {
  all: ['profile'] as const,
  payslips: ['profile', 'payslips'] as const,
  documents: ['profile', 'documents'] as const,
};

export function useMyPayslips() {
  return useQuery({ queryKey: profileKeys.payslips, queryFn: getMyPayslips });
}

export function useMyDocuments() {
  return useQuery({ queryKey: profileKeys.documents, queryFn: getMyDocuments });
}

export function useUpdateMe() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateMe,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: authKeys.me });
    },
  });
}

export function useUpdateEmergencyContact() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateEmergencyContact,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: authKeys.me });
    },
  });
}

export function useUploadDocument() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: uploadDocument,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: profileKeys.documents });
    },
  });
}

export function useDownloadPayslip() {
  return useMutation({ mutationFn: downloadMyPayslip });
}
