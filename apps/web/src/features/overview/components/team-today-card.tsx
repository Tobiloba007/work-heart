import Link from 'next/link';
import { Avatar } from '@/components/ui/avatar';
import { Panel } from '@/features/overview/components/panel';
import { cn } from '@/lib/utils';
import type { DailyStatus, TeamMember } from '@/lib/api-types';

const CARD =
  'mx-0 rounded-[20px] border border-edge bg-surface px-5 pb-4 pt-5 shadow-[0_1px_2px_rgba(16,24,40,0.04),0_2px_6px_rgba(16,24,40,0.05)] lg:px-6 lg:pb-5 lg:pt-6';

const STATUS_DOT: Record<DailyStatus, string> = {
  IN_OFFICE: 'bg-[#12b76a]',
  REMOTE: 'bg-[#2e90fa]',
  ON_LEAVE: 'bg-[#f79009]',
  OUT_OF_OFFICE: 'bg-[#98a2b3]',
  OFFICE_CLOSED: 'bg-[#98a2b3]',
};

const STATUS_LABEL: Record<DailyStatus, string> = {
  IN_OFFICE: 'In the office',
  REMOTE: 'Remote',
  ON_LEAVE: 'On leave',
  OUT_OF_OFFICE: 'Out of office',
  OFFICE_CLOSED: 'Office closed',
};

export function TeamTodayCard({
  className,
  members = [],
  onLeave = 0,
}: {
  className?: string;
  members?: TeamMember[];
  onLeave?: number;
}) {
  const office = members.filter((member) => member.status === 'IN_OFFICE').length;
  const remote = members.filter((member) => member.status === 'REMOTE').length;
  const leave = onLeave || members.filter((member) => member.status === 'ON_LEAVE').length;

  return (
    <Panel className={cn(CARD, className)}>
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-[19px] font-bold tracking-[-0.01em] text-ink lg:text-[20px]">
          Team today
        </h2>
        <Link
          href="/team"
          className="rounded-md text-[15px] font-semibold text-brand transition-colors duration-200 hover:text-brand-hover focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15"
        >
          Open team
        </Link>
      </div>

      {members.length === 0 ? (
        <p className="mt-4 text-[15px] text-muted">No one reports to you yet.</p>
      ) : (
        <ul className="mt-4 flex flex-wrap gap-x-3 gap-y-7 lg:gap-x-3.5 lg:gap-y-6">
          {members.map((member) => (
            <li key={member.id} className="relative">
              <Avatar name={member.fullName} size="lg" />
              <span
                aria-hidden
                className={cn(
                  'absolute bottom-0 right-0 size-[9px] rounded-full ring-2 ring-surface',
                  STATUS_DOT[member.status],
                )}
              />
              <span className="sr-only">
                {member.fullName} — {STATUS_LABEL[member.status]}
              </span>
            </li>
          ))}
        </ul>
      )}

      <p className="mt-4 text-[14.5px] text-muted lg:text-[15px]">
        {office} in the office · {remote} remote · {leave} on leave
      </p>
    </Panel>
  );
}
