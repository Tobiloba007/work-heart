'use client';

import { useEffect, useState, type ComponentType } from 'react';
import {
  BoxIcon,
  CalendarIcon,
  CheckIcon,
  ChevronDownIcon,
  ClockIcon,
  PlusIcon,
  RequestsIcon,
} from '@/components/ui/icons';
import { Panel } from '@/features/overview/components/panel';
import { cn } from '@/lib/utils';
import {
  KIND_ICON,
  LEAVE_BALANCE,
  MY_REQUESTS,
  NEW_REQUEST_OPTIONS,
  type MyRequest,
  type MyRequestStatus,
  type RequestKind,
  type StepState,
} from '../manager-data';

const CARD =
  'mx-0 rounded-[20px] border border-edge bg-surface shadow-[0_1px_2px_rgba(16,24,40,0.04),0_2px_6px_rgba(16,24,40,0.05)]';

const GLYPH: Record<RequestKind, ComponentType<{ className?: string }>> = {
  leave: CalendarIcon,
  expense: RequestsIcon,
  equipment: BoxIcon,
  clock: ClockIcon,
};

const STATUS_PILL: Record<MyRequestStatus, { label: string; style: string }> = {
  with_hr: { label: 'With HR', style: 'bg-[#fdf1e0] text-[#a15c00]' },
  approved: { label: 'Approved', style: 'bg-[#e7f4ee] text-[#0f7b5f]' },
  rejected: { label: 'Rejected', style: 'bg-[#fde8e8] text-[#b42318]' },
};

type Filter = 'all' | 'leave' | 'expense' | 'other';

function matchesFilter(request: MyRequest, filter: Filter) {
  if (filter === 'all') return true;
  if (filter === 'leave') return request.kind === 'leave';
  if (filter === 'expense') return request.kind === 'expense';
  return request.kind !== 'leave' && request.kind !== 'expense';
}

function Timeline({ steps }: { steps: MyRequest['steps'] }) {
  const MARK: Record<StepState, string> = {
    done: 'bg-[#0f7b5f] text-white',
    current: 'border-[3px] border-[#f0a12b] bg-surface',
    next: 'border-2 border-[#d5d8d6] bg-surface',
    stopped: 'border-2 border-[#e5b4b0] bg-[#fde8e8]',
  };

  return (
    <ol className="relative ml-1.5 mt-1 space-y-4 pb-1 pl-6">
      <span
        aria-hidden
        className="absolute bottom-4 left-[6.5px] top-2.5 w-px bg-[#e4e6e4]"
      />
      {steps.map((step) => (
        <li key={step.label} className="relative">
          <span
            aria-hidden
            className={cn(
              'absolute -left-6 top-0.5 grid size-[15px] place-items-center rounded-full',
              MARK[step.state],
            )}
          >
            {step.state === 'done' ? <CheckIcon className="size-3" /> : null}
          </span>
          <p className="text-[15px] font-semibold leading-snug text-ink">{step.label}</p>
          <p className="mt-0.5 text-[13.5px] leading-snug text-muted">{step.when}</p>
        </li>
      ))}
    </ol>
  );
}

function RequestRow({
  request,
  open,
  onToggle,
  onCancel,
}: {
  request: MyRequest;
  open: boolean;
  onToggle: () => void;
  onCancel: () => void;
}) {
  const Glyph = GLYPH[request.kind];
  const pill = STATUS_PILL[request.status];

  return (
    <li>
      <div
        role="button"
        tabIndex={0}
        aria-expanded={open}
        onClick={onToggle}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            onToggle();
          }
        }}
        className="flex cursor-pointer items-center gap-3 rounded-lg py-3.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15"
      >
        <span
          className={cn('grid size-10 shrink-0 place-items-center rounded-[11px]', KIND_ICON[request.kind])}
          aria-hidden
        >
          <Glyph className="size-[18px]" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[16.5px] font-semibold text-ink">{request.title}</p>
          <p className="mt-0.5 truncate text-[14px] text-muted">{request.detail}</p>
        </div>
        <span
          className={cn(
            'inline-flex h-7 shrink-0 items-center rounded-full px-3 text-[13.5px] font-semibold',
            pill.style,
          )}
        >
          {pill.label}
        </span>
        <ChevronDownIcon
          className={cn(
            'size-[18px] shrink-0 text-muted transition-transform duration-200',
            open && 'rotate-180',
          )}
        />
      </div>

      {open ? (
        <div className="animate-fade-in pb-4 pl-[52px]">
          <Timeline steps={request.steps} />
          {request.status === 'with_hr' ? (
            <button
              type="button"
              onClick={onCancel}
              className="mt-4 inline-flex h-11 items-center justify-center rounded-[10px] border border-[#f3c1bd] bg-surface px-4 text-[15px] font-semibold text-[#b42318] transition-colors hover:bg-[#fdf3f2] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#b42318]/15"
            >
              Cancel request
            </button>
          ) : null}
        </div>
      ) : null}
    </li>
  );
}

function NewRequestOptions({ onPick }: { onPick: (title: string) => void }) {
  return (
    <ul className="space-y-2.5">
      {NEW_REQUEST_OPTIONS.map((option) => {
        const Glyph = GLYPH[option.kind];
        return (
          <li key={option.kind}>
            <button
              type="button"
              onClick={() => onPick(option.title)}
              className={cn(
                'flex w-full items-center gap-3 rounded-[14px] px-3.5 py-3.5 text-left transition-all duration-200 ease-out hover:brightness-[0.98] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15',
                option.tone,
              )}
            >
              <span
                className={cn('grid size-10 shrink-0 place-items-center rounded-[11px]', option.glyph)}
                aria-hidden
              >
                <Glyph className="size-[19px]" />
              </span>
              <span className="min-w-0">
                <span className="block text-[15.5px] font-semibold leading-tight">{option.title}</span>
                <span className="mt-0.5 block text-[13.5px] leading-tight opacity-80">
                  {option.hint}
                </span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export function MyRequests() {
  const [items, setItems] = useState(MY_REQUESTS);
  const [filter, setFilter] = useState<Filter>('all');
  const [open, setOpen] = useState<string | null>('expense-client-travel');
  const [showOptions, setShowOptions] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const counts = {
    all: items.length,
    leave: items.filter((item) => item.kind === 'leave').length,
    expense: items.filter((item) => item.kind === 'expense').length,
    other: items.filter((item) => item.kind !== 'leave' && item.kind !== 'expense').length,
  };

  const visible = items.filter((item) => matchesFilter(item, filter));
  const usedPercent = Math.round((LEAVE_BALANCE.used / LEAVE_BALANCE.total) * 100);

  const filters: { value: Filter; label: string; count: number }[] = [
    { value: 'all', label: 'All', count: counts.all },
    { value: 'leave', label: 'Leave', count: counts.leave },
    { value: 'expense', label: 'Expense', count: counts.expense },
    { value: 'other', label: 'Other', count: counts.other },
  ];

  return (
    <div className="mt-3 lg:grid lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start lg:gap-6">
      <div>
        {/* Mobile confirmation banner */}
        <div className="flex animate-fade-in items-start gap-2 rounded-[14px] bg-[#e7f4ee] px-3.5 py-3 lg:hidden">
          <span aria-hidden className="text-[15px] leading-none">
            🎉
          </span>
          <p className="text-[14.5px] font-medium leading-snug text-[#0f7b5f]">
            Your annual leave for 16 to 20 Nov was approved
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowOptions((current) => !current)}
          aria-expanded={showOptions}
          className="mt-3 inline-flex h-13 w-full items-center justify-center gap-2 rounded-xl bg-brand px-5 text-[16px] font-semibold text-white transition-all duration-200 ease-out hover:bg-brand-hover active:scale-[0.99] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/20 lg:hidden"
        >
          <PlusIcon className="size-[18px]" />
          New request
        </button>

        {showOptions ? (
          <div className="mt-3 animate-fade-in lg:hidden">
            <NewRequestOptions
              onPick={(title) => {
                setShowOptions(false);
                setToast(`The ${title.toLowerCase()} form lands with the API.`);
              }}
            />
          </div>
        ) : null}

        <h2 className="mt-6 text-[20px] font-bold text-ink lg:hidden">My requests</h2>

        <Panel
          className={cn(
            CARD,
            'mt-2 px-4 py-4 lg:mt-0 lg:px-6 lg:py-5',
          )}
        >
          <div
            role="tablist"
            aria-label="Filter my requests"
            className="flex gap-4 overflow-x-auto border-b border-hairline sm:gap-7"
          >
            {filters.map((option) => {
              const active = filter === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(option.value)}
                  className={cn(
                    'relative -mb-px whitespace-nowrap pb-3 pt-1 text-[14px] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15 sm:text-[15.5px]',
                    active ? 'font-semibold text-ink' : 'text-muted hover:text-ink',
                  )}
                >
                  {option.label} {option.count}
                  <span
                    aria-hidden
                    className={cn(
                      'absolute -bottom-px left-0 h-[2px] w-full rounded-full transition-colors duration-200',
                      active ? 'bg-brand' : 'bg-transparent',
                    )}
                  />
                </button>
              );
            })}
          </div>

          <ul className="divide-y divide-hairline">
            {visible.map((request) => (
              <RequestRow
                key={request.id}
                request={request}
                open={open === request.id}
                onToggle={() => setOpen((current) => (current === request.id ? null : request.id))}
                onCancel={() => {
                  setItems((current) => current.filter((item) => item.id !== request.id));
                  setToast(`${request.title} cancelled.`);
                }}
              />
            ))}
          </ul>

          {visible.length === 0 ? (
            <p className="py-10 text-center text-[15px] text-muted">
              Nothing here yet — your requests will show up as soon as you send one.
            </p>
          ) : null}
        </Panel>
      </div>

      <aside className="hidden lg:block lg:space-y-6">
        <Panel className={cn(CARD, 'px-6 py-6')}>
          <h2 className="text-[18px] font-bold text-ink">New request</h2>
          <div className="mt-4">
            <NewRequestOptions
              onPick={(title) => setToast(`The ${title.toLowerCase()} form lands with the API.`)}
            />
          </div>
        </Panel>

        <Panel className={cn(CARD, 'px-6 py-6')}>
          <h2 className="text-[18px] font-bold text-ink">Annual leave</h2>
          <p className="mt-2 flex items-baseline gap-2">
            <span className="text-[30px] font-bold leading-none text-ink">
              {LEAVE_BALANCE.left}
            </span>
            <span className="text-[15px] text-muted">days left</span>
          </p>
          <div
            role="progressbar"
            aria-valuenow={usedPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Annual leave used"
            className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#eeeeec]"
          >
            <div
              className="h-full rounded-full bg-[#0f7b5f] transition-[width] duration-500 ease-out"
              style={{ width: `${usedPercent}%` }}
            />
          </div>
          <p className="mt-2.5 text-[13.5px] text-muted">
            {LEAVE_BALANCE.used} of {LEAVE_BALANCE.total} days used this year
          </p>
        </Panel>
      </aside>

      {toast ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-24 left-1/2 z-50 w-max max-w-[calc(100vw-2.5rem)] -translate-x-1/2 animate-fade-up rounded-xl bg-ink px-4 py-2.5 text-center text-[14px] font-medium text-white shadow-lg lg:bottom-8"
        >
          {toast}
        </div>
      ) : null}
    </div>
  );
}
