import { apiFetch, apiFetchText } from '@/lib/api';
import type {
  ImportJob,
  InviteDetails,
  InviteRecord,
  OnboardingAccountResponse,
  SlugAvailability,
  VerifyEmailResponse,
  WorkspaceResponse,
} from '@/lib/api-types';

export function createAccount(input: {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  password: string;
  roleIntent?: string;
  extraGrants?: string[];
}) {
  return apiFetch<OnboardingAccountResponse>('/onboarding/accounts', {
    method: 'POST',
    body: input,
  });
}

export function verifyEmail(input: { email: string; code: string }) {
  return apiFetch<VerifyEmailResponse>('/onboarding/verify-email', {
    method: 'POST',
    body: input,
  });
}

export function resendCode(email: string) {
  return apiFetch<{ sent: boolean }>('/onboarding/resend-code', {
    method: 'POST',
    body: { email },
  });
}

export function checkSlug(slug: string) {
  return apiFetch<SlugAvailability>('/onboarding/slug-available', { query: { slug } });
}

export function createWorkspace(input: {
  onboardingToken: string;
  name: string;
  slug: string;
  industry?: string;
  companySize?: string;
  registeredName?: string;
  cacNumber?: string;
  country?: string;
  timezone?: string;
  currency?: string;
  extraGrants?: string[];
}) {
  return apiFetch<WorkspaceResponse>('/onboarding/workspace', { method: 'POST', body: input });
}

export function getInvite(token: string) {
  return apiFetch<InviteDetails>(`/invites/${token}`);
}

export function acceptInvite(token: string, password: string) {
  return apiFetch<WorkspaceResponse>(`/invites/${token}/accept`, {
    method: 'POST',
    body: { password },
  });
}

export function createImport(csv: string, fileName?: string) {
  return apiFetch<ImportJob>('/setup/imports', { method: 'POST', body: { csv, fileName } });
}

export function getImport(id: string) {
  return apiFetch<ImportJob>(`/setup/imports/${id}`);
}

export function fixImportRow(id: string, rowId: string, patch: Record<string, unknown>) {
  return apiFetch<ImportJob>(`/setup/imports/${id}/rows/${rowId}`, {
    method: 'PATCH',
    body: patch,
  });
}

export function confirmImport(id: string, confirmElevated: string[] = []) {
  return apiFetch<{ imported: number; invited: number }>(`/setup/imports/${id}/confirm`, {
    method: 'POST',
    body: { confirmElevated },
  });
}

export function downloadImportErrors(id: string) {
  return apiFetchText(`/setup/imports/${id}/errors.csv`);
}

export function listInvites() {
  return apiFetch<InviteRecord[]>('/setup/invites');
}

export function sendInvites(input: { userIds: string[]; message?: string; sendAt?: string }) {
  return apiFetch<{ invited: number; userIds: string[] }>('/setup/invites/send', {
    method: 'POST',
    body: input,
  });
}
