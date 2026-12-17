import { apiFetch } from '@/lib/api';
import type {
  LoginResponse,
  MeResponse,
  MfaEnrollFinishResponse,
  MfaEnrollStartResponse,
} from '@/lib/api-types';

export function login(input: { email: string; password: string; remember?: boolean }) {
  return apiFetch<LoginResponse>('/auth/login', { method: 'POST', body: input });
}

export function verifyMfa(input: { mfaToken: string; code: string; remember?: boolean }) {
  return apiFetch<LoginResponse>('/auth/mfa/verify', { method: 'POST', body: input });
}

export function startMfaEnroll() {
  return apiFetch<MfaEnrollStartResponse>('/auth/mfa/enroll', { method: 'POST', body: {} });
}

export function finishMfaEnroll(code: string) {
  return apiFetch<MfaEnrollFinishResponse>('/auth/mfa/enroll', {
    method: 'POST',
    body: { code },
  });
}

export function logout() {
  return apiFetch<{ signedOut: boolean }>('/auth/logout', { method: 'POST' });
}

export function refreshSession() {
  return apiFetch<LoginResponse>('/auth/refresh', { method: 'POST' });
}

export function forgotPassword(email: string) {
  return apiFetch<{ sent: boolean }>('/auth/forgot', { method: 'POST', body: { email } });
}

export function verifyResetCode(input: { email: string; code: string }) {
  return apiFetch<{ resetToken: string }>('/auth/forgot/verify', { method: 'POST', body: input });
}

export function resetPassword(input: { resetToken: string; password: string }) {
  return apiFetch<{ reset: boolean }>('/auth/forgot/reset', { method: 'POST', body: input });
}

export function getMe() {
  return apiFetch<MeResponse>('/me');
}
