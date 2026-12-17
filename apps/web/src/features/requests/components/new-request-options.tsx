import type { ComponentType } from 'react';
import { BoxIcon, CalendarIcon, ClockIcon, RequestsIcon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';
import {
  LEAVE_BALANCE,
  REQUEST_KIND_ORDER,
  REQUEST_KINDS,
  type RequestKind,
} from '../data';

const ICONS: Record<RequestKind, ComponentType<{ className?: string }>> = {
  leave: CalendarIcon,
  expense: RequestsIcon,
  equipment: BoxIcon,
  attendance: ClockIcon,
};

export function NewRequestOptions({
  className,
  onSelect,
}: {
  className?: string;
  onSelect?: (kind: RequestKind) => void;
}) {
  return (
    <div className={className}>
      <h2 className="text-[16px] font-bold tracking-[-0.01em] text-ink lg:text-[20px]">
        New request
      </h2>

      <ul className="mt-3 space-y-2.5 lg:mt-4">
        {REQUEST_KIND_ORDER.map((key) => {
          const kind = REQUEST_KINDS[key];
          const Icon = ICONS[key];
          const hint = key === 'leave' ? `${LEAVE_BALANCE.left} days left` : kind.hint;

          return (
            <li key={key}>
              <button
                type="button"
                onClick={() => onSelect?.(key)}
                className={cn(
                  'flex w-full items-center gap-3 rounded-[14px] px-3 py-2.5 text-left transition duration-200',
                  'hover:-translate-y-0.5 hover:shadow-[0_6px_16px_rgba(16,24,40,0.07)]',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40',
                  kind.panel,
                )}
              >
                <span
                  className={cn(
                    'grid size-10 shrink-0 place-items-center rounded-[11px] bg-surface/70',
                    kind.iconColor,
                  )}
                >
                  <Icon className="size-[19px]" />
                </span>

                <span className="min-w-0">
                  <span className="block text-[15px] font-bold leading-snug text-ink">
                    {kind.label}
                  </span>
                  <span className="block text-[13px] leading-snug text-text-2">{hint}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
