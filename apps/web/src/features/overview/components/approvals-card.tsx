'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Avatar } from '@/components/ui/avatar';
import { useApproveRequest, useRejectRequest } from '@/features/requests/hooks/use-requests';
import { cn } from '@/lib/utils';
import type { ApprovalItem } from '@/lib/api-types';
import { Panel, PanelHeader, Pill } from './panel';

const rejectButton =
  'inline-flex h-[52px] items-center justify-center rounded-xl border border-danger-line bg-surface px-5 text-[16px] font-semibold text-danger-ink transition-all duration-200 ease-out hover:bg-danger active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-danger-line/50 disabled:cursor-not-allowed disabled:opacity-60';

const approveButton =
  'inline-flex h-[52px] items-center justify-center rounded-xl bg-brand px-5 text-[16px] font-semibold text-white transition-all duration-200 ease-out hover:bg-brand-hover active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/20 disabled:cursor-not-allowed disabled:opacity-60';

const desktopButton = 'h-11 rounded-xl px-5 text-[15px]';

const submittedFormat = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

const TYPE_LABEL: Record<string, string> = {
  LEAVE: 'Leave',
  EXPENSE: 'Expense claim',
  EQUIPMENT: 'Equipment',
  ATTENDANCE: 'Attendance correction',
  SALARY_ADJUSTMENT: 'Salary adjustment',
};

function personName(item: ApprovalItem) {
  return item.requester
    ? `${item.requester.firstName} ${item.requester.lastName}`.trim()
    : 'A colleague';
}

/** Line manager only: the queue that needs their decision on the Home screen. */
export function ApprovalsCard({
  className,
  items = [],
}: {
  className?: string;
  items?: ApprovalItem[];
}) {
  const [expanded, setExpanded] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const approve = useApproveRequest();
  const reject = useRejectRequest();
  const pending = approve.isPending || reject.isPending;

  function decide(item: ApprovalItem, action: 'approved' | 'rejected') {
    const name = personName(item).split(' ')[0];
    const type = (TYPE_LABEL[item.type] ?? item.type).toLowerCase();

    if (action === 'approved') {
      approve.mutate(
        { id: item.requestId },
        {
          onSuccess: () => setFeedback(`Approved ${name}'s ${type}.`),
          onError: () => setFeedback(`Could not approve ${name}'s ${type}. Try again.`),
        },
      );
      return;
    }

    reject.mutate(
      { id: item.requestId, comment: 'Rejected from the home screen.' },
      {
        onSuccess: () => setFeedback(`Rejected ${name}'s ${type}.`),
        onError: () => setFeedback(`Could not reject ${name}'s ${type}. Try again.`),
      },
    );
  }

  return (
    <Panel
      className={cn(
        // mx-0 cancels Panel's edge-to-edge mobile margin so the card keeps its
        // side gutters and rounded corners.
        'mx-0 overflow-hidden rounded-[20px] border border-edge bg-surface shadow-[0_1px_2px_rgba(16,24,40,0.04),0_2px_6px_rgba(16,24,40,0.05)]',
        className,
      )}
    >
      <div className="px-5 pt-5 lg:px-8 lg:pt-6">
        <div className="border-b border-hairline pb-4">
          <PanelHeader
            title="Needs your approval"
            divider={false}
            action={
              <div className="flex items-center gap-3">
                <Pill
                  key={items.length}
                  className={cn(
                    'animate-pop',
                    items.length > 0 ? 'bg-[#fee4e2] text-[#b42318]' : 'bg-brand-tint text-brand-dark',
                  )}
                >
                  {items.length > 0 ? `${items.length} waiting` : 'All clear'}
                </Pill>
                <button
                  type="button"
                  onClick={() => setExpanded((value) => !value)}
                  className="hidden text-[15px] font-semibold text-brand transition hover:text-brand-hover focus-visible:outline-none focus-visible:underline lg:inline"
                >
                  {expanded ? 'Show less' : 'View all'}
                </button>
              </div>
            }
          />
        </div>
      </div>

      {items.length === 0 ? (
        <p className="px-5 py-8 text-center text-[16px] text-muted lg:px-8">
          Nothing waiting on you. Your team is up to date.
        </p>
      ) : (
        <ul className="px-5 lg:px-8">
          {items.map((item, index) => {
            // The card shows two rows on mobile and three on desktop; the rest
            // live behind View all.
            const visibility = expanded
              ? ''
              : index < 2
                ? ''
                : index === 2
                  ? 'hidden lg:block'
                  : 'hidden';

            const name = personName(item);
            const type = TYPE_LABEL[item.type] ?? item.type;
            const detail = item.summary ?? item.title;

            return (
              <li
                key={item.stepId}
                className={cn('animate-fade-in border-b border-hairline py-4 lg:py-5', visibility)}
              >
                <div className="flex items-start gap-3.5 lg:gap-4">
                  <Avatar name={name} size="lg" />

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline gap-x-2">
                      <span className="text-[17px] font-semibold leading-snug text-ink">{name}</span>
                      <span className="hidden text-[15px] text-muted lg:inline">· {type}</span>
                    </div>

                    {/* Mobile folds the type and detail into one muted line. */}
                    <p className="mt-0.5 text-[15px] leading-snug text-muted lg:hidden">
                      {type} · {detail}
                    </p>
                    <p className="mt-0.5 hidden text-[15px] leading-snug text-ink/80 lg:block">
                      {detail}
                    </p>
                    {item.submittedAt ? (
                      <p className="mt-1 hidden text-[13.5px] text-muted lg:block">
                        Submitted {submittedFormat.format(new Date(item.submittedAt))}
                      </p>
                    ) : null}
                  </div>

                  <div className="hidden shrink-0 items-center gap-2.5 lg:flex">
                    <Link
                      href={`/requests/${item.requestId}`}
                      className="rounded-lg px-2 py-1 text-[15px] font-semibold text-brand transition hover:text-brand-hover focus-visible:outline-none focus-visible:underline"
                    >
                      Review
                    </Link>
                    <button
                      type="button"
                      onClick={() => decide(item, 'rejected')}
                      disabled={pending}
                      className={cn(rejectButton, desktopButton)}
                    >
                      Reject
                    </button>
                    <button
                      type="button"
                      onClick={() => decide(item, 'approved')}
                      disabled={pending}
                      className={cn(approveButton, desktopButton)}
                    >
                      Approve
                    </button>
                  </div>
                </div>

                {/* Mobile: buttons sit full width under the request. */}
                <div className="mt-3 grid grid-cols-2 gap-3 lg:hidden">
                  <button
                    type="button"
                    onClick={() => decide(item, 'rejected')}
                    disabled={pending}
                    className={rejectButton}
                  >
                    Reject
                  </button>
                  <button
                    type="button"
                    onClick={() => decide(item, 'approved')}
                    disabled={pending}
                    className={approveButton}
                  >
                    Approve
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {items.length > 2 && !expanded ? (
        <button
          type="button"
          onClick={() => setExpanded(true)}
          className="flex w-full items-center justify-center py-4 text-[16px] font-semibold text-brand transition hover:bg-page focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-brand/15 lg:hidden"
        >
          View all {items.length}
        </button>
      ) : null}

      <p role="status" aria-live="polite" className="sr-only">
        {feedback}
      </p>
    </Panel>
  );
}
