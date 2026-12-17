'use client';

import Link from 'next/link';
import { useEffect, useState, type ComponentType } from 'react';
import { Avatar } from '@/components/ui/avatar';
import {
  BellIcon,
  BoxIcon,
  CalendarIcon,
  CheckIcon,
  ClockIcon,
  RequestsIcon,
  SearchIcon,
} from '@/components/ui/icons';
import { PageContainer } from '@/components/ui/page-container';
import { Panel } from '@/features/overview/components/panel';
import { HR_APPROVALS, type ApprovalKind, type HrApproval } from '@/features/hr/data';
import { CompanyLeaveCalendar, LeaveByDepartment } from '@/features/requests/components/company-leave';
import { cn } from '@/lib/utils';

const CARD =
  'rounded-[20px] border border-edge bg-surface shadow-[0_1px_2px_rgba(16,24,40,0.04),0_2px_6px_rgba(16,24,40,0.05)]';

const KIND_GLYPH: Record<ApprovalKind, ComponentType<{ className?: string }>> = {
  leave: CalendarIcon,
  expense: RequestsIcon,
  equipment: BoxIcon,
  clock: ClockIcon,
};

const GLYPH_TINT: Record<ApprovalKind, string> = {
  leave: 'bg-[#e7f4ee] text-[#0f7b5f]',
  expense: 'bg-[#fdf1e0] text-[#a15c00]',
  equipment: 'bg-[#e9eff7] text-[#1f5f96]',
  clock: 'bg-[#efe9fb] text-[#6b45a8]',
};

const AVATAR_TINT: Record<ApprovalKind, string> = {
  leave: 'bg-[#e7f4ee] text-[#0f7b5f]',
  expense: 'bg-[#e9e7fb] text-[#5b4bb7]',
  equipment: 'bg-[#fdf0df] text-[#9a6412]',
  clock: 'bg-[#f9e1e7] text-[#a83250]',
};

const ACTION_BUTTON =
  'inline-flex h-11 items-center justify-center rounded-xl px-4 text-[14px] font-semibold transition-all duration-200 ease-out active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/20 motion-reduce:transition-none motion-reduce:active:scale-100 lg:h-10';

function ApprovalCard({
  approval,
  onDecide,
}: {
  approval: HrApproval;
  onDecide: (decision: 'approved' | 'rejected') => void;
}) {
  const Glyph = KIND_GLYPH[approval.kind];

  return (
    <article className={cn(CARD, 'px-4 py-3.5 lg:px-5 lg:py-4')}>
      <div className="flex items-start gap-3">
        <Avatar
          name={approval.name}
          size="md"
          className={cn(AVATAR_TINT[approval.kind], 'size-10 shrink-0 lg:size-9')}
        />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[14.5px] font-bold text-ink lg:text-[15px]">
            <span className="lg:hidden">{approval.name}</span>
            <span className="hidden lg:inline">
              {approval.name} <span className="font-medium text-muted">· {approval.title}</span>
            </span>
          </p>
          <p className="mt-0.5 truncate text-[12.5px] leading-snug text-muted lg:hidden">
            {approval.meta}
          </p>
          <p className="mt-1.5 hidden text-[13px] leading-snug text-muted lg:block">
            {approval.detail}
          </p>
          <p className="mt-0.5 hidden text-[12.5px] leading-snug text-muted lg:block">
            {approval.meta}
          </p>
          <p className="mt-1.5 text-[13.5px] leading-snug text-ink lg:hidden">
            <span className="font-semibold">{approval.title}</span> · {approval.detail}
          </p>
          <span
            className={cn(
              'mt-2 inline-flex w-fit max-w-full rounded-full px-2.5 py-1 text-[11.5px] font-semibold leading-tight',
              approval.policyTone === 'green'
                ? 'bg-[#e7f4ee] text-[#0f7b5f]'
                : 'bg-[#fdf1e0] text-[#a15c00]',
            )}
          >
            {approval.policy}
          </span>
        </div>

        <span
          aria-hidden
          className={cn(
            'grid size-10 shrink-0 place-items-center rounded-[12px] lg:hidden',
            GLYPH_TINT[approval.kind],
          )}
        >
          <Glyph className="size-5" />
        </span>

        <div className="hidden shrink-0 items-center gap-2 lg:flex">
          <button
            type="button"
            onClick={() => onDecide('rejected')}
            className={cn(
              ACTION_BUTTON,
              'w-[92px] border border-[#f3c1bd] bg-surface text-[#b42318] hover:bg-[#fdf3f2]',
            )}
          >
            Reject
          </button>
          <button
            type="button"
            onClick={() => onDecide('approved')}
            className={cn(ACTION_BUTTON, 'w-[104px] bg-brand text-white hover:bg-brand-hover')}
          >
            Approve
          </button>
        </div>
      </div>

      <div className="mt-3.5 grid grid-cols-2 gap-2.5 lg:hidden">
        <button
          type="button"
          onClick={() => onDecide('rejected')}
          className={cn(
            ACTION_BUTTON,
            'w-full border border-[#f3c1bd] bg-surface text-[#b42318] hover:bg-[#fdf3f2]',
          )}
        >
          Reject
        </button>
        <button
          type="button"
          onClick={() => onDecide('approved')}
          className={cn(ACTION_BUTTON, 'w-full bg-brand text-white hover:bg-brand-hover')}
        >
          Approve
        </button>
      </div>
    </article>
  );
}

function PolicyLimits() {
  return (
    <Panel className={cn(CARD, 'px-5 py-5 lg:px-6 lg:py-6')}>
      <h2 className="text-[16px] font-bold text-ink lg:text-[17px]">Policy limits</h2>
      <div className="mt-2 divide-y divide-hairline">
        <div className="flex items-center justify-between gap-4 py-3.5">
          <span className="text-[14px] text-muted lg:text-[14.5px]">Expense limit</span>
          <span className="text-[14px] font-semibold text-ink lg:text-[14.5px]">₦50,000</span>
        </div>
        <div className="flex items-center justify-between gap-4 py-3.5">
          <span className="text-[14px] text-muted lg:text-[14.5px]">Leave above</span>
          <span className="text-[14px] font-semibold text-ink lg:text-[14.5px]">14 days needs CEO</span>
        </div>
        <div className="flex items-center justify-between gap-4 py-3.5">
          <span className="text-[14px] text-muted lg:text-[14.5px]">Equipment limit</span>
          <span className="text-[14px] font-semibold text-ink lg:text-[14.5px]">₦50,000</span>
        </div>
      </div>
      <p className="mt-3 text-[12.5px] leading-relaxed text-muted lg:text-[13px]">
        Requests above a limit also go to the CEO before payment.
      </p>
    </Panel>
  );
}

export function HrRequestsView() {
  const [tab, setTab] = useState<'approve' | 'leave'>('approve');
  const [items, setItems] = useState(HR_APPROVALS);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  function decide(approval: HrApproval, decision: 'approved' | 'rejected') {
    setItems((current) => current.filter((item) => item.id !== approval.id));
    setToast(
      `${approval.name.split(' ')[0]}'s ${approval.title.toLowerCase()} ${decision === 'approved' ? 'approved' : 'rejected'}.`,
    );
  }

  return (
    <PageContainer>
      <header className="flex items-center gap-3 lg:mt-0">
        <div className="min-w-0">
          <h1 className="text-[30px] font-bold leading-tight tracking-[-0.02em] text-ink sm:text-[32px] lg:text-[35px]">
            Requests
          </h1>
        </div>
        <div className="ml-auto hidden shrink-0 items-center gap-3 lg:flex">
          <div className="relative">
            <SearchIcon className="pointer-events-none absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-muted" />
            <input
              type="search"
              aria-label="Search"
              placeholder="Search"
              className="h-11 w-[220px] rounded-full border border-line bg-surface pl-11 pr-4 text-[14px] text-ink outline-none transition placeholder:text-muted focus:border-brand focus:ring-4 focus:ring-brand/10 motion-reduce:transition-none"
            />
          </div>
          <Link
            href="/notices"
            aria-label="Notifications, 3 unread"
            className="relative grid size-11 place-items-center rounded-full border border-edge bg-surface text-ink transition hover:bg-page focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15 motion-reduce:transition-none"
          >
            <BellIcon className="size-[18px]" />
            <span className="absolute -right-1 -top-1 grid size-[20px] place-items-center rounded-full bg-danger-ink text-[11px] font-bold text-white ring-2 ring-page">
              3
            </span>
          </Link>
        </div>
      </header>

      <div
        role="tablist"
        aria-label="Requests"
        className="mt-6 flex rounded-[14px] bg-[#f0f0ed] p-1 lg:mt-7 lg:max-w-[420px]"
      >
        {(
          [
            { value: 'approve', label: 'To approve' },
            { value: 'leave', label: 'Company leave' },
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
                'flex flex-1 items-center justify-center gap-2 rounded-xl py-3 text-[16px] font-semibold transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15 motion-reduce:transition-none',
                active
                  ? 'bg-surface text-ink shadow-[0_1px_2px_rgba(16,24,40,0.08)]'
                  : 'text-muted hover:text-ink',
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

      {tab === 'leave' ? (
        <div className="mt-3 lg:grid lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start lg:gap-6">
          <CompanyLeaveCalendar />
          <aside className="mt-5 lg:mt-0">
            <LeaveByDepartment />
          </aside>
        </div>
      ) : (
        <div className="mt-3 lg:grid lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start lg:gap-6">
          <div>
            <Panel className={cn(CARD, 'hidden px-5 py-4 lg:block')}>
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-[17px] font-bold text-ink">Waiting for HR</h2>
                <span className="inline-flex h-6 items-center rounded-full bg-[#fdecec] px-2.5 text-[12px] font-semibold text-[#b42318]">
                  {items.length} requests
                </span>
              </div>
            </Panel>

            <ul className="mt-3 space-y-3 lg:mt-4 lg:space-y-4">
              {items.map((approval) => (
                <li key={approval.id}>
                  <ApprovalCard approval={approval} onDecide={(decision) => decide(approval, decision)} />
                </li>
              ))}
            </ul>

            {items.length === 0 ? (
              <Panel className={cn(CARD, 'mt-3 px-5 py-10 text-center lg:mt-4')}>
                <span className="mx-auto grid size-12 animate-pop place-items-center rounded-full bg-[#e7f4ee] text-[#0f7b5f] motion-reduce:animate-none">
                  <CheckIcon className="size-6" />
                </span>
                <p className="mt-3 text-[16px] font-semibold text-ink">You&apos;re all caught up</p>
                <p className="mx-auto mt-1 max-w-[44ch] text-[14.5px] leading-relaxed text-muted">
                  New requests will land here for you to review.
                </p>
              </Panel>
            ) : null}
          </div>

          <aside className="mt-6 hidden lg:mt-0 lg:block">
            <PolicyLimits />
          </aside>
        </div>
      )}

      {toast ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-24 left-1/2 z-50 w-max max-w-[calc(100vw-2.5rem)] -translate-x-1/2 animate-fade-up rounded-xl bg-ink px-4 py-2.5 text-center text-[14px] font-medium text-white shadow-lg motion-reduce:animate-none lg:bottom-8"
        >
          {toast}
        </div>
      ) : null}
    </PageContainer>
  );
}
