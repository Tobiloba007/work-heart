import { apiFetch } from '@/lib/api';
import type { Task, TaskAssignee, TaskReport } from '@/lib/api-types';

export function listTasks(params: { status?: string; limit?: number; cursor?: string } = {}) {
  return apiFetch<{ items: Task[]; nextCursor: string | null }>('/tasks', {
    query: params as Record<string, string | number | undefined>,
  });
}

export function getTask(id: string) {
  return apiFetch<Task>(`/tasks/${id}`);
}

export function createTask(input: {
  title: string;
  description?: string;
  assigneeIds: string[];
  leadId?: string;
  dueAt?: string;
  priority?: 'LOW' | 'MEDIUM' | 'HIGH';
  requiresDaily?: boolean;
  requiresWeekly?: boolean;
  requiresMonthly?: boolean;
}) {
  return apiFetch<Task>('/tasks', { method: 'POST', body: input });
}

export function updateTask(id: string, input: Record<string, unknown>) {
  return apiFetch<Task>(`/tasks/${id}`, { method: 'PATCH', body: input });
}

export function getTaskPeople(id: string, params: { q?: string; limit?: number } = {}) {
  return apiFetch<{ items: TaskAssignee[]; nextCursor: string | null }>(`/tasks/${id}/people`, {
    query: params as Record<string, string | number | undefined>,
  });
}

export function submitReport(
  id: string,
  input: {
    kind: 'DAILY' | 'WEEKLY' | 'MONTHLY';
    periodDate?: string;
    body: Record<string, unknown>;
    documentId?: string;
  },
) {
  return apiFetch<TaskReport>(`/tasks/${id}/reports`, { method: 'POST', body: input });
}

export function listReports(id: string) {
  return apiFetch<TaskReport[]>(`/tasks/${id}/reports`);
}

export function getTeamReports(id: string) {
  return apiFetch<{
    expected: number;
    submitted: number;
    missing: Array<{ id: string; firstName: string; lastName: string; photoUrl?: string }>;
  }>(`/tasks/${id}/team-reports`);
}
