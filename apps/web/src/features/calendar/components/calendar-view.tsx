'use client';

import { useMemo, useState } from 'react';
import { BellIcon, SearchIcon } from '@/components/ui/icons';
import { PageContainer } from '@/components/ui/page-container';
import {
  MAX_MONTH_OFFSET,
  MIN_MONTH_OFFSET,
  buildMonth,
  countStatuses,
  monthAtOffset,
  monthLabel,
  type StatusKey,
} from '../data';
import { CalendarGrid } from './calendar-grid';
import { ComingUp } from './coming-up';
import { MonthSwitcher } from './month-switcher';
import { StatusSummary } from './status-summary';

const UNREAD_NOTIFICATIONS = 3;

export function CalendarView() {
  const [offset, setOffset] = useState(0);
  const [filter, setFilter] = useState<StatusKey | null>(null);
  const [selected, setSelected] = useState<number | null>(null);

  const month = useMemo(() => monthAtOffset(offset), [offset]);
  const cells = useMemo(() => buildMonth(month), [month]);
  const counts = useMemo(() => countStatuses(cells), [cells]);

  function changeMonth(next: number) {
    setSelected(null);
    setOffset(next);
  }

  return (
    // White cards on a grey page: the shell is white below lg, so this screen
    // carries its own backdrop and bleeds it to the edges.
    <div className="-mb-24 min-h-dvh bg-page pb-24 lg:mb-0 lg:min-h-0 lg:bg-transparent lg:pb-0">
      <PageContainer>
        <header className="flex items-center justify-between gap-3 lg:gap-5">
          <div className="flex min-w-0 items-center gap-2.5 lg:gap-6">
            <h1 className="truncate text-[26px] font-bold leading-tight tracking-[-0.02em] text-ink sm:text-[31px] lg:text-[35px]">
              Calendar
            </h1>

            <MonthSwitcher
              label={monthLabel(month)}
              onPrev={() => changeMonth(offset - 1)}
              onNext={() => changeMonth(offset + 1)}
              prevDisabled={offset <= MIN_MONTH_OFFSET}
              nextDisabled={offset >= MAX_MONTH_OFFSET}
            />
          </div>

          <div className="hidden shrink-0 items-center gap-3 lg:flex">
            <div className="relative">
              <SearchIcon className="pointer-events-none absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-muted" />
              <input
                type="search"
                placeholder="Search"
                aria-label="Search"
                className="h-12 w-[320px] rounded-full border border-line bg-surface pl-11 pr-4 text-[15px] text-ink outline-none transition placeholder:text-muted focus:border-brand focus:ring-4 focus:ring-brand/10"
              />
            </div>

            <button
              type="button"
              aria-label={`Notifications, ${UNREAD_NOTIFICATIONS} unread`}
              className="relative grid size-11 shrink-0 place-items-center rounded-xl border border-edge bg-surface text-ink transition hover:bg-page focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15"
            >
              <BellIcon className="size-[19px]" />
              <span className="absolute -right-1.5 -top-1.5 grid size-[22px] place-items-center rounded-full bg-danger-ink text-[11px] font-bold text-white ring-2 ring-page">
                {UNREAD_NOTIFICATIONS}
              </span>
            </button>
          </div>
        </header>

        <div className="mt-5 flex flex-col gap-5 lg:mt-6 lg:grid lg:grid-cols-[minmax(0,1fr)_404px] lg:items-start lg:gap-7">
          <div className="contents lg:block">
            <CalendarGrid
              month={month}
              cells={cells}
              filter={filter}
              selected={selected}
              onSelect={(day) => {
                setFilter(null);
                setSelected((current) => (current === day ? null : day));
              }}
              onClear={() => {
                setFilter(null);
                setSelected(null);
              }}
              className="order-2 animate-fade-up wh-delay-2"
            />
          </div>

          <div className="contents lg:block lg:space-y-7">
            <StatusSummary
              counts={counts}
              active={filter}
              onToggle={(key) => {
                setSelected(null);
                setFilter((current) => (current === key ? null : key));
              }}
              className="order-1 animate-fade-up wh-delay-1"
            />

            <ComingUp className="order-3 animate-fade-up wh-delay-3" />
          </div>
        </div>
      </PageContainer>
    </div>
  );
}
