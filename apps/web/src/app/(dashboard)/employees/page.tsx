'use client';

import { useSession } from '@/features/auth/components/session-provider';
import { EmployeeDirectoryView } from '@/features/employees/components/employee-directory-view';
import { HrPeopleView } from '@/features/hr/components/hr-people-view';

export default function EmployeesPage() {
  const { me, isLoading } = useSession();

  if (isLoading) {
    return (
      <div className="px-4 py-6 motion-safe:animate-pulse lg:px-8" aria-hidden>
        <div className="h-9 w-40 rounded-lg bg-[#ececea]" />
        <div className="mt-6 h-14 rounded-xl bg-[#ececea]" />
        <div className="mt-4 h-[280px] rounded-[20px] bg-[#ececea]" />
      </div>
    );
  }

  if (!me) return null;

  return me.roles.includes('hr_manager') ? <HrPeopleView /> : <EmployeeDirectoryView />;
}
