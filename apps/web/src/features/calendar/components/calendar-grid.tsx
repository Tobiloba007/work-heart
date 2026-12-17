import { cn } from '@/lib/utils';
import {
  STATUS_BY_KEY,
  WEEKDAYS,
  dateLabel,
  eventFor,
  filterSummary,
  type CalendarCell,
  type Month,
  type StatusKey,
} from '../data';

export function CalendarGrid({
  month,
  cells,
  filter,
  selected,
  onSelect,
  onClear,
  className,
}: {
  month: Month;
  cells: CalendarCell[];
  filter: StatusKey | null;
  selected: number | null;
  onSelect: (day: number) => void;
  onClear: () => void;
  className?: string;
}) {
  const selectedCell = cells.find((cell) => cell?.day === selected) ?? null;
  const selectedEvent = selectedCell ? eventFor(month, selectedCell.day) : null;
  const matchCount = filter ? cells.filter((cell) => cell?.status === filter).length : 0;

  return (
    <section
      className={cn('rounded-[18px] border border-edge bg-surface p-4 sm:p-5 lg:p-7', className)}
    >
      <div className="grid grid-cols-7 gap-x-1">
        {WEEKDAYS.map((weekday) => (
          <span
            key={weekday}
            className="pb-2 pl-1 text-[10px] font-semibold uppercase tracking-[0.05em] text-muted lg:text-[12px]"
          >
            {weekday}
          </span>
        ))}
      </div>

      <div
        key={`${month.year}-${month.month}`}
        className="grid grid-cols-7 gap-x-1 gap-y-1.5 lg:gap-y-2.5"
      >
        {cells.map((cell, index) => {
          if (!cell) {
            return <span key={`blank-${index}`} aria-hidden />;
          }

          const status = cell.status ? STATUS_BY_KEY[cell.status] : null;
          const isSelected = cell.day === selected;
          const dimmed = filter !== null && cell.status !== filter;
          const highlighted = filter !== null && cell.status === filter;
          const spokenStatus = status ? `${status.label} day` : 'no status';

          return (
            <button
              key={cell.day}
              type="button"
              onClick={() => onSelect(cell.day)}
              aria-pressed={isSelected}
              aria-label={`${dateLabel(month, cell.day)}, ${spokenStatus}`}
              style={{ animationDelay: `${Math.min(index * 8, 160)}ms` }}
              className={cn(
                'flex aspect-square animate-pop flex-col rounded-[12px] p-1.5 transition duration-200 lg:rounded-[18px] lg:p-3',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50',
                status ? 'items-start' : 'items-end bg-transparent',
                status?.cell,
                !status && 'hover:bg-page',
                status && 'hover:brightness-[0.97]',
                cell.isToday && 'bg-surface ring-2 ring-ink',
                isSelected && !cell.isToday && 'ring-2 ring-brand',
                highlighted && !cell.isToday && status && `ring-2 ${status.ring}`,
                dimmed && 'opacity-25',
              )}
            >
              <span
                className={cn(
                  'text-[12px] font-semibold leading-none lg:text-[15px]',
                  status ? 'text-ink' : 'text-muted',
                )}
              >
                {cell.day}
              </span>

              {status ? (
                <span
                  className={cn(
                    'mt-1.5 size-[6px] rounded-full lg:mt-2.5 lg:size-[7px]',
                    status.dot,
                  )}
                  aria-hidden
                />
              ) : null}
            </button>
          );
        })}
      </div>

      <div className="mt-5">
        {filter ? (
          <div key={filter} className="animate-fade-in">
            <p role="status" className="text-[15px] font-bold text-ink lg:text-[16px]">
              {filterSummary(filter, matchCount)}
            </p>

            <button
              type="button"
              onClick={onClear}
              className="-ml-1 mt-2.5 rounded-full px-1 py-0.5 text-[13px] font-semibold text-brand transition hover:text-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 lg:text-[14px]"
            >
              Show all days
            </button>
          </div>
        ) : selectedCell ? (
          <div className="flex animate-fade-in items-start justify-between gap-3">
            <p role="status" className="text-[14px] leading-relaxed text-ink lg:text-[15px]">
              <span className="font-bold">{dateLabel(month, selectedCell.day)}</span>{' '}
              <span className="font-medium text-text-2">
                {selectedCell.status
                  ? `${STATUS_BY_KEY[selectedCell.status].label} day`
                  : 'No status set'}
                {selectedEvent ? ` · ${selectedEvent.title}` : ''}
              </span>
            </p>

            <button
              type="button"
              onClick={onClear}
              className="-mr-1 shrink-0 rounded-full px-2.5 py-1 text-[13px] font-semibold text-brand transition hover:bg-brand-tint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 lg:text-sm"
            >
              Clear
            </button>
          </div>
        ) : (
          <>
            <p className="hidden text-sm text-muted lg:block">
              Select a status on the right to highlight those days
            </p>
            <p className="text-[13px] text-muted lg:hidden">
              Tap a status above to highlight those days
            </p>
          </>
        )}
      </div>
    </section>
  );
}
