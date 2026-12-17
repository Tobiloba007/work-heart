'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  clockIn,
  clockOut,
  getCalendar,
  getCompanyLeave,
  getStreak,
  getTeamCalendar,
} from '../api';

export const attendanceKeys = {
  all: ['attendance'] as const,
  streak: ['attendance', 'streak'] as const,
  calendar: (month: string) => ['attendance', 'calendar', month] as const,
  teamCalendar: (month: string) => ['attendance', 'team-calendar', month] as const,
  companyLeave: (month: string) => ['attendance', 'company-leave', month] as const,
};

export function useStreak() {
  return useQuery({ queryKey: attendanceKeys.streak, queryFn: getStreak });
}

export function useAttendanceCalendar(month: string) {
  return useQuery({
    queryKey: attendanceKeys.calendar(month),
    queryFn: () => getCalendar(month),
    enabled: Boolean(month),
  });
}

export function useTeamCalendar(month: string) {
  return useQuery({
    queryKey: attendanceKeys.teamCalendar(month),
    queryFn: () => getTeamCalendar(month),
    enabled: Boolean(month),
  });
}

export function useCompanyLeave(month: string) {
  return useQuery({
    queryKey: attendanceKeys.companyLeave(month),
    queryFn: () => getCompanyLeave(month),
    enabled: Boolean(month),
  });
}

export function useClockIn() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: clockIn,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: attendanceKeys.all });
      void queryClient.invalidateQueries({ queryKey: ['home'] });
    },
  });
}

export function useClockOut() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: clockOut,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: attendanceKeys.all });
      void queryClient.invalidateQueries({ queryKey: ['home'] });
    },
  });
}
