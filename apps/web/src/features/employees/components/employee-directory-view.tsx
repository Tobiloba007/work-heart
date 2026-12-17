'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Avatar } from '@/components/ui/avatar';
import { ChevronRightIcon, SearchIcon } from '@/components/ui/icons';
import { PageContainer } from '@/components/ui/page-container';
import { Panel } from '@/features/overview/components/panel';
import { useDepartments, useDirectory } from '@/features/people/hooks/use-people';
import { cn } from '@/lib/utils';

const CARD =
  'mx-0 rounded-[20px] border border-edge bg-surface shadow-[0_1px_2px_rgba(16,24,40,0.04),0_2px_6px_rgba(16,24,40,0.05)]';

export function EmployeeDirectoryView() {
  const [query, setQuery] = useState('');
  const directory = useDirectory({ q: query.trim() || undefined, limit: 100 });
  const departments = useDepartments();

  const people = directory.data?.items ?? [];
  const departmentName = (id?: string) =>
    departments.data?.find((department) => department.id === id)?.name ?? '';

  return (
    <PageContainer>
      <h1 className="text-[30px] font-bold leading-tight tracking-[-0.02em] text-ink sm:text-[34px] xl:text-[38px]">
        People
      </h1>
      <p className="mt-2 text-[14.5px] text-muted xl:text-[15.5px]">
        {directory.isLoading
          ? 'Loading the directory…'
          : `${people.length} ${people.length === 1 ? 'colleague' : 'colleagues'}`}
      </p>

      <label className="mt-5 flex h-11 items-center gap-2.5 rounded-xl border border-edge bg-surface px-3.5 focus-within:ring-4 focus-within:ring-brand/15 sm:h-12 xl:mt-6 xl:h-12 xl:w-[360px]">
        <SearchIcon className="size-[18px] shrink-0 text-muted" />
        <span className="sr-only">Search people</span>
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by name or role"
          className="h-full w-full bg-transparent text-[15px] text-ink placeholder:text-muted focus:outline-none"
        />
      </label>

      <Panel className={cn(CARD, 'mt-4 animate-fade-up px-4 py-2 xl:mt-5 xl:px-6')}>
        {directory.isLoading ? (
          <div className="space-y-4 py-4 motion-safe:animate-pulse" aria-hidden>
            <div className="h-11 rounded-xl bg-[#ececea]" />
            <div className="h-11 rounded-xl bg-[#ececea]" />
            <div className="h-11 rounded-xl bg-[#ececea]" />
          </div>
        ) : (
          <ul className="divide-y divide-hairline">
            {people.map((person) => (
              <li key={person.id}>
                <Link
                  href={`/employees/${person.id}`}
                  aria-label={`View ${person.fullName}`}
                  className="flex items-center gap-3 py-3.5 transition-colors hover:bg-page/60 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-brand/15 xl:py-4"
                >
                  <Avatar name={person.fullName} size="lg" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15.5px] font-semibold text-ink xl:text-[16px]">
                      {person.fullName}
                    </span>
                    <span className="mt-0.5 block truncate text-[13.5px] text-muted xl:text-[14px]">
                      {[person.jobTitle, departmentName(person.departmentId)]
                        .filter(Boolean)
                        .join(' · ')}
                    </span>
                  </span>
                  <span className="hidden shrink-0 text-[14.5px] text-muted xl:block">
                    {person.email}
                  </span>
                  <ChevronRightIcon aria-hidden className="size-4 shrink-0 text-muted" />
                </Link>
              </li>
            ))}
          </ul>
        )}

        {!directory.isLoading && people.length === 0 ? (
          <p className="py-10 text-center text-[15px] text-muted">
            {query ? `No one matches “${query}”.` : 'No colleagues in the directory yet.'}
          </p>
        ) : null}
      </Panel>
    </PageContainer>
  );
}
