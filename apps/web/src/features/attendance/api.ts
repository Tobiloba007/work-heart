import { apiFetch } from '@/lib/api';
import type {
  AttendanceCalendar,
  AttendanceEvent,
  ClockResult,
  CompanyLeaveHeat,
  Streak,
  TeamCalendar,
} from '@/lib/api-types';

export function clockIn(input: { workMode?: 'office' | 'remote'; deviceTime?: string } = {}) {
  return apiFetch<ClockResult>('/attendance/clock-in', { method: 'POST', body: input });
}

export function clockOut(input: { workMode?: 'office' | 'remote'; deviceTime?: string } = {}) {
  return apiFetch<ClockResult>('/attendance/clock-out', { method: 'POST', body: input });
}

export function getStreak() {
  return apiFetch<Streak>('/attendance/streak');
}

export function getCalendar(month: string) {
  return apiFetch<AttendanceCalendar>('/attendance/calendar', { query: { month } });
}

export function getTeamCalendar(month: string) {
  return apiFetch<TeamCalendar>('/attendance/team/calendar', { query: { month } });
}

export function getCompanyLeave(month: string) {
  return apiFetch<CompanyLeaveHeat>('/attendance/company/leave-heat', { query: { month } });
}

export type { AttendanceEvent };
