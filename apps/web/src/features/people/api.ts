import { apiFetch } from '@/lib/api';
import type {
  AssignablePerson,
  Department,
  DirectoryPerson,
  PersonDetail,
  PersonListItem,
  TeamMember,
} from '@/lib/api-types';

export function listDirectory(params: { q?: string; limit?: number; cursor?: string } = {}) {
  return apiFetch<{ items: DirectoryPerson[]; nextCursor: string | null }>('/people/directory', {
    query: params as Record<string, string | number | undefined>,
  });
}

export function listTeamMembers() {
  return apiFetch<TeamMember[]>('/people/team/members');
}

export function listAssignablePeople(params: { scope?: 'team' | 'everyone'; q?: string } = {}) {
  return apiFetch<AssignablePerson[]>('/people/assignable-people', {
    query: params as Record<string, string | undefined>,
  });
}

export function listDepartments() {
  return apiFetch<Department[]>('/people/departments');
}

export function listPeople(
  params: { status?: string; dept?: string; q?: string; limit?: number; cursor?: string } = {},
) {
  return apiFetch<{ items: PersonListItem[]; nextCursor: string | null }>('/people/people', {
    query: params as Record<string, string | number | undefined>,
  });
}

export function getPerson(id: string) {
  return apiFetch<PersonDetail>(`/people/people/${id}`);
}

export function createPerson(input: {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  jobTitle: string;
  departmentId?: string;
  lineManagerId?: string;
  hireDate: string;
  employmentType?: 'PERMANENT' | 'CONTRACT' | 'INTERN';
  role?: 'employee' | 'line_manager';
  contractEndDate?: string;
}) {
  return apiFetch<PersonDetail>('/people/people', { method: 'POST', body: input });
}

export function updatePerson(id: string, input: Record<string, unknown>) {
  return apiFetch<PersonDetail>(`/people/people/${id}`, { method: 'PATCH', body: input });
}

export function sendPasswordResetEmail(id: string) {
  return apiFetch<{ sent: boolean }>(`/people/people/${id}/password-reset-email`, {
    method: 'POST',
  });
}

export function offboardPerson(
  id: string,
  input: { lastWorkingDay: string; reason: string; checklist?: string[] },
) {
  return apiFetch<PersonDetail>(`/people/people/${id}/offboard`, { method: 'POST', body: input });
}

export function updateOffboardChecklist(id: string, item: string, done: boolean) {
  return apiFetch<{ checklist: Record<string, boolean> }>(
    `/people/people/${id}/offboard/checklist/${item}`,
    { method: 'PATCH', body: { done } },
  );
}
