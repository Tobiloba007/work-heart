import { ChevronRightIcon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

const arrow =
  'grid size-8 shrink-0 place-items-center rounded-full text-ink transition hover:bg-page focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 disabled:opacity-25 disabled:hover:bg-transparent lg:size-9';

export function MonthSwitcher({
  label,
  onPrev,
  onNext,
  prevDisabled,
  nextDisabled,
  className,
}: {
  label: string;
  onPrev: () => void;
  onNext: () => void;
  prevDisabled?: boolean;
  nextDisabled?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'flex shrink-0 items-center gap-0.5 rounded-full border border-edge bg-surface p-0.5 shadow-[0_1px_2px_rgba(16,24,40,0.03)] lg:p-1',
        className,
      )}
    >
      <button
        type="button"
        onClick={onPrev}
        disabled={prevDisabled}
        aria-label="Previous month"
        className={arrow}
      >
        <ChevronRightIcon className="size-4 rotate-180" />
      </button>

      <span
        key={label}
        aria-live="polite"
        className="animate-fade-in whitespace-nowrap px-0.5 text-[13px] font-semibold text-ink lg:px-2 lg:text-[15px]"
      >
        {label}
      </span>

      <button
        type="button"
        onClick={onNext}
        disabled={nextDisabled}
        aria-label="Next month"
        className={arrow}
      >
        <ChevronRightIcon className="size-4" />
      </button>
    </div>
  );
}
