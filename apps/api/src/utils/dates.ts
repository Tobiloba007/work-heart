export const DAY_MS = 24 * 60 * 60 * 1000;

export function toIsoDate(value: Date | string): string {
  const date = typeof value === 'string' ? new Date(value) : value;
  return date.toISOString().slice(0, 10);
}

export function parseIsoDate(value: string): Date {
  return new Date(`${value}T00:00:00.000Z`);
}

export function startOfDay(value: Date | string): Date {
  const date = typeof value === 'string' ? new Date(value) : new Date(value);
  date.setUTCHours(0, 0, 0, 0);
  return date;
}

export function endOfDay(value: Date | string): Date {
  const date = startOfDay(value);
  date.setUTCHours(23, 59, 59, 999);
  return date;
}

export function addDays(value: Date | string, days: number): Date {
  const date = new Date(value);
  date.setUTCDate(date.getUTCDate() + days);
  return date;
}

export function addMinutes(value: Date | string, minutes: number): Date {
  return new Date(new Date(value).getTime() + minutes * 60_000);
}

export function isWeekend(value: Date | string): boolean {
  const day = new Date(value).getUTCDay();
  return day === 0 || day === 6;
}

export function monthRange(month: string): { start: Date; end: Date } {
  const [year, monthNumber] = month.split('-').map(Number);
  const start = new Date(Date.UTC(year, monthNumber - 1, 1));
  const end = new Date(Date.UTC(year, monthNumber, 0, 23, 59, 59, 999));
  return { start, end };
}

export function eachDay(start: Date, end: Date): Date[] {
  const days: Date[] = [];
  for (let cursor = startOfDay(start); cursor <= end; cursor = addDays(cursor, 1)) {
    days.push(new Date(cursor));
  }
  return days;
}

/**
 * Working days between two dates inclusive, Monday–Friday, excluding the
 * supplied holiday/closure set. Half days are handled by the caller.
 */
export function workingDaysBetween(
  start: Date | string,
  end: Date | string,
  holidays: Set<string> = new Set(),
): number {
  let count = 0;
  for (const day of eachDay(startOfDay(start), startOfDay(end))) {
    const iso = toIsoDate(day);
    if (!isWeekend(day) && !holidays.has(iso)) count += 1;
  }
  return count;
}

export function isWorkingDay(value: Date | string, holidays: Set<string> = new Set()): boolean {
  return !isWeekend(value) && !holidays.has(toIsoDate(value));
}

export function lastWorkingDayOfMonth(month: string, holidays: Set<string> = new Set()): string {
  const { end } = monthRange(month);
  let cursor = startOfDay(end);
  while (!isWorkingDay(cursor, holidays)) cursor = addDays(cursor, -1);
  return toIsoDate(cursor);
}

export function previousWorkingDay(value: Date | string, holidays: Set<string> = new Set()): string {
  let cursor = addDays(startOfDay(value), -1);
  while (!isWorkingDay(cursor, holidays)) cursor = addDays(cursor, -1);
  return toIsoDate(cursor);
}

export function isSameDay(a: Date | string, b: Date | string): boolean {
  return toIsoDate(a) === toIsoDate(b);
}

export function minutesSinceMidnight(value: Date): number {
  return value.getUTCHours() * 60 + value.getUTCMinutes();
}

export function timeToMinutes(value: string): number {
  const [hours, minutes] = value.split(':').map(Number);
  return hours * 60 + minutes;
}
