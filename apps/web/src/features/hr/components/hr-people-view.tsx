'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Avatar } from '@/components/ui/avatar';
import { ChevronRightIcon, PlusIcon, SearchIcon } from '@/components/ui/icons';
import { PageContainer } from '@/components/ui/page-container';
import { Panel } from '@/features/overview/components/panel';
import { AddEmployeeSheet } from '@/features/people/components/add-employee-sheet';
import { useDepartments, usePeopleList } from '@/features/people/hooks/use-people';
import type { PersonListItem } from '@/lib/api-types';
import { cn } from '@/lib/utils';

const CARD =
  'mx-0 rounded-[20px] border border-edge bg-surface shadow-[0_1px_2px_rgba(16,24,40,0.04),0_2px_6px_rgba(16,24,40,0.05)]';

const ROW = 'grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1fr)_auto_110px_20px]';

type PeopleFilter = 'all' | 'active' | 'new_hire' | 'offboarding' | 'contract_ends';

const FILTERS: { value: PeopleFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'new_hire', label: 'New hires' },
  { value: 'offboarding', label: 'Offboarding' },
  { value: 'contract_ends', label: 'Contract ends' },
];

const STATUS_STYLE: Record<string, { label: string; style: string }> = {
  ACTIVE: { label: 'Active', style: 'bg-[#e7f4ee] text-[#0f7b5f]' },
  NEW_HIRE: { label: 'New hire', style: 'bg-[#e9eff7] text-[#1f5f96]' },
  OFFBOARDING: { label: 'Offboarding', style: 'bg-[#fdf1e0] text-[#8a5a12]' },
  CONTRACT_ENDS: { label: 'Contract ends', style: 'bg-[#fde8e8] text-[#b42318]' },
};

const dateFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' });

function StatusPill({ status }: { status: string }) {
  const pill = STATUS_STYLE[status] ?? { label: status, style: 'bg-[#f0f0ed] text-muted' };
  return (
    <span
      className={cn(
        'inline-flex h-7 max-w-full items-center rounded-full px-3 text-[12.5px] font-semibold',
        pill.style,
      )}
    >
      {pill.label}
    </span>
  );
}

function dateFor(person: PersonListItem) {
  if (person.contractEndDate) return `Ends ${dateFormat.format(new Date(person.contractEndDate))}`;
  if (person.hireDate) return `Joined ${dateFormat.format(new Date(person.hireDate))}`;
  return '';
}

export function HrPeopleView() {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<PeopleFilter>('all');
  const [showAdd, setShowAdd] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const list = usePeopleList({
    q: query.trim() || undefined,
    status: filter === 'all' ? undefined : filter,
  });
  const departments = useDepartments();

  const people = list.data?.items ?? [];
  const departmentName = (id?: string) =>
    departments.data?.find((department) => department.id === id)?.name ?? '';

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <PageContainer>
      <header className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-[30px] font-bold leading-tight tracking-[-0.02em] text-ink sm:text-[33px] lg:text-[35px]">
            People
          </h1>
          <p className="mt-1 hidden text-[15px] text-muted lg:block">
            {people.length} {people.length === 1 ? 'employee' : 'employees'} ·{' '}
            {departments.data?.length ?? 0} departments
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-brand px-4 text-[15px] font-semibold text-white transition-all duration-200 ease-out hover:bg-brand-hover active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/20 lg:h-12 lg:px-5"
        >
          <PlusIcon className="size-[18px]" />
          <span className="lg:hidden">Add</span>
          <span className="hidden lg:inline">Add employee</span>
        </button>
      </header>

      <div className="mt-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:gap-6">
        <label className="flex h-12 w-full items-center gap-3 rounded-full border border-edge bg-surface px-4 transition focus-within:border-brand focus-within:ring-4 focus-within:ring-brand/10 lg:w-[340px] lg:shrink-0">
          <SearchIcon className="size-[18px] shrink-0 text-muted" />
          <span className="sr-only">Search by name, role or team</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by name, role or team"
            className="h-full w-full min-w-0 bg-transparent text-[15px] text-ink placeholder:text-muted focus:outline-none"
          />
        </label>

        <div role="tablist" aria-label="Filter people" className="flex gap-2 overflow-x-auto pb-1 lg:pb-0">
          {FILTERS.map((option) => {
            const active = filter === option.value;
            return (
              <button
                key={option.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(option.value)}
                className={cn(
                  'inline-flex h-10 shrink-0 items-center rounded-full border px-4 text-[14px] font-semibold transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15 lg:h-11',
                  active
                    ? 'border-ink bg-ink text-white'
                    : 'border-edge bg-surface text-muted hover:border-brand hover:text-ink',
                )}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      <Panel
        className={cn(
          CARD,
          'mt-5 animate-fade-up overflow-hidden border-0 bg-transparent px-0 py-2 shadow-none lg:border lg:border-edge lg:bg-surface lg:px-6 lg:shadow-[0_1px_2px_rgba(16,24,40,0.04),0_2px_6px_rgba(16,24,40,0.05)]',
        )}
      >
        <div
          className={cn(
            'hidden border-b border-hairline pb-3 pt-2 text-[13px] font-medium text-muted lg:grid lg:gap-4',
            ROW,
          )}
        >
          <span>Person</span>
          <span>Department</span>
          <span>Line manager</span>
          <span>Status</span>
          <span>Date</span>
          <span />
        </div>

        {list.isLoading ? (
          <div className="space-y-4 py-4 motion-safe:animate-pulse" aria-hidden>
            <div className="h-12 rounded-xl bg-[#ececea]" />
            <div className="h-12 rounded-xl bg-[#ececea]" />
            <div className="h-12 rounded-xl bg-[#ececea]" />
          </div>
        ) : people.length === 0 ? (
          <p className="py-12 text-center text-[15px] text-muted">No one matches that search.</p>
        ) : (
          <ul className="divide-y divide-hairline">
            {people.map((person) => (
              <li key={person.id}>
                <Link
                  href={`/employees/${person.id}`}
                  aria-label={`View ${person.fullName}`}
                  className={cn(
                    'flex items-start gap-3 py-4 transition-colors duration-200 hover:bg-page/60 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-brand/15 lg:grid lg:items-center lg:gap-4 lg:py-3.5',
                    ROW,
                  )}
                >
                  <span className="flex min-w-0 flex-1 items-center gap-3">
                    <Avatar name={person.fullName} size="lg" className="size-12 lg:size-10" />
                    <span className="min-w-0">
                      <span className="block truncate text-[17px] font-semibold text-ink lg:text-[15.5px]">
                        {person.fullName}
                      </span>
                      <span className="mt-0.5 block truncate text-[14px] text-muted">
                        {person.jobTitle ?? 'Team member'}
                        <span className="hidden lg:inline">
                          {' '}
                          · {departmentName(person.departmentId)}
                        </span>
                      </span>
                    </span>
                  </span>

                  <span className="hidden truncate text-[14.5px] text-muted lg:block">
                    {departmentName(person.departmentId)}
                  </span>
                  <span className="hidden truncate text-[14.5px] text-muted lg:block">
                    {person.lineManagerId ? 'Assigned' : '—'}
                  </span>
                  <span className="hidden lg:block">
                    <StatusPill status={person.status} />
                  </span>
                  <span className="hidden text-[14px] text-muted lg:block">{dateFor(person)}</span>
                  <ChevronRightIcon aria-hidden className="hidden size-4 shrink-0 text-muted lg:block" />

                  <span className="flex shrink-0 flex-col items-end gap-1.5 lg:hidden">
                    <StatusPill status={person.status} />
                    <span className="text-[13px] text-muted">{dateFor(person)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}

        <div className="hidden items-center justify-between gap-4 border-t border-hairline py-3.5 lg:flex">
          <p className="text-[13px] text-muted">Showing {people.length}</p>
        </div>
      </Panel>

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
