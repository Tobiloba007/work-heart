import type { ApiUser } from '@/lib/api-types';

const joinedFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

// Built per request from the signed-in person so the profile, sidebar and
// session always agree about who is looking at the screen.
export function buildProfile(
  user: ApiUser,
  extras: { departmentName?: string; leaveLeft?: number } = {},
) {
  const name = user.fullName || `${user.firstName} ${user.lastName}`.trim();

  return {
    name,
    initials: name
      .split(' ')
      .map((part) => part[0])
      .join(''),
    role: user.jobTitle ?? 'Team member',
    team: extras.departmentName ?? '',
    company: '',
    // Same address they sign in with, so the profile and the session agree.
    email: user.email,
    employeeId: user.id,
    manager: '',
    joined: user.hireDate ? joinedFormat.format(new Date(user.hireDate)) : '',
    leaveLeft: extras.leaveLeft === undefined ? '' : `${extras.leaveLeft} days`,
  };
}

export type Profile = ReturnType<typeof buildProfile>;

export const PROFILE_CHECKS: { key: string; label: string }[] = [
  { key: 'details', label: 'Basic details' },
  { key: 'email', label: 'Work email verified' },
  { key: 'photo', label: 'Profile photo added' },
  { key: 'two-step', label: 'Two-step verification on' },
  { key: 'emergency', label: 'Add an emergency contact' },
];

export const HIGHLIGHTS = [
  { icon: '🔥', label: '5-day streak' },
  { icon: '💬', label: '3 wishes sent' },
  { icon: '✅', label: '4 reports on time' },
];

export function buildWorkDetails(profile: Profile): { label: string; value: string }[] {
  return [
    { label: 'Work email', value: profile.email },
    { label: 'Employee ID', value: profile.employeeId },
    { label: 'Line manager', value: profile.manager },
    { label: 'Joined', value: profile.joined },
    { label: 'Annual leave left', value: profile.leaveLeft },
  ].filter((row) => row.value);
}

export const PAYSLIPS = [
  { id: 'oct-2026', month: 'October 2026', paid: 'Paid 28 Oct' },
  { id: 'sep-2026', month: 'September 2026', paid: 'Paid 28 Sep' },
  { id: 'aug-2026', month: 'August 2026', paid: 'Paid 28 Aug' },
];

export const DOCUMENTS = [
  { id: 'contract', name: 'Employment contract', meta: 'PDF · signed 12 Mar 2023' },
  { id: 'offer', name: 'Offer letter', meta: 'PDF · 2 Mar 2023' },
  { id: 'handbook', name: 'Staff handbook 2026', meta: 'PDF · updated 1 Jan' },
  { id: 'tax', name: 'Tax details form', meta: 'PDF · 14 Mar 2023' },
];

export const NOTIFICATIONS: {
  id: string;
  label: string;
  description: string;
  on: boolean;
  locked?: boolean;
}[] = [
  {
    id: 'requests',
    label: 'Request updates',
    description: 'When a request is approved, rejected or needs more detail.',
    on: true,
    locked: true,
  },
  {
    id: 'tasks',
    label: 'Task reminders',
    description: 'A nudge before a task or report is due.',
    on: true,
  },
  {
    id: 'celebrations',
    label: 'Birthdays and wishes',
    description: 'Team birthdays and wishes sent to you.',
    on: true,
  },
  {
    id: 'payroll',
    label: 'Payslip ready',
    description: 'When a new payslip lands in your documents.',
    on: false,
  },
];
