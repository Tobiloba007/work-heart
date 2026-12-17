import type { Employee } from '@workheart/shared';
import { apiFetchFull } from '@/lib/api';

export interface EmployeeListParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: Employee['status'];
}

export function listEmployees(params: EmployeeListParams = {}) {
  return apiFetchFull<Employee[]>('/employees', {
    query: {
      page: params.page,
      limit: params.limit,
      search: params.search,
      status: params.status,
    },
  });
}

export function getEmployee(id: string) {
  return apiFetchFull<Employee>(`/employees/${id}`);
}

export function createEmployee(input: unknown) {
  return apiFetchFull<Employee>('/employees', { method: 'POST', body: input });
}

export function updateEmployee(id: string, input: unknown) {
  return apiFetchFull<Employee>(`/employees/${id}`, { method: 'PATCH', body: input });
}

export function deleteEmployee(id: string) {
  return apiFetchFull<null>(`/employees/${id}`, { method: 'DELETE' });
}
