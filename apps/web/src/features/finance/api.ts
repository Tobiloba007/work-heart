import { apiFetch, apiFetchText } from '@/lib/api';
import type {
  PayrollRun,
  PayrollRunDetail,
  PayslipDetail,
  Remittance,
} from '@/lib/api-types';

export function listRuns() {
  return apiFetch<{ items: PayrollRun[]; nextCursor: string | null }>('/payroll/runs');
}

export function getRun(id: string) {
  return apiFetch<PayrollRunDetail>(`/payroll/runs/${id}`);
}

export function createRun(input: { period: string; payDate: string; parentRunId?: string }) {
  return apiFetch<PayrollRunDetail>('/payroll/runs', { method: 'POST', body: input });
}

export function recalculateRun(id: string) {
  return apiFetch<PayrollRunDetail>(`/payroll/runs/${id}/recalculate`, { method: 'POST' });
}

export function submitRunToHr(id: string) {
  return apiFetch<PayrollRunDetail>(`/payroll/runs/${id}/submit-hr`, { method: 'POST' });
}

export function hrReviewRun(id: string) {
  return apiFetch<PayrollRunDetail>(`/payroll/runs/${id}/hr-review`, { method: 'POST' });
}

export function approveRun(id: string) {
  return apiFetch<PayrollRunDetail>(`/payroll/runs/${id}/approve`, { method: 'POST' });
}

export function lockRun(id: string) {
  return apiFetch<PayrollRunDetail>(`/payroll/runs/${id}/lock`, { method: 'POST' });
}

export function generatePayslips(id: string) {
  return apiFetch<{ generated: number }>(`/payroll/runs/${id}/payslips`, { method: 'POST' });
}

export function getPayslip(runId: string, userId: string) {
  return apiFetch<PayslipDetail>(`/payroll/runs/${runId}/payslips/${userId}`);
}

export function downloadBankFile(runId: string) {
  return apiFetchText(`/payroll/runs/${runId}/bank-file`);
}

export function listRuleSets() {
  return apiFetch<{ items: Array<Record<string, unknown>>; nextCursor: string | null }>(
    '/payroll/rule-sets',
  );
}

export function listRemittances() {
  return apiFetch<Remittance[]>('/remittances');
}

export function remitRemittance(
  id: string,
  input: { reference?: string; remittedOn?: string },
) {
  return apiFetch<Remittance>(`/remittances/${id}/remit`, { method: 'POST', body: input });
}

export function downloadRemittanceSchedule(id: string) {
  return apiFetchText(`/remittances/${id}/schedule`);
}
