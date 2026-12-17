'use client';

import { useSession } from '@/features/auth/components/session-provider';
import { RequestsView } from '@/features/requests/components/requests-view';
import { ManagerRequestsView } from '@/features/requests/components/manager-requests-view';
import { HrRequestsView } from '@/features/requests/components/hr-requests-view';

export default function RequestsPage() {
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

  if (me.roles.includes('line_manager')) return <ManagerRequestsView />;
  if (me.roles.includes('hr_manager')) return <HrRequestsView />;
  return <RequestsView />;
}
