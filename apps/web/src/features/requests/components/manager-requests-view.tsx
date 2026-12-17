'use client';

import Link from 'next/link';
import { useEffect, useState, type ComponentType } from 'react';
import { Avatar } from '@/components/ui/avatar';
import { CalendarIcon, CheckIcon, ClockIcon, BoxIcon, RequestsIcon } from '@/components/ui/icons';
import { PageContainer } from '@/components/ui/page-container';
import { Panel } from '@/features/overview/components/panel';
import { cn } from '@/lib/utils';
import { MyRequests } from './my-requests';
import { useApprovals, useApproveRequest, useRejectRequest } from '../hooks/use-requests';
import { toPendingRequest } from '../map';
import {
  KIND_ICON,
  //
  WHO_IS_OFF,
  type PendingRequest,
  type RequestKind,
} from '../manager-data';

const CARD =
  'mx-0 rounded-[20px] border border-edge bg-surface shadow-[0_1px_2px_rgba(16,24,40,0.04),0_2px_6px_rgba(16,24,40,0.05)]';

const KIND_GLYPH: Record<RequestKind, ComponentType<{ className?: string }>> = {
  leave: CalendarIcon,
  expense: RequestsIcon,
  equipment: BoxIcon,
  clock: ClockIcon,
};

const BUTTON =
  'inline-flex h-12 w-full items-center justify-center rounded-xl px-2 text-[14px] font-semibold transition-all duration-200 ease-out active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/20 sm:px-4 sm:text-[15px] lg:h-11 lg:w-auto';

function RequestCard({
  request,
  onDecide,
}: {
  request: PendingRequest;
  onDecide: (decision: 'approved' | 'rejected') => void;
}) {
  const Glyph = KIND_GLYPH[request.kind];

  const actions = (
    <div className="mt-3.5 grid grid-cols-3 gap-2.5 lg:mt-0 lg:flex lg:shrink-0 lg:gap-2.5">
      <Link
        href={`/requests/${request.id}`}
        className={cn(
          BUTTON,
          'border border-edge bg-surface text-ink hover:bg-page',
          'lg:h-11 lg:w-[92px] lg:border-transparent lg:px-0 lg:text-brand lg:hover:bg-brand-tint',
        )}
      >
        Review
      </Link>
      <button
        type="button"
        onClick={() => onDecide('rejected')}
        className={cn(
          BUTTON,
          'border border-[#f3c1bd] bg-surface text-[#b42318] hover:bg-[#fdf3f2]',
          'lg:w-[92px] lg:px-0',
        )}
      >
        Reject
      </button>
      <button
        type="button"
        onClick={() => onDecide('approved')}
        className={cn(BUTTON, 'bg-brand text-white hover:bg-brand-hover lg:w-[120px] lg:px-0')}
      >
        Approve
      </button>
    </div>
  );

  return (
    <article className={cn(CARD, 'px-4 py-4 lg:px-5 lg:py-5')}>
      {/* Mobile: stacked card */}
      <div className="lg:hidden">
        <div className="flex items-start gap-3">
          <Avatar name={request.name} size="lg" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[17px] font-semibold text-ink">{request.name}</p>
            <p className="mt-0.5 text-[14px] text-muted">{request.submitted}</p>
          </div>
          <span
            className={cn('grid size-11 shrink-0 place-items-center rounded-[12px]', KIND_ICON[request.kind])}
            aria-hidden
          >
            <Glyph className="size-5" />
          </span>
        </div>

        <div className="mt-3.5">
          <p className="text-[17px] font-semibold text-ink">{request.title}</p>
          <p className="mt-0.5 text-[15.5px] text-ink/80">{request.detail}</p>
          {request.note ? (
            <p className="mt-2.5 w-fit max-w-full rounded-[10px] bg-[#fdf1e0] px-3 py-2 text-[14px] leading-snug text-[#8a5a12]">
              {request.note}
            </p>
          ) : null}
        </div>

        {actions}
      </div>

      {/* Desktop: one row — person, what they asked for, decisions */}
      <div className="hidden lg:grid lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:items-start lg:gap-5">
        <Avatar name={request.name} size="lg" />

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <p className="text-[17px] font-semibold text-ink">{request.name}</p>
            <span className="inline-flex items-center gap-2 text-[14px] text-muted">
              <span
                className={cn('grid size-7 shrink-0 place-items-center rounded-[8px]', KIND_ICON[request.kind])}
                aria-hidden
              >
                <Glyph className="size-4" />
              </span>
              {request.title}
            </span>
          </div>
          <p className="mt-2.5 text-[15.5px] leading-snug text-ink/85">{request.detail}</p>
          <p className="mt-0.5 text-[14px] text-muted">{request.submitted}</p>
          {request.note ? (
            <p className="mt-2.5 w-fit max-w-full rounded-[10px] bg-[#fdf1e0] px-3 py-1.5 text-[14px] leading-snug text-[#8a5a12]">
              {request.note}
            </p>
          ) : null}
        </div>

        {actions}
      </div>
    </article>
  );
}

function WhoIsOffCard() {
  return (
    <Panel className={cn(CARD, 'px-5 py-5 lg:px-6 lg:py-6')}>
      <h2 className="text-[18px] font-bold text-ink">Who&apos;s off soon</h2>
      <ul className="mt-2 divide-y divide-hairline">
        {WHO_IS_OFF.map((person) => (
          <li key={person.name} className="flex items-center gap-3 py-3.5">
            <Avatar name={person.name} size="md" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[15.5px] font-semibold text-ink">{person.name}</p>
              <p className="text-[13.5px] leading-snug text-muted">{person.detail}</p>
            </div>
            <span
              className={cn(
                'inline-flex h-7 shrink-0 items-center rounded-full px-3 text-[13px] font-semibold',
                person.waiting
                  ? 'bg-[#fdf1e0] text-[#a15c00]'
                  : 'bg-[#e7f4ee] text-[#0f7b5f]',
              )}
            >
              {person.waiting ? 'Waiting for you' : 'Approved'}
            </span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

export function ManagerRequestsView() {
  const [tab, setTab] = useState<'approve' | 'mine'>('approve');
  const approvals = useApprovals({ status: 'PENDING', limit: 50 });
  const approve = useApproveRequest();
  const reject = useRejectRequest();
  const items = (approvals.data?.items ?? []).map(toPendingRequest);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  function decide(request: PendingRequest, decision: 'approved' | 'rejected') {
    const message = `${request.name.split(' ')[0]}'s ${request.title.toLowerCase()} ${decision}.`;
const onSuccess = () => setToast(message);
const onError = () => setToast('Could not save that decision. Try again.');

if (decision === 'approved') {
approve.mutate({ id: request.id }, { onSuccess, onError });
} else {
reject.mutate(
{ id: request.id, comment: 'Rejected from the requests queue.' },
{ onSuccess, onError },
);
}
void 0;
    setToast(
      message,
    );
  }

  return (
    <PageContainer>
      <header className="flex items-baseline gap-3">
        <h1 className="text-[30px] font-bold leading-tight tracking-[-0.02em] text-ink sm:text-[32px] lg:text-[35px]">
          Requests
        </h1>
      </header>

      <div
        role="tablist"
        aria-label="Requests"
        className="mt-6 flex rounded-[14px] bg-[#f0f0ed] p-1 lg:mt-7 lg:max-w-[420px]"
      >
        {(
          [
            { value: 'approve', label: 'To approve' },
            { value: 'mine', label: 'My requests' },
          ] as const
        ).map((option) => {
          const active = tab === option.value;
          return (
            <button
              key={option.value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(option.value)}
              className={cn(
                'flex flex-1 items-center justify-center gap-2 rounded-xl py-3 text-[16px] font-semibold transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15',
                active ? 'bg-surface text-ink shadow-[0_1px_2px_rgba(16,24,40,0.08)]' : 'text-muted hover:text-ink',
              )}
            >
              {option.label}
              {option.value === 'approve' && items.length > 0 ? (
                <span className="inline-flex h-[22px] min-w-[22px] items-center justify-center rounded-full bg-[#b42318] px-1.5 text-[12.5px] font-bold text-white">
                  {items.length}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      {tab === 'mine' ? (
        <MyRequests />
      ) : (
        <>
          <p className="mt-5 max-w-[70ch] text-[14.5px] leading-relaxed text-muted lg:text-[15px]">
            Showing requests from your 8 direct reports. You can&apos;t approve your own requests.
          </p>

          <div className="mt-3 lg:grid lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start lg:gap-6">
            <div>
              {items.length === 0 ? (
                <Panel className={cn(CARD, 'px-5 py-10 text-center lg:px-8')}>
                  <span className="mx-auto grid size-12 animate-pop place-items-center rounded-full bg-[#e7f4ee] text-[#0f7b5f]">
                    <CheckIcon className="size-6" />
                  </span>
                  <p className="mt-3 text-[16px] font-semibold text-ink">You&apos;re all caught up</p>
                  <p className="mx-auto mt-1 max-w-[44ch] text-[14.5px] leading-relaxed text-muted">
                    New requests from your team will land here for you to review.
                  </p>
                </Panel>
              ) : (
                <ul className="space-y-3 lg:space-y-4">
                  {items.map((request) => (
                    <li key={request.id}>
                      <RequestCard
                        request={request}
                        onDecide={(decision) => decide(request, decision)}
                      />
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <aside className="mt-6 hidden lg:mt-0 lg:block">
              <WhoIsOffCard />
            </aside>
          </div>
        </>
      )}

      {toast ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-24 left-1/2 z-50 w-max max-w-[calc(100vw-2.5rem)] -translate-x-1/2 animate-fade-up rounded-xl bg-ink px-4 py-2.5 text-center text-[14px] font-medium text-white shadow-lg lg:bottom-8"
        >
          {toast}
        </div>
      ) : null}
    </PageContainer>
  );
}
