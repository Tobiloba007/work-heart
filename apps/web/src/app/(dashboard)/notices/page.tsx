'use client';

import { useSession } from '@/features/auth/components/session-provider';
import { NoticesView } from '@/features/hr/components/notices-view';
import { useAcknowledgeNotice, useActiveNotices } from '@/features/notices/hooks/use-notices';
import { Panel } from '@/features/overview/components/panel';
import { PageContainer } from '@/components/ui/page-container';
import { cn } from '@/lib/utils';

const CARD =
  'mx-0 rounded-[20px] border border-edge bg-surface shadow-[0_1px_2px_rgba(16,24,40,0.04),0_2px_6px_rgba(16,24,40,0.05)]';

const postedFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

export default function NoticesPage() {
  const { me, isLoading } = useSession();

  if (isLoading) {
    return (
      <div className="px-4 py-6 motion-safe:animate-pulse lg:px-8" aria-hidden>
        <div className="h-9 w-40 rounded-lg bg-[#ececea]" />
        <div className="mt-6 h-[280px] rounded-[20px] bg-[#ececea]" />
      </div>
    );
  }

  if (!me) return null;

  return me.roles.includes('hr_manager') ? <NoticesView /> : <EmployeeNoticesView />;
}

function EmployeeNoticesView() {
  const query = useActiveNotices();
  const acknowledge = useAcknowledgeNotice();
  const notices = query.data ?? [];

  return (
    <PageContainer>
      <header className="flex items-start justify-between gap-4">
        <h1 className="text-[26px] font-bold leading-tight tracking-[-0.02em] text-ink sm:text-[31px] lg:text-[35px]">
          Notices
        </h1>
      </header>

      <Panel className={cn(CARD, 'mt-5 animate-fade-up px-4 py-4 lg:px-6 lg:py-6')}>
        {query.isLoading ? (
          <div className="space-y-4 motion-safe:animate-pulse" aria-hidden>
            <div className="h-5 w-3/4 rounded bg-[#ececea]" />
            <div className="h-4 w-full rounded bg-[#ececea]" />
            <div className="h-4 w-2/3 rounded bg-[#ececea]" />
          </div>
        ) : notices.length === 0 ? (
          <p className="py-8 text-center text-[15px] text-muted">No notices right now.</p>
        ) : (
          <ul className="divide-y divide-hairline">
            {notices.map((notice) => (
              <li key={notice.id} className="py-4 first:pt-0 last:pb-0">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-[15.5px] font-semibold leading-snug text-ink">
                    {notice.title}
                  </h2>
                  {notice.requiresAck && !notice.acknowledged ? (
                    <span className="inline-flex h-6 shrink-0 items-center rounded-full bg-[#fdf1e0] px-2.5 text-[12px] font-semibold text-[#a15c00]">
                      Needs ack
                    </span>
                  ) : null}
                </div>
                <p className="mt-1.5 text-[14px] leading-relaxed text-muted">{notice.body}</p>
                <div className="mt-2 flex items-center justify-between gap-3">
                  <p className="text-[12.5px] text-muted">
                    {notice.postedAt ? postedFormat.format(new Date(notice.postedAt)) : ''}
                  </p>
                  {notice.requiresAck && !notice.acknowledged ? (
                    <button
                      type="button"
                      onClick={() => acknowledge.mutate(notice.id)}
                      disabled={acknowledge.isPending}
                      className="rounded-full border border-brand/30 px-4 py-1.5 text-[13px] font-semibold text-brand transition hover:bg-brand-tint focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/20 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {acknowledge.isPending ? 'Saving…' : 'Got it'}
                    </button>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </PageContainer>
  );
}
