/**
 * Placeholder content for the Requests screen. Every value here is replaced by a
 * React Query hook once the M3 endpoints exist — nothing below is business logic.
 */

import type { PillTone } from '@/components/ui/pill';

export type RequestKind = 'leave' | 'expense' | 'equipment' | 'attendance';
export type RequestGroup = 'leave' | 'expense' | 'other';
export type RequestStatus = 'pending' | 'approved' | 'rejected' | 'cancelled';
export type StepState = 'done' | 'current' | 'pending' | 'rejected';

export type RequestStep = {
  title: string;
  meta: string;
  state: StepState;
};

export type RequestItem = {
  id: string;
  kind: RequestKind;
  group: RequestGroup;
  title: string;
  meta: string;
  status: RequestStatus;
  steps: RequestStep[];
  note?: string;
  action?: { label: string; tone: 'brand' | 'danger' };
};

export const REQUEST_NOTICE = 'Your annual leave for 16 to 20 Nov was approved';

export const LEAVE_BALANCE = { left: 12, used: 8, total: 20 };

export const STATUS_PILLS: Record<RequestStatus, { label: string; tone: PillTone }> = {
  pending: { label: 'With HR', tone: 'warm' },
  approved: { label: 'Approved', tone: 'brand' },
  rejected: { label: 'Rejected', tone: 'danger' },
  cancelled: { label: 'Cancelled', tone: 'neutral' },
};

export const REQUEST_KINDS: Record<
  RequestKind,
  { label: string; hint: string; chip: string; iconColor: string; panel: string }
> = {
  leave: {
    label: 'Leave',
    hint: 'Book time off',
    chip: 'bg-[#e4f2ee] text-[#0b5e57]',
    iconColor: 'text-[#0b5e57]',
    panel: 'bg-[#e7f4f0] hover:bg-[#dff0eb]',
  },
  expense: {
    label: 'Expense',
    hint: 'Claim money back',
    chip: 'bg-[#fdefdb] text-[#b45309]',
    iconColor: 'text-[#b45309]',
    panel: 'bg-[#fdeed9] hover:bg-[#fbe6c9]',
  },
  equipment: {
    label: 'Equipment',
    hint: 'Ask for a device',
    chip: 'bg-[#e8ecfd] text-[#3b5bdb]',
    iconColor: 'text-[#3b5bdb]',
    panel: 'bg-[#e8edfd] hover:bg-[#dde5fc]',
  },
  attendance: {
    label: 'Attendance',
    hint: 'Fix a clock-in',
    chip: 'bg-[#f0ebfd] text-[#6d28d9]',
    iconColor: 'text-[#6d28d9]',
    panel: 'bg-[#f0ebfd] hover:bg-[#e8e0fc]',
  },
};

export const REQUEST_KIND_ORDER: RequestKind[] = ['leave', 'expense', 'equipment', 'attendance'];

export const REQUESTS: RequestItem[] = [
  {
    id: 'expense-travel',
    kind: 'expense',
    group: 'expense',
    title: 'Expense claim',
    meta: '₦45,000 · Client travel',
    status: 'pending',
    steps: [
      { title: 'Line Manager approved', meta: 'Mon 9 Nov, 10:40', state: 'done' },
      { title: 'HR reviewing', meta: 'Since Mon 9 Nov, 11:05', state: 'current' },
      { title: 'Finance payout', meta: 'Next', state: 'pending' },
    ],
    action: { label: 'Cancel request', tone: 'danger' },
  },
  {
    id: 'leave-nov',
    kind: 'leave',
    group: 'leave',
    title: 'Annual leave',
    meta: '16 to 20 Nov · 5 days',
    status: 'approved',
    steps: [
      { title: 'Line Manager approved', meta: 'Fri 6 Nov, 15:15', state: 'done' },
      { title: 'HR approved', meta: 'Mon 9 Nov, 08:40', state: 'done' },
    ],
  },
  {
    id: 'equipment-stand',
    kind: 'equipment',
    group: 'other',
    title: 'Laptop stand',
    meta: 'Submitted Wed 4 Nov',
    status: 'rejected',
    steps: [
      { title: 'Line Manager approved', meta: 'Wed 4 Nov, 14:00', state: 'done' },
      { title: 'HR rejected', meta: 'Thu 5 Nov, 09:20', state: 'rejected' },
    ],
    note: 'HR: over the equipment budget for this quarter.',
    action: { label: 'Resubmit', tone: 'brand' },
  },
  {
    id: 'leave-sep',
    kind: 'leave',
    group: 'leave',
    title: 'Annual leave',
    meta: '2 to 4 Sep · 3 days',
    status: 'approved',
    steps: [
      { title: 'Line Manager approved', meta: 'Mon 24 Aug', state: 'done' },
      { title: 'HR approved', meta: 'Tue 25 Aug', state: 'done' },
    ],
  },
];

export type LeaveTypeKey = 'annual' | 'sick' | 'compassionate' | 'unpaid';

export const LEAVE_TYPES: { key: LeaveTypeKey; label: string }[] = [
  { key: 'annual', label: 'Annual leave' },
  { key: 'sick', label: 'Sick leave' },
  { key: 'compassionate', label: 'Compassionate leave' },
  { key: 'unpaid', label: 'Unpaid leave' },
];

export type ExpenseTypeKey = 'travel' | 'meals' | 'supplies' | 'software' | 'other';

export const EXPENSE_TYPES: { key: ExpenseTypeKey; label: string }[] = [
  { key: 'travel', label: 'Travel' },
  { key: 'meals', label: 'Meals' },
  { key: 'supplies', label: 'Supplies' },
  { key: 'software', label: 'Software' },
  { key: 'other', label: 'Other' },
];

/**
 * Weekdays between two ISO dates, inclusive. Public holidays and the office
 * closures on the calendar join this once the M3 endpoints land.
 */
export function countWorkingDays(from: string, to: string): number {
  const start = new Date(`${from}T00:00:00`);
  const end = new Date(`${to}T00:00:00`);

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) return 0;

  let days = 0;
  const cursor = new Date(start);

  // A hard cap keeps a mistyped year from looping for thousands of iterations.
  for (let i = 0; i < 400 && cursor <= end; i += 1) {
    const weekday = cursor.getDay();
    if (weekday !== 0 && weekday !== 6) days += 1;
    cursor.setDate(cursor.getDate() + 1);
  }

  return days;
}

export function requestCount(group: RequestGroup | 'all'): number {
  return group === 'all'
    ? REQUESTS.length
    : REQUESTS.filter((request) => request.group === group).length;
}
