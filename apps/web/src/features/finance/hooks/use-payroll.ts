'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  approveRun,
  createRun,
  downloadBankFile,
  downloadRemittanceSchedule,
  generatePayslips,
  getPayslip,
  getRun,
  hrReviewRun,
  listRemittances,
  listRuleSets,
  listRuns,
  lockRun,
  recalculateRun,
  remitRemittance,
  submitRunToHr,
} from '../api';

export const payrollKeys = {
  all: ['payroll'] as const,
  runs: ['payroll', 'runs'] as const,
  run: (id: string) => ['payroll', 'run', id] as const,
  payslip: (runId: string, userId: string) => ['payroll', 'payslip', runId, userId] as const,
  ruleSets: ['payroll', 'rule-sets'] as const,
  remittances: ['remittances'] as const,
};

export function useRuns() {
  return useQuery({ queryKey: payrollKeys.runs, queryFn: listRuns });
}

export function useRun(id: string) {
  return useQuery({
    queryKey: payrollKeys.run(id),
    queryFn: () => getRun(id),
    enabled: Boolean(id),
  });
}

export function usePayslip(runId: string, userId: string) {
  return useQuery({
    queryKey: payrollKeys.payslip(runId, userId),
    queryFn: () => getPayslip(runId, userId),
    enabled: Boolean(runId) && Boolean(userId),
  });
}

export function useRuleSets() {
  return useQuery({ queryKey: payrollKeys.ruleSets, queryFn: listRuleSets });
}

export function useRemittances() {
  return useQuery({ queryKey: payrollKeys.remittances, queryFn: listRemittances });
}

function invalidatePayroll(queryClient: ReturnType<typeof useQueryClient>) {
  void queryClient.invalidateQueries({ queryKey: payrollKeys.all });
  void queryClient.invalidateQueries({ queryKey: ['home'] });
}

export function useCreateRun() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createRun,
    onSuccess: () => invalidatePayroll(queryClient),
  });
}

export function useRecalculateRun() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: recalculateRun,
    onSuccess: () => invalidatePayroll(queryClient),
  });
}

export function useSubmitRunToHr() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: submitRunToHr,
    onSuccess: () => invalidatePayroll(queryClient),
  });
}

export function useHrReviewRun() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: hrReviewRun,
    onSuccess: () => invalidatePayroll(queryClient),
  });
}

export function useApproveRun() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: approveRun,
    onSuccess: () => invalidatePayroll(queryClient),
  });
}

export function useLockRun() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: lockRun,
    onSuccess: () => invalidatePayroll(queryClient),
  });
}

export function useGeneratePayslips() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: generatePayslips,
    onSuccess: () => invalidatePayroll(queryClient),
  });
}

export function useDownloadBankFile() {
  return useMutation({ mutationFn: downloadBankFile });
}

export function useRemitRemittance() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: { reference?: string; remittedOn?: string } }) =>
      remitRemittance(id, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: payrollKeys.remittances });
      void queryClient.invalidateQueries({ queryKey: ['home'] });
    },
  });
}

export function useDownloadRemittanceSchedule() {
  return useMutation({ mutationFn: downloadRemittanceSchedule });
}
