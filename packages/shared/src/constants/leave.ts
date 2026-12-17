export const LEAVE_TYPES = [
  'ANNUAL',
  'SICK',
  'CASUAL',
  'MATERNITY',
  'PATERNITY',
  'UNPAID',
  'OTHER',
] as const;

export type LeaveType = (typeof LEAVE_TYPES)[number];

export const LEAVE_STATUSES = ['PENDING', 'APPROVED', 'REJECTED', 'CANCELLED'] as const;

export type LeaveStatus = (typeof LEAVE_STATUSES)[number];

export const LEAVE_TYPE_LABELS: Record<LeaveType, string> = {
  ANNUAL: 'Annual leave',
  SICK: 'Sick leave',
  CASUAL: 'Casual leave',
  MATERNITY: 'Maternity leave',
  PATERNITY: 'Paternity leave',
  UNPAID: 'Unpaid leave',
  OTHER: 'Other',
};
