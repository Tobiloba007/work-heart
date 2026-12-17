'use client';

import Link from 'next/link';
import { useEffect, useState, type ComponentType } from 'react';
import { Avatar } from '@/components/ui/avatar';
import {
  AssistantIcon,
  BellIcon,
  BoxIcon,
  CalendarIcon,
  CheckIcon,
  ChevronRightIcon,
  ClockIcon,
  RequestsIcon,
  SearchIcon,
} from '@/components/ui/icons';
import { PageContainer } from '@/components/ui/page-container';
import { Panel } from '@/features/overview/components/panel';
import { AddEmployeeSheet } from '@/features/people/components/add-employee-sheet';
import { useApproveRequest, useRejectRequest } from '@/features/requests/hooks/use-requests';
import type { ApprovalItem, HomeCards } from '@/lib/api-types';
import { cn } from '@/lib/utils';
import {
  HR_ATTENTION,
  HR_HEADCOUNT,
  HR_ONBOARDING,
  type ApprovalKind,
  type HrApproval,
  type StatTone,
} from '../data';

const CARD =
  'mx-0 rounded-[20px] border border-edge bg-surface shadow-[0_1px_2px_rgba(16,24,40,0.04),0_2px_6px_rgba(16,24,40,0.05)]';

const STAT_TONE: Record<StatTone, { card: string; value: string }> = {
  neutral: { card: 'bg-[#f3f4f6]', value: 'text-ink' },
  green: { card: 'bg-[#e9f5ef]', value: 'text-[#0f766e]' },
  amber: { card: 'bg-[#fdf1e0]', value: 'text-[#a15c00]' },
  red: { card: 'bg-[#fdecec]', value: 'text-[#b42318]' },
};

const POLICY_TONE = {
  green: 'bg-[#e7f4ee] text-[#0f7b5f]',
  amber: 'bg-[#fdf1e0] text-[#8a5a12]',
} as const;

const KIND_GLYPH: Record<ApprovalKind, ComponentType<{ className?: string }>> = {
  leave: CalendarIcon,
  expense: RequestsIcon,
  equipment: BoxIcon,
  clock: ClockIcon,
};

const KIND_BY_TYPE: Record<string, ApprovalKind> = {
  LEAVE: 'leave',
  EXPENSE: 'expense',
  EQUIPMENT: 'equipment',
  ATTENDANCE: 'clock',
  SALARY_ADJUSTMENT: 'expense',
};

const AVATAR_TINTS = [
  'bg-[#dbeafe] text-[#1e40af]',
  'bg-[#fde8d7] text-[#9a3412]',
  'bg-[#e6f4ea] text-[#166534]',
  'bg-[#ede9fe] text-[#5b21b6]',
  'bg-[#fee2e2] text-[#991b1b]',
];

const submittedFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' });

function tintFor(name: string) {
  let hash = 0;
  for (const char of name) hash = (hash + char.charCodeAt(0)) % AVATAR_TINTS.length;
  return AVATAR_TINTS[hash];
}

/** Maps the API approval queue onto the shape the HR home cards render. */
function toHrApprovals(cards?: HomeCards): HrApproval[] {
  return (cards?.approvals?.items ?? []).map((item: ApprovalItem) => {
    const name = item.requester
      ? `${item.requester.firstName} ${item.requester.lastName}`.trim()
      : 'A colleague';

    return {
      id: item.stepId,
      name,
      kind: KIND_BY_TYPE[item.type] ?? 'leave',
      title: item.title,
      detail: item.summary ?? item.title,
      meta: item.submittedAt
        ? `Submitted ${submittedFormat.format(new Date(item.submittedAt))}`
        : 'Awaiting your decision',
      policy: 'Policy check passed',
      policyTone: 'green',
      avatarTint: tintFor(name),
    };
  });
}

const BUTTON =
  'inline-flex h-12 w-full items-center justify-center rounded-[11px] text-[15px] font-semibold transition-all duration-200 ease-out active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 disabled:cursor-not-allowed disabled:opacity-60 lg:h-10 lg:w-auto';

function StatGrid({ cards }: { cards?: HomeCards }) {
  const numbers = cards?.hrNumbers;
  const stats = [
    {
      label: 'Employees',
      value: numbers?.employees ?? 0,
      note: 'Across all departments',
      tone: 'neutral' as StatTone,
    },
    {
      label: 'Working today',
      value: numbers?.workingToday ?? 0,
      note: 'Clocked in or remote',
      tone: 'green' as StatTone,
    },
    {
      label: 'On leave today',
      value: numbers?.onLeave ?? 0,
      note: 'Approved leave',
      tone: 'amber' as StatTone,
    },
    {
      label: 'Waiting for HR',
      value: numbers?.waitingForHr ?? 0,
      note: 'Requests in your queue',
      tone: 'red' as StatTone,
    },
  ];

  return (
    <div className="mt-6 grid grid-cols-2 gap-4 lg:mt-7 lg:grid-cols-4 lg:gap-5">
      {stats.map((stat, index) => {
        const tone = STAT_TONE[stat.tone];
        return (
          <div
            key={stat.label}
            className={cn(
              'animate-fade-up rounded-[16px] px-4 py-4 lg:px-5 lg:py-5',
              tone.card,
              index === 1 && 'wh-delay-1',
              index === 2 && 'wh-delay-2',
              index === 3 && 'wh-delay-3',
            )}
          >
            <p className={cn('text-[28px] font-bold leading-none lg:text-[34px]', tone.value)}>
              {stat.value}
            </p>
            <p className="mt-2 text-[13.5px] font-medium text-ink lg:text-[15px]">{stat.label}</p>
            <p className="mt-1 hidden text-[13px] text-muted lg:block">{stat.note}</p>
          </div>
        );
      })}
    </div>
  );
}

function DecisionButtons({
  onDecide,
  disabled,
}: {
  onDecide: (decision: 'approved' | 'rejected') => void;
  disabled: boolean;
}) {
  return (
    <div className="grid grid-cols-2 gap-2.5 lg:flex lg:gap-2.5">
      <button
        type="button"
        onClick={() => onDecide('rejected')}
        disabled={disabled}
        className={cn(
          BUTTON,
          'border border-[#f3c1bd] bg-surface text-[#b42318] hover:bg-[#fdf3f2] focus-visible:ring-[#b42318]/15 lg:w-[88px]',
        )}
      >
        Reject
      </button>
      <button
        type="button"
        onClick={() => onDecide('approved')}
        disabled={disabled}
        className={cn(
          BUTTON,
          'bg-brand text-white hover:bg-brand-hover focus-visible:ring-brand/20 lg:w-[104px]',
        )}
      >
        Approve
      </button>
    </div>
  );
}

function ApprovalRow({
  approval,
  index,
  onDecide,
  disabled,
}: {
  approval: HrApproval;
  index: number;
  onDecide: (decision: 'approved' | 'rejected') => void;
  disabled: boolean;
}) {
  const Glyph = KIND_GLYPH[approval.kind];

  return (
    <li className={cn(index > 0 && 'hidden lg:block')}>
      {/* Mobile: stacked request with full-width decisions. */}
      <div className="py-4 lg:hidden">
        <div className="flex items-start gap-3">
          <Avatar name={approval.name} size="lg" className={approval.avatarTint} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[16px] font-semibold text-ink">{approval.name}</p>
            <p className="mt-0.5 text-[12.5px] leading-snug text-muted">{approval.meta}</p>
          </div>
          <span
            aria-hidden
            className="grid size-10 shrink-0 place-items-center rounded-[11px] bg-[#e7f4ee] text-[#0f766e]"
          >
            <Glyph className="size-[18px]" />
          </span>
        </div>
        <p className="mt-3.5 text-[16px] font-semibold text-ink">{approval.title}</p>
        <p className="mt-0.5 text-[14px] text-muted">{approval.detail}</p>
        <span
          className={cn(
            'mt-2.5 inline-flex h-7 items-center rounded-full px-3 text-[12.5px] font-semibold',
            POLICY_TONE[approval.policyTone],
          )}
        >
          {approval.policy}
        </span>
        <div className="mt-3.5">
          <DecisionButtons onDecide={onDecide} disabled={disabled} />
        </div>
      </div>

      {/* Desktop: one row — person, request, decision. */}
      <div className="hidden lg:grid lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:items-start lg:gap-4 lg:py-4">
        <Avatar name={approval.name} size="lg" className={approval.avatarTint} />
        <div className="min-w-0">
          <p className="text-[16px] leading-snug text-ink">
            <span className="font-semibold">{approval.name}</span>
            <span className="text-muted"> · {approval.title}</span>
          </p>
          <p className="mt-1 text-[14px] leading-snug text-ink">{approval.detail}</p>
          <p className="mt-0.5 text-[13px] leading-snug text-muted">{approval.meta}</p>
          <span
            className={cn(
              'mt-2 inline-flex h-7 max-w-full items-center rounded-full px-3 text-[12.5px] font-semibold',
              POLICY_TONE[approval.policyTone],
            )}
          >
            {approval.policy}
          </span>
        </div>
        <DecisionButtons onDecide={onDecide} disabled={disabled} />
      </div>
    </li>
  );
}

function ApprovalsCard({
  items,
  onDecide,
  disabled,
}: {
  items: HrApproval[];
  onDecide: (approval: HrApproval, decision: 'approved' | 'rejected') => void;
  disabled: boolean;
}) {
  return (
    <Panel className={cn(CARD, 'animate-fade-up px-4 py-5 lg:px-6 lg:py-5')}>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[17px] font-bold text-ink lg:text-[19px]">Needs your approval</h2>
        <div className="flex shrink-0 items-center gap-2.5">
          <span className="hidden h-7 items-center rounded-full bg-[#fdf1e0] px-3 text-[12.5px] font-semibold text-[#a15c00] lg:inline-flex">
            {items.length} waiting
          </span>
          <Link
            href="/requests"
            className="text-[13.5px] font-semibold text-brand transition-colors hover:text-brand-hover focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15"
          >
            <span className="lg:hidden">View all {items.length}</span>
            <span className="hidden lg:inline">View all</span>
          </Link>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="flex items-center gap-2 py-6 text-[14px] text-muted">
          <CheckIcon className="size-4 text-[#0f7b5f]" />
          You&apos;re all caught up.
        </div>
      ) : (
        <ul className="mt-1 divide-y divide-hairline">
          {items.slice(0, 3).map((approval, index) => (
            <ApprovalRow
              key={approval.id}
              approval={approval}
              index={index}
              onDecide={(decision) => onDecide(approval, decision)}
              disabled={disabled}
            />
          ))}
        </ul>
      )}
    </Panel>
  );
}

function OnboardingCard() {
  return (
    <Panel className={cn(CARD, 'max-lg:mt-5 animate-fade-up px-4 py-5 wh-delay-1 lg:px-6 lg:py-5')}>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[17px] font-bold text-ink lg:text-[19px]">Onboarding in progress</h2>
        <span className="hidden h-7 items-center rounded-full bg-[#e9eff7] px-3 text-[12.5px] font-semibold text-[#1f5f96] lg:inline-flex">
          {HR_ONBOARDING.length} new hires
        </span>
      </div>

      <ul className="mt-1 divide-y divide-hairline">
        {HR_ONBOARDING.map((person) => {
          const percent = Math.round((person.steps / person.total) * 100);
          return (
            <li key={person.name} className="flex items-start gap-3 py-4">
              <Avatar name={person.name} size="lg" className={person.avatarTint} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[15px] font-semibold text-ink lg:text-[16px]">
                  {person.name}
                </p>
                <p className="mt-0.5 truncate text-[13px] text-muted lg:text-[13.5px]">
                  {person.role} · {person.starts}
                </p>
                <div className="mt-2.5 flex items-center gap-3">
                  <div
                    role="progressbar"
                    aria-label={`${person.name} onboarding`}
                    aria-valuenow={person.steps}
                    aria-valuemin={0}
                    aria-valuemax={person.total}
                    className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-[#eeeeec]"
                  >
                    <div
                      className="h-full rounded-full bg-[#0f766e] transition-[width] duration-500 ease-out"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                  <span className="shrink-0 text-[12.5px] text-muted">
                    {person.steps} of {person.total} steps
                  </span>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}

function AttentionCard() {
  return (
    <Panel className={cn(CARD, 'max-lg:mt-5 animate-fade-up px-4 py-5 wh-delay-2 lg:px-6 lg:py-5')}>
      <h2 className="text-[17px] font-bold text-ink lg:text-[19px]">Needs attention</h2>
      <ul className="mt-1 divide-y divide-hairline">
        {HR_ATTENTION.map((item, index) => (
          <li
            key={item.title}
            className={cn(
              'flex items-start gap-3 py-4',
              index === HR_ATTENTION.length - 1 && 'hidden lg:flex',
            )}
          >
            <span
              aria-hidden
              className={cn(
                'mt-1.5 size-2 shrink-0 rounded-full',
                item.tone === 'red' ? 'bg-[#b42318]' : 'bg-[#e88324]',
              )}
            />
            <div className="min-w-0 flex-1">
              <p className="text-[14px] font-semibold leading-snug text-ink lg:text-[15px]">
                {item.title}
              </p>
              <p className="mt-0.5 text-[12.5px] leading-snug text-muted lg:text-[13.5px]">
                {item.detail}
              </p>
            </div>
            <ChevronRightIcon
              aria-hidden
              className="mt-0.5 hidden size-4 shrink-0 text-muted lg:block"
            />
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function HeadcountCard() {
  const max = HR_HEADCOUNT[0].count;

  return (
    <Panel className={cn(CARD, 'max-lg:mt-5 animate-fade-up px-4 py-5 wh-delay-3 lg:px-6 lg:py-5')}>
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-[17px] font-bold text-ink lg:text-[19px]">Headcount by department</h2>
        <span className="hidden text-[13px] text-muted lg:block">
          {HR_HEADCOUNT.reduce((total, department) => total + department.count, 0)} people
        </span>
      </div>

      <ul className="mt-4 space-y-5 lg:mt-5">
        {HR_HEADCOUNT.map((department, index) => (
          <li
            key={department.name}
            className={cn(
              'grid grid-cols-[minmax(0,1fr)_56px_26px] items-center gap-3 lg:grid-cols-[minmax(0,1fr)_120px_26px]',
              index >= 5 && 'hidden lg:grid',
            )}
          >
            <span className="truncate text-[13px] text-muted lg:text-[14px]">
              {department.name}
            </span>
            <div className="h-2 rounded-full bg-[#eeeeec]">
              <div
                className="h-full rounded-full bg-[#0f766e] transition-[width] duration-500 ease-out"
                style={{ width: `${(department.count / max) * 100}%` }}
              />
            </div>
            <span className="text-right text-[13px] font-medium text-ink lg:text-[14px]">
              {department.count}
            </span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function QuickActions({ onAdd }: { onAdd: () => void }) {
  const actions = (
    <>
      <Link
        href="/employees"
        onClick={(event) => {
          event.preventDefault();
          onAdd();
        }}
        className="inline-flex h-12 flex-1 items-center justify-center rounded-xl bg-brand px-4 text-[15px] font-semibold text-white transition-all duration-200 ease-out hover:bg-brand-hover active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/20"
      >
        Add employee
      </Link>
      <Link
        href="/notices"
        className="inline-flex h-12 flex-1 items-center justify-center rounded-xl border border-edge bg-surface px-4 text-[15px] font-semibold text-brand transition-all duration-200 ease-out hover:bg-brand-tint-soft active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15"
      >
        Post a notice
      </Link>
    </>
  );

  return (
    <>
      <div className="mt-5 flex animate-fade-up gap-3 lg:hidden">{actions}</div>
      <Panel className={cn(CARD, 'hidden animate-fade-up px-6 py-5 lg:block')}>
        <h2 className="text-[17px] font-bold text-ink">Quick actions</h2>
        <div className="mt-4 flex gap-3">{actions}</div>
      </Panel>
    </>
  );
}

export function HrHomeView({ firstName, cards }: { firstName: string; cards?: HomeCards }) {
  const [toast, setToast] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const approve = useApproveRequest();
  const reject = useRejectRequest();
  const saving = approve.isPending || reject.isPending;

  const items = toHrApprovals(cards);
  const unread = cards?.notifications.unread ?? 0;

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  function decide(approval: HrApproval, decision: 'approved' | 'rejected') {
    if (saving) return;

    const step = cards?.approvals?.items.find((item) => item.stepId === approval.id);
    if (!step) return;

    const message = `${approval.name.split(' ')[0]}'s ${approval.title.toLowerCase()} ${decision}.`;
    const onSuccess = () => setToast(message);
    const onError = () => setToast('Could not save that decision. Try again.');

    if (decision === 'approved') {
      approve.mutate({ id: step.requestId }, { onSuccess, onError });
    } else {
      reject.mutate(
        { id: step.requestId, comment: 'Rejected from the HR home screen.' },
        { onSuccess, onError },
      );
    }
  }

  return (
    <PageContainer>
      <header className="flex items-start justify-between gap-4 lg:mt-0">
        <h1 className="min-w-0 text-[26px] font-bold leading-tight tracking-[-0.02em] text-ink animate-fade-up sm:text-[31px] lg:text-[34px]">
          Good morning, {firstName}
        </h1>

        <div className="hidden shrink-0 items-center gap-3 lg:flex">
          <div className="relative">
            <SearchIcon className="pointer-events-none absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-muted" />
            <input
              type="search"
              aria-label="Search"
              placeholder="Search"
              className="h-12 w-[300px] rounded-full border border-line bg-surface pl-11 pr-4 text-[15px] text-ink outline-none transition placeholder:text-muted focus:border-brand focus:ring-4 focus:ring-brand/10"
            />
          </div>
          <button
            type="button"
            aria-label={unread > 0 ? `Notifications, ${unread} unread` : 'Notifications'}
            className="relative grid size-12 shrink-0 place-items-center rounded-full border border-edge bg-surface text-ink transition hover:bg-page focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15"
          >
            <BellIcon className="size-[19px]" />
            {unread > 0 ? (
              <span className="absolute -right-1 -top-1 grid size-[22px] place-items-center rounded-full bg-danger-ink text-[11px] font-bold text-white ring-2 ring-page">
                {unread}
              </span>
            ) : null}
          </button>
        </div>

        <Link
          href="/assistant"
          aria-label="Assistant"
          className="grid size-11 shrink-0 place-items-center rounded-full border border-edge bg-[#e7f4ea] text-[#0f766e] transition hover:bg-[#dceee5] active:scale-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15 lg:hidden"
        >
          <AssistantIcon className="size-[19px]" />
        </Link>
      </header>

      <StatGrid cards={cards} />

      <div className="mt-6 lg:mt-7 lg:grid lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start lg:gap-6">
        <div className="contents lg:block lg:space-y-6">
          <ApprovalsCard items={items} onDecide={decide} disabled={saving} />
          <OnboardingCard />
        </div>

        <div className="contents lg:block lg:space-y-6">
          <AttentionCard />
          <HeadcountCard />
          <QuickActions onAdd={() => setShowAdd(true)} />
        </div>
      </div>

      <AddEmployeeSheet
        open={showAdd}
        onClose={() => setShowAdd(false)}
        onSubmit={(name) => setToast(`${name} added. Welcome email sent.`)}
      />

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
