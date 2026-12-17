'use client';

import { PinIcon } from '@/components/ui/icons';
import { useClockIn, useClockOut } from '@/features/attendance/hooks/use-attendance';
import { cn } from '@/lib/utils';
import type { AttendanceEvent, Streak } from '@/lib/api-types';
import { Panel, Pill } from './panel';

const clockButton =
  'h-14 rounded-xl bg-brand px-8 text-[16px] font-semibold text-white transition-all duration-200 ease-out hover:bg-brand-hover hover:shadow-[0_6px_18px_-8px_rgba(15,118,110,0.6)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/25 disabled:cursor-not-allowed disabled:opacity-60 lg:h-15 lg:px-12 lg:text-[17px]';

const timeFormat = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
});

function lastEvent(events: AttendanceEvent[], kind: AttendanceEvent['kind']) {
  return [...events].reverse().find((event) => event.kind === kind);
}

export function ClockCard({
  className,
  events = [],
  clockedIn = false,
  streak,
}: {
  className?: string;
  events?: AttendanceEvent[];
  clockedIn?: boolean;
  streak?: Streak;
}) {
  const clockIn = useClockIn();
  const clockOut = useClockOut();
  const pending = clockIn.isPending || clockOut.isPending;

  const now = new Date();
  const lastIn = lastEvent(events, 'CLOCK_IN');
  const lastOut = lastEvent(events, 'CLOCK_OUT');

  const status = clockedIn
    ? lastIn
      ? `Clocked in at ${timeFormat.format(new Date(lastIn.occurredAt))}`
      : 'Clocked in'
    : lastOut
      ? `Clocked out at ${timeFormat.format(new Date(lastOut.occurredAt))}`
      : 'Not clocked in';

  const streakLabel = streak?.currentStreak
    ? `${streak.currentStreak}-day on-time streak`
    : 'No streak yet';

  const location = lastIn?.workMode === 'remote' ? "You're working remotely" : "You're at the office";
  const locationDetail =
    lastIn?.locationCheck === 'PASSED'
      ? 'Location verified · within 100 m'
      : lastIn?.locationCheck === 'FAILED'
        ? 'Location could not be verified'
        : 'Location check not required';

  function toggle() {
    if (pending) return;
    if (clockedIn) clockOut.mutate({});
    else clockIn.mutate({});
  }

  return (
    <Panel className={cn('p-5 lg:p-7', className)}>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[46px] font-bold leading-none tracking-[-0.03em] text-ink tabular-nums sm:text-[52px] lg:text-[64px]">
            {timeFormat.format(now)}
          </p>
          <p className="mt-3 text-[16px] text-muted">{dateFormat.format(now)}</p>
          <p key={streakLabel} className="mt-1.5 animate-pop text-[16px] font-semibold text-[#b45309]">
            🔥 {streakLabel}
          </p>
        </div>

        <div className="sm:hidden">
          <Pill key={status} tone={clockedIn ? 'brand' : 'danger'} className="animate-pop">
            {status}
          </Pill>
        </div>

        <div className="hidden shrink-0 flex-col items-end gap-3 sm:flex">
          <Pill key={status} tone={clockedIn ? 'brand' : 'danger'} className="animate-pop">
            {status}
          </Pill>
          <button
            type="button"
            onClick={toggle}
            aria-pressed={clockedIn}
            disabled={pending}
            className={clockButton}
          >
            {pending ? 'Saving…' : clockedIn ? 'Clock out' : 'Clock in'}
          </button>
        </div>
      </div>

      <button
        type="button"
        onClick={toggle}
        aria-pressed={clockedIn}
        disabled={pending}
        className={cn(clockButton, 'mt-4 w-full sm:hidden')}
      >
        {pending ? 'Saving…' : clockedIn ? 'Clock out' : 'Clock in'}
      </button>

      <p role="status" aria-live="polite" className="sr-only">
        {clockIn.isError || clockOut.isError ? 'Could not save your clock event. Try again.' : status}
      </p>

      <div className="mt-5 flex items-center gap-3 border-t border-hairline pt-5">
        <span className="grid size-[52px] shrink-0 place-items-center rounded-full bg-brand-tint">
          <PinIcon className="size-[23px] text-brand" />
        </span>
        <div className="min-w-0">
          <p className="text-[16px] font-semibold text-ink">{location}</p>
          <p className="text-[15px] text-muted">{locationDetail}</p>
        </div>
      </div>
    </Panel>
  );
}
