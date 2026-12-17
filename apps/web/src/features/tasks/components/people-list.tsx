'use client';

import { useMemo, useState } from 'react';
import { Avatar } from '@/components/ui/avatar';
import { SearchIcon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';
import { TASK_PEOPLE } from '../data';

export function PeopleList({
  heading = false,
  className,
}: {
  heading?: boolean;
  className?: string;
}) {
  const [query, setQuery] = useState('');
  const term = query.trim().toLowerCase();

  const people = useMemo(
    () =>
      TASK_PEOPLE.filter((person) =>
        `${person.name} ${person.role} ${person.team}`.toLowerCase().includes(term),
      ),
    [term],
  );

  return (
    <div className={className}>
      <label className="relative block">
        <SearchIcon className="pointer-events-none absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-muted" />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search people"
          aria-label="Search people"
          className="h-12 w-full rounded-xl border border-line bg-surface pl-11 pr-4 text-[15px] text-ink outline-none transition placeholder:text-muted focus:border-brand focus:ring-4 focus:ring-brand/10"
        />
      </label>

      {heading ? (
        <div className="mt-4 flex items-center justify-between gap-3">
          <h2 className="text-[16px] font-bold text-ink">Everyone on this task</h2>
          <span className="text-[15px] text-muted">{TASK_PEOPLE.length} people</span>
        </div>
      ) : null}

      <ul className="mt-1 divide-y divide-hairline">
        {people.map((person) => (
          <li
 key={person.name}
 className="group -mx-2 flex items-center gap-3 rounded-lg px-2 py-3 transition-colors duration-200 hover:bg-page/60"
>
            <Avatar name={person.name} size="md" className="ring-0" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[16px] font-semibold text-ink">
                {person.name}
                {person.you ? <span className="font-medium text-muted"> (you)</span> : null}
              </p>
              <p className="truncate text-[14px] text-muted">
                {person.role} · {person.team}
              </p>
            </div>
            {person.assignedBy ? (
              <span className="shrink-0 rounded-full bg-brand-tint px-3 py-1.5 text-[13px] font-semibold text-brand-dark">
                Assigned by
              </span>
            ) : null}
          </li>
        ))}
      </ul>

      {people.length === 0 ? (
        <p className="animate-fade-in py-6 text-center text-[15px] text-muted">
 No one matches “{query.trim()}”.
 </p>
      ) : null}
    </div>
  );
}
