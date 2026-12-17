'use client';

import { useState } from 'react';
import { WarningIcon } from '@/components/ui/icons';
import { useAcknowledgeNotice } from '@/features/notices/hooks/use-notices';
import { cn } from '@/lib/utils';
import type { Notice } from '@/lib/api-types';

export function NoticeBanner({
  className,
  notices = [],
}: {
  className?: string;
  notices?: Notice[];
}) {
  const [index, setIndex] = useState(0);
  const [dismissed, setDismissed] = useState(false);
  const [removed, setRemoved] = useState(false);
  const acknowledge = useAcknowledgeNotice();

  const notice = notices[index] ?? notices[0];

  if (!notice || removed) return null;

  function dismiss() {
    setDismissed(true);
    if (notice?.requiresAck) acknowledge.mutate(notice.id);
  }

  return (
    <div
      className={cn(
        'grid transition-[grid-template-rows,opacity] duration-300 ease-out',
        dismissed ? 'pointer-events-none grid-rows-[0fr] opacity-0' : 'grid-rows-[1fr] opacity-100',
        className,
      )}
      aria-hidden={dismissed}
      onTransitionEnd={(event) => {
        // Unmount once collapsed so the dismissed notice leaves the tab order.
        if (dismissed && event.target === event.currentTarget) setRemoved(true);
      }}
    >
      <div className="overflow-hidden">
        <section
          className="rounded-[20px] bg-notice px-5 py-4 lg:px-7 lg:py-6"
          aria-label="Important notice from HR"
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:gap-8">
            <div className="flex min-w-0 flex-1 items-start gap-3 lg:gap-4">
              <WarningIcon className="mt-0.5 size-6 shrink-0 text-notice-ink" />

              <div key={notice.id} className="min-w-0 flex-1 animate-fade-in">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-[12px] font-bold uppercase tracking-[0.06em] text-notice-ink">
                    Important notice from HR
                    <span className="hidden lg:inline">
                      {' · '}
                      {index + 1} of {notices.length}
                    </span>
                  </p>
                  <span className="shrink-0 text-sm font-medium text-notice-ink/80 lg:hidden">
                    {index + 1} of {notices.length}
                  </span>
                </div>

                <h2 className="mt-1 text-[18px] font-bold leading-snug tracking-[-0.01em] text-ink lg:text-[20px]">
                  {notice.title}
                </h2>
                <p className="mt-1 max-w-2xl text-[16px] leading-relaxed text-ink/70">
                  {notice.body}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center justify-between gap-4 lg:justify-end lg:gap-6">
              {notices.length > 1 ? (
                <button
                  type="button"
                  onClick={() => setIndex((current) => (current + 1) % notices.length)}
                  className="group inline-flex items-center gap-1 text-[16px] font-bold text-notice-ink underline-offset-4 hover:underline"
                >
                  Next notice
                  <span
                    className="transition-transform duration-200 group-hover:translate-x-0.5"
                    aria-hidden
                  >
                    →
                  </span>
                </button>
              ) : null}
              <button
                type="button"
                onClick={dismiss}
                className="rounded-xl border border-notice-ink/30 bg-surface px-6 py-2.5 text-[16px] font-bold text-notice-ink transition-all duration-200 hover:bg-notice active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-notice-ink/20"
              >
                Got it
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
