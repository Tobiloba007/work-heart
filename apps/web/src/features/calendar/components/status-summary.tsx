import { cn } from '@/lib/utils';
import { STATUSES, type StatusKey } from '../data';

export function StatusSummary({
  counts,
  active,
  onToggle,
  className,
}: {
  counts: Record<StatusKey, number>;
  active: StatusKey | null;
  onToggle: (key: StatusKey) => void;
  className?: string;
}) {
  return (
    <div className={cn('grid grid-cols-4 gap-2 lg:grid-cols-2 lg:gap-4', className)}>
      {STATUSES.map((status) => {
        const isActive = active === status.key;

        return (
          <button
            key={status.key}
            type="button"
            aria-pressed={isActive}
            onClick={() => onToggle(status.key)}
            className={cn(
              'rounded-[14px] bg-surface px-3 pb-2.5 pt-2.5 text-left ring-1 ring-edge lg:rounded-[18px] lg:px-5 lg:pb-4 lg:pt-4',
              'transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_8px_20px_rgba(16,24,40,0.07)]',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40',
              status.accent,
              isActive && 'ring-2 ring-navy shadow-[0_8px_20px_rgba(30,42,68,0.12)]',
            )}
          >
            <span className="block text-[20px] font-bold leading-none tracking-[-0.02em] text-ink lg:text-[30px]">
              {counts[status.key]}
            </span>
            <span className="mt-1 block text-[12px] text-text-2 lg:mt-2 lg:text-[15px]">
              {status.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
