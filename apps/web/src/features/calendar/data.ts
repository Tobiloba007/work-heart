/**
 * Placeholder content for the Calendar screen. Every value here is replaced by a
 * React Query hook once the M3 endpoints exist — nothing below is business logic.
 */

export type StatusKey = 'office' | 'remote' | 'leave' | 'closed';

export type Status = {
  key: StatusKey;
  label: string;
  /** Day-cell tint. */
  cell: string;
  /** The little dot under the date. */
  dot: string;
  /** Accent along the top edge of the summary card. */
  accent: string;
  /** Ring drawn around a day when this status is the active filter. */
  ring: string;
};

export const STATUSES: Status[] = [
  {
    key: 'office',
    label: 'Office',
    cell: 'bg-[#e4f2ee]',
    dot: 'bg-[#0f766e]',
    accent: 'border-t-[3px] border-t-[#0f766e]',
    ring: 'ring-[#0f766e]',
  },
  {
    key: 'remote',
    label: 'Remote',
    cell: 'bg-[#e8ecfd]',
    dot: 'bg-[#4f5bd5]',
    accent: 'border-t-[3px] border-t-[#3b5bdb]',
    ring: 'ring-[#3b5bdb]',
  },
  {
    key: 'leave',
    label: 'Leave',
    cell: 'bg-[#fdefdb]',
    dot: 'bg-[#b45309]',
    accent: 'border-t-[3px] border-t-[#c2760a]',
    ring: 'ring-[#c2760a]',
  },
  {
    key: 'closed',
    label: 'Closed',
    cell: 'bg-[#fdeaea]',
    dot: 'bg-[#dc2626]',
    accent: 'border-t-[3px] border-t-[#c0392b]',
    ring: 'ring-[#c0392b]',
  },
];

export const STATUS_BY_KEY = Object.fromEntries(STATUSES.map((status) => [status.key, status])) as Record<
  StatusKey,
  Status
>;

export type Month = { year: number; month: number };

export type CalendarDay = {
  day: number;
  status: StatusKey | null;
  isToday: boolean;
};

export type CalendarCell = CalendarDay | null;

export const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export const SHORT_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

/** Monday-first, matching the PRD mock. */
export const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const SHORT_WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** The demo date every placeholder screen agrees on. */
export const TODAY = { year: 2026, month: 10, day: 9 };

/** November 2026 is the month the design mock pins down day by day. */
const NOVEMBER_2026: Record<number, StatusKey> = {
  2: 'office',
  3: 'office',
  4: 'remote',
  5: 'office',
  6: 'office',
  9: 'office',
  10: 'office',
  11: 'remote',
  12: 'office',
  13: 'closed',
  16: 'leave',
  17: 'leave',
  18: 'leave',
  19: 'leave',
  20: 'leave',
  23: 'leave',
  24: 'leave',
  25: 'office',
  26: 'remote',
  27: 'closed',
  30: 'closed',
};

export const MIN_MONTH_OFFSET = -11;
export const MAX_MONTH_OFFSET = 12;

export function monthLabel({ year, month }: Month): string {
  return `${MONTH_NAMES[month]} ${year}`;
}

export function monthAtOffset(offset: number): Month {
  const index = TODAY.month + offset;

  return {
    year: TODAY.year + Math.floor(index / 12),
    month: ((index % 12) + 12) % 12,
  };
}

/**
 * Any month other than the pinned one gets a stable, plausible office/remote
 * pattern so the month switcher never lands on an empty grid.
 */
function fallbackStatus(month: Month, day: number): StatusKey | null {
  const weekday = new Date(month.year, month.month, day).getDay();
  if (weekday === 0 || weekday === 6) return null;

  const seed = (month.year * 37 + month.month * 53 + day * 7) % 100;
  return seed < 64 ? 'office' : 'remote';
}

export function statusFor(month: Month, day: number): StatusKey | null {
  if (month.year === TODAY.year && month.month === TODAY.month) {
    return NOVEMBER_2026[day] ?? null;
  }

  return fallbackStatus(month, day);
}

export function buildMonth(month: Month): CalendarCell[] {
  const leading = (new Date(month.year, month.month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(month.year, month.month + 1, 0).getDate();

  const cells: CalendarCell[] = Array.from({ length: leading }, () => null);

  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push({
      day,
      status: statusFor(month, day),
      isToday:
        month.year === TODAY.year && month.month === TODAY.month && day === TODAY.day,
    });
  }

  while (cells.length % 7 !== 0) cells.push(null);

  return cells;
}

export function countStatuses(cells: CalendarCell[]): Record<StatusKey, number> {
  const counts: Record<StatusKey, number> = { office: 0, remote: 0, leave: 0, closed: 0 };

  for (const cell of cells) {
    if (cell?.status) counts[cell.status] += 1;
  }

  return counts;
}

export type CalendarEvent = {
  id: string;
  weekday: string;
  day: number;
  title: string;
  meta: string;
  pill: string;
  tone: 'brand' | 'warm' | 'danger';
};

export const COMING_UP: CalendarEvent[] = [
  {
    id: 'birthday',
    weekday: 'Today',
    day: 9,
    title: "Tunde's birthday",
    meta: 'Software Engineer · Engineering',
    pill: 'Today',
    tone: 'brand',
  },
  {
    id: 'retreat',
    weekday: 'Fri',
    day: 13,
    title: 'Office closed: staff retreat',
    meta: 'Company-wide',
    pill: 'Closed',
    tone: 'danger',
  },
  {
    id: 'leave',
    weekday: 'Mon',
    day: 16,
    title: 'Annual leave',
    meta: '16 to 24 Nov · 7 days',
    pill: 'Leave',
    tone: 'warm',
  },
];

export function eventFor(month: Month, day: number): CalendarEvent | null {
  if (month.year !== TODAY.year || month.month !== TODAY.month) return null;

  return COMING_UP.find((event) => event.day === day) ?? null;
}

/** The one-liner under the grid when a status is filtered. */
export function filterSummary(status: StatusKey, count: number): string {
  const days = count === 1 ? 'day' : 'days';

  switch (status) {
    case 'office':
      return `${count} ${days} in the office this month`;
    case 'remote':
      return `${count} remote ${days} this month`;
    case 'leave':
      return `${count} ${days} of leave this month`;
    case 'closed':
      return `${count} closed ${days} this month`;
  }
}

export function weekdayLabel(month: Month, day: number): string {
  return SHORT_WEEKDAYS[new Date(month.year, month.month, day).getDay()];
}

export function dateLabel(month: Month, day: number): string {
  return `${weekdayLabel(month, day)} ${day} ${SHORT_MONTHS[month.month]}`;
}
