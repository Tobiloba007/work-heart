import type { Metadata } from 'next';
import { ModulePlaceholder } from '@/components/ui/card';

export const metadata: Metadata = { title: 'Attendance' };

export default function AttendancePage() {
  return (
    <ModulePlaceholder
      title="Attendance"
      description="Clock-in and clock-out, shift schedules, timesheets and exceptions."
      featurePath="src/features/attendance"
    />
  );
}
