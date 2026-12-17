'use client';

import { CheckIcon } from '@/components/ui/icons';
import { useAttendanceCalendar } from '@/features/attendance/hooks/use-attendance';
import { cn } from '@/lib/utils';
import { Panel, PanelHeader } from './panel';

const DAY_LABEL = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const COUNTED: Record<string, boolean> = { IN_OFFICE: true, REMOTE: true };

function isoDay(date: Date) {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function WeekCard({ className }: { className?: string }) {
  const today = new Date();
  const month = isoDay(today).slice(0, 7);
  const calendar = useAttendanceCalendar(month);

  const todayIso = isoDay(today);
  const mondayOffset = (today.getDay() + 6) % 7;

  // Monday-to-today, so the strip always ends on the current day.
  const days = Array.from({ length: mondayOffset + 1 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (mondayOffset - index));
    const iso = isoDay(date);
    const status = calendar.data?.days.find((day) => day.day === iso)?.status;

    return {
      iso,
      label: iso === todayIso ? 'Today' : `${DAY_LABEL[date.getDay()]} ${date.getDate()}`,
      done: Boolean(status && COUNTED[status]),
      isToday: iso === todayIso,
    };
  });

  const streak = days.filter((day) => day.done).length;

  return (
    <Panel className={cn('p-5 lg:p-7', className)}>
      <PanelHeader title="Your week" divider={false} />

      <ul className="mt-5 flex items-start justify-between gap-1.5">
        {days.map(({ iso, label, done, isToday }, index) => (
          <li key={iso} className="flex flex-1 flex-col items-center gap-2.5">
            <span
              style={{ animationDelay: `${index * 60}ms` }}
              className={cn(
                'grid size-13 animate-pop place-items-center rounded-full',
                done && 'bg-brand text-white',
                !done && 'border-2 border-dashed border-brand/60',
              )}
              aria-hidden
            >
              {done ? <CheckIcon className="size-5.5" /> : null}
            </span>
            <span
              className={cn(
                'text-center text-[13px] leading-tight',
                isToday ? 'font-bold text-ink' : 'text-muted',
              )}
            >
              {label}
            </span>
          </li>
        ))}
      </ul>

      <p className="mt-6 text-sm text-muted">
        {streak > 0
          ? `${streak} day${streak === 1 ? '' : 's'} clocked in this week.`
          : 'Clock in to start your week.'}
      </p>
    </Panel>
  );
}
