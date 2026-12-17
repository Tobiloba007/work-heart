'use client';

import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';
import { Avatar } from '@/components/ui/avatar';
import {
  CheckIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronUpIcon,
  PlusIcon,
  SearchIcon,
} from '@/components/ui/icons';
import { PageContainer } from '@/components/ui/page-container';
import { Panel } from '@/features/overview/components/panel';
import { cn } from '@/lib/utils';

let submittedViewStore: string[] = [];
import {
  MISSING_STYLE,
  TASK_DETAIL,
  type Cadence,
  type MissingReport,
  type RecentReport,
} from '../data';

const CARD =
  'mx-0 rounded-[20px] border border-edge bg-surface shadow-[0_1px_2px_rgba(16,24,40,0.04),0_2px_6px_rgba(16,24,40,0.05)]';

const CADENCE_TONE: Record<Cadence, string> = {
  Daily: 'bg-[#e7f4ee] text-[#0f7b5f]',
  Weekly: 'bg-[#e9eff7] text-[#1f5f96]',
  Monthly: 'bg-[#efe9fb] text-[#6b45a8]',
};

const ACTION =
  'inline-flex h-11 items-center justify-center gap-2 rounded-xl px-4 text-[15px] font-semibold transition-all duration-200 ease-out active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/20';

function MissingRow({ item }: { item: MissingReport }) {
  return (
    <li className="flex items-center gap-3.5 py-4">
      <Avatar name={item.name} size="md" />
      <p className="min-w-0 flex-1 truncate text-[16px] font-semibold text-ink">{item.name}</p>
      <span
        className={cn(
          'inline-flex h-7 shrink-0 items-center rounded-full px-3 text-[13px] font-semibold',
          MISSING_STYLE[item.state],
        )}
      >
        {item.cadence} · {item.due}
      </span>
    </li>
  );
}

function PeopleOnTask({ onViewAll }: { onViewAll: () => void }) {
  const { people, total } = { people: TASK_DETAIL.people, total: TASK_DETAIL.total };

  return (
    <section aria-label="People on this task">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-[19px] font-bold text-ink">People on this task</h2>
        <span className="shrink-0 text-[14.5px] text-muted">{total} people</span>
      </div>

      <div className="mt-4 flex items-center gap-3">
        <div className="flex -space-x-2.5">
          {people.slice(0, 5).map((person) => (
            <span key={person.name} className="rounded-full ring-2 ring-page">
              <Avatar name={person.name} size="sm" />
            </span>
          ))}
          <span className="grid size-9 place-items-center rounded-full bg-[#eeeeec] text-[12.5px] font-semibold text-[#5b6663] ring-2 ring-page">
            +{total - 5}
          </span>
        </div>
        <p className="min-w-0 text-[14px] leading-snug text-muted">
          Assigned by <span className="font-semibold text-ink">{TASK_DETAIL.assignedBy}</span>
        </p>
      </div>

      <button
        type="button"
        onClick={onViewAll}
        className="mt-4 inline-flex h-11 w-full items-center justify-center rounded-xl border border-edge bg-surface text-[15px] font-semibold text-ink transition-colors duration-200 ease-out hover:bg-page focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/20 active:scale-[0.99]"
      >
        View all {total} people
      </button>
    </section>
  );
}

function PeopleCard({ expanded, onToggle }: { expanded: boolean; onToggle: () => void }) {
  const shown = expanded ? TASK_DETAIL.people : TASK_DETAIL.people.slice(0, 7);

  return (
    <Panel className={cn(CARD, 'px-5 py-5 lg:px-6 lg:py-6')}>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[18px] font-bold text-ink">People on this task</h2>
        <div className="flex items-center gap-3">
          <span className="text-[14px] text-muted">{TASK_DETAIL.total} people</span>
          <button
            type="button"
            className="inline-flex h-8 items-center rounded-lg border border-edge px-3 text-[13.5px] font-semibold text-ink transition-colors hover:bg-page focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15"
          >
            <PlusIcon className="mr-1 size-4" />
            Add
          </button>
        </div>
      </div>

      <label className="mt-4 flex h-11 items-center gap-2.5 rounded-xl border border-edge bg-surface px-3.5 focus-within:ring-4 focus-within:ring-brand/15">
        <SearchIcon className="size-[18px] shrink-0 text-muted" />
        <span className="sr-only">Search people</span>
        <input
          type="search"
          placeholder="Search people"
          className="h-full w-full bg-transparent text-[15px] text-ink placeholder:text-muted focus:outline-none"
        />
      </label>

      <ul className="mt-2 divide-y divide-hairline">
        {shown.map((person) => (
          <li key={person.name} className="flex items-center gap-3 py-3.5">
            <Avatar name={person.name} size="md" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[15.5px] font-semibold text-ink">
                {person.name}
                {person.tag === 'you' ? ' (you)' : null}
              </p>
              <p className="truncate text-[13.5px] text-muted">
                {person.role} · {person.team}
              </p>
            </div>
            {person.tag === 'assigner' ? (
              <span className="inline-flex h-6 shrink-0 items-center rounded-full bg-[#e7f4ee] px-2.5 text-[12px] font-semibold text-[#0f7b5f]">
                Assigned by
              </span>
            ) : null}
          </li>
        ))}
      </ul>

      <button
        type="button"
        onClick={onToggle}
        className="mt-2 inline-flex h-9 items-center text-[14px] font-semibold text-brand transition-colors hover:text-brand-hover focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15"
      >
        {expanded ? 'Show fewer' : `View all ${TASK_DETAIL.total} people`}
      </button>
    </Panel>
  );
}

function RecentReports({ items, className }: { items: RecentReport[]; className?: string }) {
  return (
    <Panel className={cn(CARD, 'px-5 py-5 lg:px-6 lg:py-6', className)}>
      <h2 className="text-[18px] font-bold text-ink">Recent reports</h2>
      <ul className="relative mt-4">
        <span
          aria-hidden
          className="absolute bottom-3 left-[4.5px] top-3 w-px bg-hairline"
        />
        {items.map((item) => (
          <li key={`${item.title}-${item.by}`} className="relative flex gap-3.5 pb-5 last:pb-0">
            <span
              className={cn(
                'relative z-10 mt-1.5 size-[9px] shrink-0 rounded-full ring-4 ring-surface',
                item.tone === 'green' ? 'bg-[#12b76a]' : 'bg-[#2e90fa]',
              )}
              aria-hidden
            />
            <div className="min-w-0 flex-1">
              <p className="text-[15px] font-semibold text-ink">{item.title}</p>
              <p className="mt-0.5 text-[13.5px] text-muted">by {item.by}</p>
            </div>
            <span className="shrink-0 text-[13.5px] text-muted">{item.when}</span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

type ReportKey = 'daily' | 'weekly' | 'monthly';

const REPORTS: {
  key: ReportKey;
  letter: string;
  cadence: Cadence;
  due: string;
  tone: string;
}[] = [
  { key: 'daily', letter: 'D', cadence: 'Daily', due: 'Due by 17:00', tone: CADENCE_TONE.Daily },
  { key: 'weekly', letter: 'W', cadence: 'Weekly', due: 'Due Friday', tone: CADENCE_TONE.Weekly },
  {
    key: 'monthly',
    letter: 'M',
    cadence: 'Monthly',
    due: 'Due 30 Nov',
    tone: CADENCE_TONE.Monthly,
  },
];

function ReportsSection({ onSubmitted }: { onSubmitted: () => void }) {
  const [open, setOpen] = useState<ReportKey | null>('daily');
  const [done, setDone] = useState(false);
  const [worked, setWorked] = useState('');
  const [blockers, setBlockers] = useState('');

  function submit(event: FormEvent) {
    event.preventDefault();
    if (worked.trim() === '') return;
    setDone(true);
    setWorked('');
    setBlockers('');
    onSubmitted();
  }

  return (
    <section className="mt-6 lg:mt-5">
      <div className="flex items-baseline justify-between gap-3 px-1">
        <h2 className="text-[19px] font-bold text-ink">
          <span className="lg:hidden">Reports</span>
          <span className="hidden lg:inline">Your reports</span>
        </h2>
        <span className="shrink-0 text-[14px] text-muted">Daily · Weekly · Monthly</span>
      </div>

      <div className="mt-3 rounded-[20px] bg-[#f4f4f1] p-3 lg:p-4">
        <div className="space-y-3">
          {REPORTS.map((report) => {
            const expanded = open === report.key;
            return (
              <div
                key={report.key}
                className="rounded-[16px] bg-surface p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]"
              >
                <button
                  type="button"
                  onClick={() => setOpen(expanded ? null : report.key)}
                  aria-expanded={expanded}
                  className="flex w-full items-center gap-3 text-left focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15"
                >
                  <span
                    className={cn(
                      'grid size-9 shrink-0 place-items-center rounded-[10px] text-[15px] font-bold',
                      report.tone,
                    )}
                    aria-hidden
                  >
                    {report.letter}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-[16.5px] font-semibold text-ink">
                    {report.cadence} report
                  </span>
                  <span className="inline-flex h-7 shrink-0 items-center rounded-full bg-[#fdf1e0] px-3 text-[13px] font-semibold text-[#a15c00]">
                    {report.due}
                  </span>
                  {expanded ? (
                    <ChevronUpIcon className="size-[18px] shrink-0 text-muted" />
                  ) : (
                    <ChevronDownIcon className="size-[18px] shrink-0 text-muted" />
                  )}
                </button>

                {expanded ? (
                  <form onSubmit={submit} className="mt-4 animate-fade-in">
                    <label
                      htmlFor="worked"
                      className="block text-[15px] font-semibold text-ink"
                    >
                      What did you work on today?
                    </label>
                    <textarea
                      id="worked"
                      value={worked}
                      onChange={(event) => setWorked(event.target.value)}
                      placeholder="Describe what you completed"
                      rows={3}
                      className="mt-2 w-full resize-none rounded-xl border border-edge bg-surface px-3.5 py-3 text-[15px] leading-relaxed text-ink placeholder:text-muted focus:outline-none focus:ring-4 focus:ring-brand/15"
                    />

                    <label
                      htmlFor="blockers"
                      className="mt-4 block text-[15px] font-semibold text-ink"
                    >
                      Blockers <span className="font-normal text-muted">(optional)</span>
                    </label>
                    <textarea
                      id="blockers"
                      value={blockers}
                      onChange={(event) => setBlockers(event.target.value)}
                      placeholder="Anything slowing you down?"
                      rows={2}
                      className="mt-2 w-full resize-none rounded-xl border border-edge bg-surface px-3.5 py-3 text-[15px] leading-relaxed text-ink placeholder:text-muted focus:outline-none focus:ring-4 focus:ring-brand/15"
                    />

                    <button
                      type="submit"
                      className="mt-4 inline-flex h-12 w-full items-center justify-center rounded-xl bg-brand px-5 text-[15.5px] font-semibold text-white transition-all duration-200 ease-out hover:bg-brand-hover active:scale-[0.99] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/20 lg:w-auto"
                    >
                      Submit daily report
                    </button>

                    {done ? (
                      <p
                        role="status"
                        className="mt-3 inline-flex animate-pop items-center gap-2 text-[14px] font-semibold text-[#0f7b5f]"
                      >
                        <CheckIcon className="size-4" />
                        Submitted for today.
                      </p>
                    ) : null}
                  </form>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function TaskDetailView() {
  const [done, setDone] = useState(false);
  const [showAllPeople, setShowAllPeople] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const percent = Math.round((TASK_DETAIL.submitted / TASK_DETAIL.total) * 100);

  return (
    <PageContainer>
      <div className="flex items-center gap-3 lg:hidden">
        <Link
          href="/team"
          aria-label="Back to my tasks"
          className="grid size-11 shrink-0 place-items-center rounded-xl border border-edge bg-surface text-ink transition hover:bg-page active:scale-[0.96] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15"
        >
          <ChevronLeftIcon className="size-[18px]" />
        </Link>
        <h1 className="text-[24px] font-bold tracking-[-0.01em] text-ink">Task details</h1>
      </div>

      <nav aria-label="Breadcrumb" className="hidden items-center gap-2 text-[14.5px] lg:flex">
        <Link
          href="/team"
          aria-label="Back to my tasks"
          className="grid size-10 shrink-0 place-items-center rounded-xl border border-edge bg-surface text-ink transition hover:bg-page active:scale-[0.96] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15"
        >
          <ChevronLeftIcon className="size-[18px]" />
        </Link>
        <ol className="flex items-center gap-2">
          <li>
            <Link href="/overview" className="text-muted transition-colors hover:text-ink">
              Home
            </Link>
          </li>
          <li aria-hidden className="text-muted">
            /
          </li>
          <li className="text-muted">My tasks</li>
          <li aria-hidden className="text-muted">
            /
          </li>
          <li className="font-semibold text-ink">Task details</li>
        </ol>
      </nav>

      <div className="mt-5 lg:mt-7 lg:grid lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start lg:gap-6">
        <div>
          <header>
            <h2 className="text-[26px] font-bold leading-tight tracking-[-0.01em] text-ink lg:text-[32px]">
              {TASK_DETAIL.title}
            </h2>
            <p className="mt-2.5 max-w-[62ch] text-[15.5px] leading-relaxed text-muted lg:text-[16px]">
              {TASK_DETAIL.description}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button type="button" className={cn(ACTION, 'border border-edge bg-surface text-ink hover:bg-page')}>
                Edit task
              </button>
              <button type="button" className={cn(ACTION, 'border border-edge bg-surface text-ink hover:bg-page')}>
                Add people
              </button>
              <button
                type="button"
                onClick={() => {
                  setDone((current) => {
                    const next = !current;
                    setToast(next ? 'Task marked as done.' : 'Task reopened.');
                    return next;
                  });
                }}
                aria-pressed={done}
                className={cn(
                  ACTION,
                  done
                    ? 'bg-[#e7f4ee] text-[#0f7b5f] hover:bg-[#dbeee5]'
                    : 'bg-brand text-white hover:bg-brand-hover',
                )}
              >
                {done ? <CheckIcon className="size-[18px]" /> : null}
                {done ? 'Done' : 'Mark as done'}
              </button>
            </div>
          </header>

          <Panel className={cn(CARD, 'mt-6 overflow-hidden px-5 py-5 lg:px-6 lg:py-6')}>
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="text-[18px] font-bold text-ink">Team reports</h2>
              <span className="text-[14px] text-muted">{TASK_DETAIL.period}</span>
            </div>

            <p className="mt-3 flex items-baseline gap-1.5">
              <span className="text-[30px] font-bold leading-none text-ink">
                {TASK_DETAIL.submitted}
              </span>
              <span className="text-[15px] text-muted">of {TASK_DETAIL.total} submitted</span>
            </p>

            <div
              role="progressbar"
              aria-valuenow={percent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Reports submitted"
              className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#eeeeec]"
            >
              <div
                className="h-full rounded-full bg-[#0f7b5f] transition-[width] duration-500 ease-out"
                style={{ width: `${percent}%` }}
              />
            </div>

            <p className="mt-3 text-[13.5px] font-medium text-muted">Still missing</p>
            <ul className="mt-1 divide-y divide-hairline">
              {TASK_DETAIL.missing.map((item) => (
                <MissingRow key={item.name} item={item} />
              ))}
            </ul>
          </Panel>

          <div className="mt-6 lg:hidden">
            <PeopleOnTask onViewAll={() => setShowAllPeople((current) => !current)} />
            {showAllPeople ? (
              <ul className="mt-3 divide-y divide-hairline px-1">
                {TASK_DETAIL.people.map((person) => (
                  <li key={person.name} className="flex items-center gap-3 py-3">
                    <Avatar name={person.name} size="md" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[15.5px] font-semibold text-ink">{person.name}</p>
                      <p className="truncate text-[13.5px] text-muted">
                        {person.role} · {person.team}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          <ReportsSection onSubmitted={() => setToast('Daily report submitted.')} />

          <RecentReports items={TASK_DETAIL.recent} className="mt-6 lg:hidden" />
        </div>

        <aside className="hidden lg:block lg:space-y-6">
          <PeopleCard
            expanded={showAllPeople}
            onToggle={() => setShowAllPeople((current) => !current)}
          />
          <RecentReports items={TASK_DETAIL.recent} />
        </aside>
      </div>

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
