'use client';

import { useState } from 'react';
import { Avatar } from '@/components/ui/avatar';
import { ChevronLeftIcon, ChevronRightIcon } from '@/components/ui/icons';
import { Panel, PanelHeader } from '@/features/overview/components/panel';
import { cn } from '@/lib/utils';
import { LEAVE, TEAM, type LeavePeriod } from '../data';

const WEEKDAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

const pad = (value: number) => String(value).padStart(2, '0');
const isoDate = (year: number, monthIndex: number, day: number) =>
  `${year}-${pad(monthIndex + 1)}-${pad(day)}`;

const parseIso = (iso: string) => {
  const [year, month, day] = iso.split('-').map(Number);
  return { year, monthIndex: month - 1, day };
};

const TODAY = parseIso(LEAVE.today);

function monthLabel(year: number, monthIndex: number) {
  return new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric' }).format(
    new Date(year, monthIndex, 1),
  );
}

function Legend({ showFull }: { showFull?: boolean }) {
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[13.5px] text-muted">
      <span className="inline-flex items-center gap-2">
        <span className="size-3 rounded-[3px] border border-[#f2ddbd] bg-[#fdf1e0]" aria-hidden />
        Someone is off
      </span>
      <span className="inline-flex items-center gap-2">
        <span
          className="size-3.5 rounded-[4px] border-2 border-dashed border-[#d9a350]"
          aria-hidden
        />
        {showFull ? 'Leave waiting for you' : 'Waiting for you'}
      </span>
    </div>
  );
}

function LeavePill({ period }: { period: LeavePeriod }) {
  const approved = period.state === 'approved';
  return (
    <span
      className={cn(
        'inline-flex h-7 shrink-0 items-center rounded-full px-3 text-[13px] font-semibold',
        approved ? 'bg-[#e7f4ee] text-[#0f7b5f]' : 'bg-[#fdf1e0] text-[#a15c00]',
      )}
    >
      {approved ? 'Approved' : 'Waiting for you'}
    </span>
  );
}

export function TeamCalendar() {
  const [cursor, setCursor] = useState({ year: TODAY.year, monthIndex: TODAY.monthIndex });

  const firstWeekday = (new Date(cursor.year, cursor.monthIndex, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(cursor.year, cursor.monthIndex + 1, 0).getDate();
  const blankDays = Array.from({ length: firstWeekday }, (_, i) => i);
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  const monthStart = isoDate(cursor.year, cursor.monthIndex, 1);
  const monthEnd = isoDate(cursor.year, cursor.monthIndex, daysInMonth);
  const visiblePeriods = LEAVE.periods.filter(
    (period) => period.from <= monthEnd && period.to >= monthStart,
  );

  function moveMonth(delta: number) {
    setCursor((current) => {
      const next = new Date(current.year, current.monthIndex + delta, 1);
      return { year: next.getFullYear(), monthIndex: next.getMonth() };
    });
  }

  function leaveOn(day: number) {
    const date = isoDate(cursor.year, cursor.monthIndex, day);
    const periods = visiblePeriods.filter((period) => date >= period.from && date <= period.to);
    return {
      approved: periods.filter((period) => period.state === 'approved').length,
      pending: periods.filter((period) => period.state === 'pending').length,
    };
  }

  const navButton =
    'grid size-8 shrink-0 place-items-center rounded-lg border border-edge bg-surface text-ink transition hover:bg-page active:scale-[0.96] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15';

  const monthNav = (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => moveMonth(-1)}
        aria-label="Previous month"
        className={navButton}
      >
        <ChevronLeftIcon className="size-4" />
      </button>
      <h2
        key={`${cursor.year}-${cursor.monthIndex}`}
        className="min-w-[9.5rem] text-center text-[22px] font-bold tracking-[-0.01em] text-ink lg:min-w-0 lg:text-left lg:text-[24px]"
      >
        {monthLabel(cursor.year, cursor.monthIndex)}
      </h2>
      <button
        type="button"
        onClick={() => moveMonth(1)}
        aria-label="Next month"
        className={navButton}
      >
        <ChevronRightIcon className="size-4" />
      </button>
    </div>
  );

  return (
    <div className="mt-5 lg:mt-6 lg:grid lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start lg:gap-6">
      <div>
        {/* Mobile month header sits above the card. */}
        <div className="mb-3 flex items-center justify-between gap-3 lg:hidden">
          {monthNav}
          <span className="shrink-0 text-[14px] text-muted">{TEAM.members.length} people</span>
        </div>

        <Panel className="mx-0 rounded-[20px] border border-edge bg-surface px-4 py-5 shadow-[0_1px_2px_rgba(16,24,40,0.04),0_2px_6px_rgba(16,24,40,0.05)] lg:px-7 lg:py-6">
          <div className="hidden items-center justify-between gap-3 lg:flex">
            {monthNav}
            <span className="text-[14.5px] text-muted">
              {TEAM.name} · {TEAM.members.length} people
            </span>
          </div>

          <div
            key={`grid-${cursor.year}-${cursor.monthIndex}`}
            className="mt-4 grid animate-fade-in grid-cols-7 gap-1 lg:mt-5 lg:gap-2"
          >
            {WEEKDAYS.map((weekday) => (
              <span
                key={weekday}
                className="pb-1 text-center text-[11.5px] font-semibold tracking-[0.08em] text-muted lg:text-[13px]"
              >
                {weekday}
              </span>
            ))}

            {blankDays.map((blank) => (
              <span key={`blank-${blank}`} aria-hidden className="aspect-square" />
            ))}

            {days.map((day) => {
              const isToday =
                cursor.year === TODAY.year &&
                cursor.monthIndex === TODAY.monthIndex &&
                day === TODAY.day;
              const { approved, pending } = leaveOn(day);
              const busy = !isToday && (approved > 0 || pending > 0);
              const label =
                pending > 0 ? `${pending} pending` : approved > 0 ? `${approved} off` : null;

              return (
                <div
                  key={day}
                  aria-label={`${day} ${monthLabel(cursor.year, cursor.monthIndex)}${label ? `, ${label}` : ''}`}
                  className={cn(
                    'flex aspect-square flex-col items-center justify-center rounded-[12px] lg:rounded-[14px]',
                    isToday && 'border-2 border-ink',
                    !isToday && pending > 0 && 'border-2 border-dashed border-[#d9a350]',
                    !isToday && pending === 0 && approved > 0 && 'bg-[#fdf1e0]',
                  )}
                >
                  <span
                    className={cn(
                      'text-[16px] leading-none lg:text-[17px]',
                      isToday
                        ? 'font-bold text-ink'
                        : busy
                          ? 'font-semibold text-[#8a5a12]'
                          : 'font-semibold text-ink',
                    )}
                  >
                    {day}
                  </span>
                  {label ? (
                    <span className="mt-1 text-[10.5px] font-medium leading-none text-[#a15c00] lg:text-[11.5px]">
                      {label}
                    </span>
                  ) : null}
                </div>
              );
            })}
          </div>

          <div className="mt-5 hidden lg:block">
            <Legend showFull />
          </div>
        </Panel>

        <div className="mt-3 lg:hidden">
          <Legend />
        </div>
      </div>

      {/* Who's off — inset card at every width so its dividers never touch the edges. */}
      <Panel className="mx-0 mt-6 rounded-[20px] border border-edge bg-surface px-4 py-4 shadow-[0_1px_2px_rgba(16,24,40,0.04),0_2px_6px_rgba(16,24,40,0.05)] lg:mt-0 lg:px-6 lg:py-6">
        <h2 className="text-[20px] font-bold text-ink lg:hidden">Who&apos;s off</h2>
        <div className="hidden lg:block">
          <PanelHeader title="Who's off" divider={false} />
        </div>

        {visiblePeriods.length === 0 ? (
          <p className="mt-3 py-6 text-[15px] text-muted">
            No leave booked for the team this month.
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-hairline lg:mt-2">
            {visiblePeriods.map((period) => (
              <li key={period.name} className="flex items-center gap-3.5 py-4">
                <Avatar name={period.name} size="lg" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[17px] font-semibold text-ink lg:text-[16px]">
                    {period.name}
                  </p>
                  <p className="mt-0.5 text-[14.5px] leading-snug text-muted">{period.detail}</p>
                </div>
                <LeavePill period={period} />
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}
