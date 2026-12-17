import { apiFetch, apiFetchText } from '@/lib/api';
import type { DocumentItem, MyPayslip } from '@/lib/api-types';

export function updateMe(input: Record<string, unknown>) {
  return apiFetch<Record<string, unknown>>('/me', { method: 'PATCH', body: input });
}

export function updateEmergencyContact(input: {
  name: string;
  relationship: string;
  phone: string;
}) {
  return apiFetch<{ emergencyContact: unknown }>('/me/emergency-contact', {
    method: 'PUT',
    body: input,
  });
}

export function getMyPayslips() {
  return apiFetch<MyPayslip[]>('/me/payslips');
}

export function downloadMyPayslip(id: string) {
  return apiFetchText(`/me/payslips/${id}/download`);
}

export function getMyDocuments() {
  return apiFetch<DocumentItem[]>('/me/documents');
}

export function uploadDocument(input: {
  name: string;
  category: string;
  mimeType: string;
  sizeBytes: number;
  dataBase64?: string;
}) {
  return apiFetch<DocumentItem>('/me/documents', { method: 'POST', body: input });
}
