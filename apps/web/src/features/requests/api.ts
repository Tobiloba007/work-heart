import { apiFetch } from '@/lib/api';
import type {
  ApprovalItem,
  CreateBatchResponse,
  Holiday,
  LeaveBalance,
  LeaveType,
  RequestDetail,
  RequestSummary,
} from '@/lib/api-types';

export interface ListRequestsParams {
  type?: string;
  status?: string;
  limit?: number;
  cursor?: string;
}

export function listRequests(params: ListRequestsParams = {}) {
  return apiFetch<{ items: RequestSummary[]; nextCursor: string | null }>('/requests', {
    query: params as Record<string, string | number | undefined>,
  });
}

export function getRequest(id: string) {
  return apiFetch<RequestDetail>(`/requests/${id}`);
}

export function cancelRequest(id: string) {
  return apiFetch<RequestDetail>(`/requests/${id}/cancel`, { method: 'POST' });
}

export function resubmitRequest(id: string, reason?: string) {
  return apiFetch<RequestDetail>(`/requests/${id}/resubmit`, {
    method: 'POST',
    body: { reason },
  });
}

export function createLeave(input: {
  leaveTypeId?: string;
  type?: string;
  startDate: string;
  endDate: string;
  reason: string;
  documentId?: string;
}) {
  return apiFetch<RequestDetail>('/requests/leave', { method: 'POST', body: input });
}

export function createExpenses(
  entries: Array<{
    category: 'TRAVEL' | 'MEALS' | 'OFFICE_SUPPLIES' | 'OTHER';
    amountKobo: number;
    spentOn: string;
    description: string;
    receiptDocumentId: string;
  }>,
) {
  return apiFetch<CreateBatchResponse>('/requests/expenses', {
    method: 'POST',
    body: { entries },
  });
}

export function createEquipment(
  entries: Array<{
    item: string;
    reason: string;
    urgency?: 'NORMAL' | 'URGENT';
    estimatedCostKobo?: number;
  }>,
) {
  return apiFetch<CreateBatchResponse>('/requests/equipment', {
    method: 'POST',
    body: { entries },
  });
}

export function createAttendanceCorrections(
  entries: Array<{
    day: string;
    issue: 'FORGOT_IN' | 'FORGOT_OUT' | 'WRONG_TIME' | 'WRONG_PLACE';
    correctTime: string;
    reason: string;
  }>,
) {
  return apiFetch<CreateBatchResponse>('/requests/attendance', {
    method: 'POST',
    body: { entries },
  });
}

export function listApprovals(params: { status?: string; limit?: number; cursor?: string } = {}) {
  return apiFetch<{ items: ApprovalItem[]; nextCursor: string | null }>('/approvals', {
    query: params as Record<string, string | number | undefined>,
  });
}

export function getApproval(id: string) {
  return apiFetch<RequestDetail>(`/approvals/${id}`);
}

export function approveRequest(id: string, comment?: string) {
  return apiFetch<RequestDetail>(`/approvals/${id}/approve`, {
    method: 'POST',
    body: { comment },
  });
}

export function rejectRequest(id: string, comment: string) {
  return apiFetch<RequestDetail>(`/approvals/${id}/reject`, {
    method: 'POST',
    body: { comment },
  });
}

export function getLeaveBalances() {
  return apiFetch<LeaveBalance[]>('/requests/balances');
}

export function getUpcomingLeave() {
  return apiFetch<Array<Record<string, unknown>>>('/requests/upcoming');
}

export function listLeaveTypes() {
  return apiFetch<{ items: LeaveType[]; nextCursor: string | null }>('/leave/types');
}

export function listHolidays(year?: number) {
  return apiFetch<{ items: Holiday[]; nextCursor: string | null }>('/leave/holidays', {
    query: { year },
  });
}
