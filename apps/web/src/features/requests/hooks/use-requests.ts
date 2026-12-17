'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  approveRequest,
  cancelRequest,
  createAttendanceCorrections,
  createEquipment,
  createExpenses,
  createLeave,
  getApproval,
  getLeaveBalances,
  getRequest,
  getUpcomingLeave,
  listApprovals,
  listHolidays,
  listLeaveTypes,
  listRequests,
  rejectRequest,
  resubmitRequest,
  type ListRequestsParams,
} from '../api';

export const requestKeys = {
  all: ['requests'] as const,
  list: (params: ListRequestsParams) => ['requests', 'list', params] as const,
  detail: (id: string) => ['requests', 'detail', id] as const,
  balances: ['requests', 'balances'] as const,
  upcoming: ['requests', 'upcoming'] as const,
  leaveTypes: ['leave', 'types'] as const,
  holidays: (year?: number) => ['leave', 'holidays', year ?? 'all'] as const,
  approvals: ['approvals'] as const,
  approvalList: (params: { status?: string; limit?: number }) =>
    ['approvals', 'list', params] as const,
  approvalDetail: (id: string) => ['approvals', 'detail', id] as const,
};

export function useRequests(params: ListRequestsParams = {}) {
  return useQuery({
    queryKey: requestKeys.list(params),
    queryFn: () => listRequests(params),
  });
}

export function useRequest(id: string) {
  return useQuery({
    queryKey: requestKeys.detail(id),
    queryFn: () => getRequest(id),
    enabled: Boolean(id),
  });
}

export function useLeaveBalances() {
  return useQuery({ queryKey: requestKeys.balances, queryFn: getLeaveBalances });
}

export function useUpcomingLeave() {
  return useQuery({ queryKey: requestKeys.upcoming, queryFn: getUpcomingLeave });
}

export function useLeaveTypes() {
  return useQuery({ queryKey: requestKeys.leaveTypes, queryFn: listLeaveTypes });
}

export function useHolidays(year?: number) {
  return useQuery({
    queryKey: requestKeys.holidays(year),
    queryFn: () => listHolidays(year),
  });
}

export function useApprovals(params: { status?: string; limit?: number } = {}) {
  return useQuery({
    queryKey: requestKeys.approvalList(params),
    queryFn: () => listApprovals(params),
  });
}

export function useApproval(id: string) {
  return useQuery({
    queryKey: requestKeys.approvalDetail(id),
    queryFn: () => getApproval(id),
    enabled: Boolean(id),
  });
}

function invalidateRequests(queryClient: ReturnType<typeof useQueryClient>) {
  void queryClient.invalidateQueries({ queryKey: requestKeys.all });
  void queryClient.invalidateQueries({ queryKey: requestKeys.approvals });
  void queryClient.invalidateQueries({ queryKey: ['home'] });
}

export function useCreateLeave() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createLeave,
    onSuccess: () => invalidateRequests(queryClient),
  });
}

export function useCreateExpenses() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createExpenses,
    onSuccess: () => invalidateRequests(queryClient),
  });
}

export function useCreateEquipment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createEquipment,
    onSuccess: () => invalidateRequests(queryClient),
  });
}

export function useCreateAttendanceCorrections() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createAttendanceCorrections,
    onSuccess: () => invalidateRequests(queryClient),
  });
}

export function useCancelRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: cancelRequest,
    onSuccess: () => invalidateRequests(queryClient),
  });
}

export function useResubmitRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason?: string }) => resubmitRequest(id, reason),
    onSuccess: () => invalidateRequests(queryClient),
  });
}

export function useApproveRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, comment }: { id: string; comment?: string }) => approveRequest(id, comment),
    onSuccess: () => invalidateRequests(queryClient),
  });
}

export function useRejectRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, comment }: { id: string; comment: string }) => rejectRequest(id, comment),
    onSuccess: () => invalidateRequests(queryClient),
  });
}
