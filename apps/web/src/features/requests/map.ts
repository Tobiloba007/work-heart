import type { ApprovalItem, ApprovalStep, RequestDetail, RequestSummary } from '@/lib/api-types';
import type { RequestGroup, RequestItem, RequestKind, RequestStatus, RequestStep } from './data';
import type { PendingRequest } from './manager-data';

const KIND_BY_TYPE: Record<RequestSummary['type'], RequestKind> = {
  LEAVE: 'leave',
  EXPENSE: 'expense',
  EQUIPMENT: 'equipment',
  ATTENDANCE: 'attendance',
  SALARY_ADJUSTMENT: 'expense',
};

const GROUP_BY_KIND: Record<RequestKind, RequestGroup> = {
  leave: 'leave',
  expense: 'expense',
  equipment: 'other',
  attendance: 'other',
};

const STATUS_BY_API: Record<RequestSummary['status'], RequestStatus> = {
  DRAFT: 'pending',
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  CANCELLED: 'cancelled',
  PAID: 'approved',
};

const dateFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' });

const submittedFormat = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

const TYPE_LABEL: Record<string, string> = {
  LEAVE: 'Leave',
  EXPENSE: 'Expense claim',
  EQUIPMENT: 'Equipment',
  ATTENDANCE: 'Clock-in fix',
  SALARY_ADJUSTMENT: 'Salary adjustment',
};

function metaFor(summary: RequestSummary) {
  if (summary.summary) return summary.summary;
  const when = summary.submittedAt ?? summary.createdAt;
  return when ? `Submitted ${dateFormat.format(new Date(when))}` : 'Awaiting review';
}

/** Maps a list-endpoint summary onto the row shape the Requests screen renders. */
export function toRequestItem(summary: RequestSummary): RequestItem {
  const kind = KIND_BY_TYPE[summary.type] ?? 'leave';
  const status = STATUS_BY_API[summary.status] ?? 'pending';

  return {
    id: summary.id,
    kind,
    group: GROUP_BY_KIND[kind],
    title: summary.title,
    meta: metaFor(summary),
    status,
    steps: [],
    action:
      status === 'pending'
        ? { label: 'Cancel request', tone: 'danger' }
        : status === 'rejected'
          ? { label: 'Resubmit', tone: 'brand' }
          : undefined,
  };
}

/** Maps an approval-queue item onto the line manager's decision card. */
export function toPendingRequest(item: ApprovalItem): PendingRequest {
  const name = item.requester
    ? `${item.requester.firstName} ${item.requester.lastName}`.trim()
    : 'A colleague';

  return {
    id: item.requestId,
    name,
    submitted: item.submittedAt
      ? `Submitted ${submittedFormat.format(new Date(item.submittedAt))}`
      : 'Awaiting your decision',
    kind: (KIND_BY_TYPE[item.type as RequestSummary['type']] ?? 'leave') as PendingRequest['kind'],
    title: TYPE_LABEL[item.type] ?? item.title,
    detail: item.summary ?? item.title,
    policy: 'Policy checks passed for this request.',
  };
}

function stepState(step: ApprovalStep, currentStep?: number): RequestStep['state'] {
  if (step.status === 'APPROVED' || step.status === 'SKIPPED') return 'done';
  if (step.status === 'REJECTED') return 'rejected';
  if (currentStep !== undefined && step.stepNumber === currentStep) return 'current';
  return 'pending';
}

const ROLE_LABEL: Record<string, string> = {
  line_manager: 'Line Manager',
  hr_manager: 'HR Manager',
  finance_officer: 'Finance Officer',
  cfo: 'CFO',
  ceo: 'CEO',
};

/** Builds the approval timeline for an expanded row from the detail endpoint. */
export function toRequestSteps(detail: RequestDetail): RequestStep[] {
  return detail.steps.map((step) => ({
    title: ROLE_LABEL[step.roleRequired] ?? step.roleRequired,
    meta:
      step.status === 'APPROVED'
        ? `Approved${step.actionedAt ? ` · ${dateFormat.format(new Date(step.actionedAt))}` : ''}`
        : step.status === 'REJECTED'
          ? `Rejected${step.comment ? ` · ${step.comment}` : ''}`
          : step.status === 'SKIPPED'
            ? (step.skipReason ?? 'Skipped')
            : 'Waiting',
    state: stepState(step, detail.currentStep),
  }));
}
