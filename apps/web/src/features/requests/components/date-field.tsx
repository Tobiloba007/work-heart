'use client';

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import { CalendarIcon, ChevronRightIcon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

const MONTHS = [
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

// Monday-first, matching the Calendar screen.
const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

// The demo's fixed "today"; real dates arrive with the M3 endpoints.
const TODAY = new Date(2026, 10, 9);

const POPOVER_WIDTH = 306;
const POPOVER_HEIGHT = 352;

function toISO(date: Date): string {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function parseISO(iso: string): Date {
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(year, month - 1, day);
}

function formatISO(iso: string, numeric = false): string {
  const [year, month, day] = iso.split('-');
  return numeric ? `${day}/${month}/${year}` : `${day} ${MONTHS[Number(month) - 1]?.slice(0, 3)} ${year}`;
}

function sameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

/** 42 cells so the popover keeps one height from month to month. */
function buildDays(view: Date): Date[] {
  const first = new Date(view.getFullYear(), view.getMonth(), 1);
  const lead = (first.getDay() + 6) % 7;
  const start = new Date(first);
  start.setDate(1 - lead);

  return Array.from({ length: 42 }, (_, index) => {
    const day = new Date(start);
    day.setDate(start.getDate() + index);
    return day;
  });
}

export function DateField({
  id,
  label,
  value,
  other,
  align = 'start',
  displayFormat = 'long',
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  /** The far end of the range, tinted between the two dates as a hint. */
  other?: string;
  align?: 'start' | 'end';
  displayFormat?: 'long' | 'numeric';
  onChange: (iso: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [view, setView] = useState(() => {
    const anchor = value ? parseISO(value) : TODAY;
    return new Date(anchor.getFullYear(), anchor.getMonth(), 1);
  });
  const [cursor, setCursor] = useState(value || toISO(TODAY));
  const [coords, setCoords] = useState<{
    top: number;
    left: number;
    maxHeight: number;
  } | null>(null);

  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  const days = useMemo(() => buildDays(view), [view]);

  // A soft tint across the rest of the range, so both fields read as one pick.
  const [rangeStart, rangeEnd] = useMemo<[string | null, string | null]>(() => {
    if (!value || !other) return [null, null];
    return value < other ? [value, other] : [other, value];
  }, [value, other]);

  // Anchored to the trigger but portalled, so the dialog's clipping and
  // scrolling can't cut the calendar off.
  useEffect(() => {
    if (!open) return;

    function place() {
      const rect = triggerRef.current?.getBoundingClientRect();
      if (!rect) return;

      const gutter = 12;
      // Short landscape viewports can't hold the full calendar, so it shrinks
      // and scrolls rather than hanging off the bottom of the screen.
      const height = Math.min(POPOVER_HEIGHT, window.innerHeight - gutter * 2);
      const below = window.innerHeight - rect.bottom;
      const above = rect.top;
      const openUp = below < height + 16 && above > below;

      let left = align === 'end' ? rect.right - POPOVER_WIDTH : rect.left;
      left = Math.min(Math.max(gutter, left), window.innerWidth - POPOVER_WIDTH - gutter);

      const top = openUp ? rect.top - height - 8 : rect.bottom + 8;

      setCoords({
        top: Math.max(gutter, Math.min(top, window.innerHeight - height - gutter)),
        left,
        maxHeight: height,
      });
    }

    place();
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);

    return () => {
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place, true);
    };
  }, [open, align]);

  useEffect(() => {
    if (!open) return;

    function onPointerDown(event: MouseEvent) {
      const target = event.target as Node;
      if (rootRef.current?.contains(target) || popoverRef.current?.contains(target)) return;
      setOpen(false);
    }

    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, [open]);

  // Roving focus: only the cursor day is tabbable, arrows move it.
  useEffect(() => {
    if (!open || !coords) return;
    gridRef.current?.querySelector<HTMLButtonElement>('[data-cursor="true"]')?.focus();
  }, [open, coords, cursor, view]);

  function openPicker() {
    const anchor = value ? parseISO(value) : TODAY;
    setView(new Date(anchor.getFullYear(), anchor.getMonth(), 1));
    setCursor(value || toISO(TODAY));
    setCoords(null);
    setOpen(true);
  }

  function select(iso: string) {
    onChange(iso);
    setOpen(false);
    triggerRef.current?.focus();
  }

  function shiftView(months: number) {
    const next = new Date(view.getFullYear(), view.getMonth() + months, 1);
    setView(next);
    setCursor(toISO(next));
  }

  function moveCursor(days: number) {
    const next = parseISO(cursor);
    next.setDate(next.getDate() + days);
    setCursor(toISO(next));

    if (next.getMonth() !== view.getMonth() || next.getFullYear() !== view.getFullYear()) {
      setView(new Date(next.getFullYear(), next.getMonth(), 1));
    }
  }

  function onGridKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const step: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -7,
      ArrowDown: 7,
    };

    if (event.key === 'Escape') {
      // Close the picker only — the dialog behind it stays open.
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
      triggerRef.current?.focus();
      return;
    }

    // Anything that isn't a day (month arrows, "Today") keeps native keys.
    if (!(event.target as HTMLElement).dataset.day) return;

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      select(cursor);
      return;
    }

    if (step[event.key] !== undefined) {
      event.preventDefault();
      moveCursor(step[event.key]);
    }
  }

  return (
    <div ref={rootRef} className="relative">
      <label htmlFor={id} className="text-[14.5px] font-semibold text-ink">
        {label}
      </label>

      <button
        ref={triggerRef}
        id={id}
        type="button"
        onClick={() => (open ? setOpen(false) : openPicker())}
        aria-haspopup="dialog"
        aria-expanded={open}
        className={cn(
          'mt-2 flex h-[52px] w-full items-center justify-between gap-2 rounded-[12px] border bg-surface pl-4 pr-3.5 text-left text-[15px] transition',
          'focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/10',
          open ? 'border-brand ring-4 ring-brand/10' : 'border-edge hover:border-[#d8dce3]',
          value ? 'font-medium text-ink' : 'text-muted',
        )}
      >
        <span className="truncate">
          {value ? formatISO(value, displayFormat === 'numeric') : 'Pick a date'}
        </span>
        <CalendarIcon className="size-[18px] shrink-0 text-ink/75" />
      </button>

      {open && coords
        ? createPortal(
            <div
              ref={popoverRef}
              role="dialog"
              aria-label={label}
              onKeyDown={onGridKeyDown}
              style={{
                top: coords.top,
                left: coords.left,
                width: POPOVER_WIDTH,
                maxHeight: coords.maxHeight,
              }}
              className={cn(
                'fixed z-[60] animate-popover overflow-y-auto overscroll-contain rounded-[16px] border border-edge bg-surface p-3.5',
                'shadow-[0_18px_44px_rgba(16,24,40,0.16)]',
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <p aria-live="polite" className="text-[14px] font-bold tracking-[-0.01em] text-ink">
                  {MONTHS[view.getMonth()]} {view.getFullYear()}
                </p>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => shiftView(-1)}
                    aria-label="Previous month"
                    className="grid size-8 place-items-center rounded-[10px] text-ink transition hover:bg-page focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
                  >
                    <ChevronRightIcon className="size-4 rotate-180" />
                  </button>
                  <button
                    type="button"
                    onClick={() => shiftView(1)}
                    aria-label="Next month"
                    className="grid size-8 place-items-center rounded-[10px] text-ink transition hover:bg-page focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
                  >
                    <ChevronRightIcon className="size-4" />
                  </button>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-7">
                {WEEKDAYS.map((day, index) => (
                  <span
                    key={`${day}-${index}`}
                    aria-hidden
                    className="pb-1.5 text-center text-[11px] font-semibold uppercase tracking-wide text-muted"
                  >
                    {day}
                  </span>
                ))}
              </div>

              <div ref={gridRef} className="grid grid-cols-7 gap-y-0.5">
                {days.map((day) => {
                  const iso = toISO(day);
                  const inMonth = day.getMonth() === view.getMonth();
                  const isSelected = value === iso;
                  const isToday = sameDay(day, TODAY);
                  const withinRange =
                    rangeStart !== null &&
                    rangeEnd !== null &&
                    iso > rangeStart &&
                    iso < rangeEnd;

                  return (
                    <button
                      key={iso}
                      type="button"
                      data-day
                      data-cursor={cursor === iso}
                      tabIndex={cursor === iso ? 0 : -1}
                      aria-label={day.toLocaleDateString('en-GB', {
                        weekday: 'long',
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })}
                      aria-current={isToday ? 'date' : undefined}
                      aria-pressed={isSelected}
                      onClick={() => select(iso)}
                      className={cn(
                        'mx-auto grid size-[34px] place-items-center rounded-[10px] text-[13.5px] transition-colors duration-150',
                        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/45',
                        isSelected
                          ? 'animate-pop bg-brand font-semibold text-white shadow-[0_2px_6px_rgba(15,118,110,0.35)]'
                          : withinRange
                            ? 'bg-brand-tint font-medium text-brand-dark'
                            : inMonth
                              ? 'text-ink hover:bg-page'
                              : 'text-muted/45 hover:bg-page',
                        isToday &&
                          !isSelected &&
                          'font-semibold text-brand-dark ring-1 ring-inset ring-brand/35',
                      )}
                    >
                      {day.getDate()}
                    </button>
                  );
                })}
              </div>

              <div className="mt-2.5 flex items-center justify-between border-t border-hairline pt-2.5">
                <button
                  type="button"
                  onClick={() => select(toISO(TODAY))}
                  className="rounded-[8px] px-1.5 py-1 text-[12.5px] font-semibold text-brand transition hover:text-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
                >
                  Today
                </button>
                <p className="text-[12px] text-muted">
                  {rangeStart && rangeEnd
                    ? `${formatISO(rangeStart)} – ${formatISO(rangeEnd)}`
                    : 'Pick a day'}
                </p>
              </div>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
