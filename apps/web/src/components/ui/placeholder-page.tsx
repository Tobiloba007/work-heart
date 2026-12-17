import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export function PlaceholderPage({
  title,
  description,
  milestone,
  footer,
  className,
}: {
  title: string;
  description: string;
  milestone: string;
  footer?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'mx-auto w-full max-w-[1360px] px-5 pb-10 pt-5 sm:px-8 md:max-w-[880px] lg:max-w-[1360px] lg:py-9',
        className,
      )}
    >
      <h1 className="text-[26px] font-bold leading-tight tracking-[-0.02em] text-ink">{title}</h1>
      <p className="mt-1 text-sm text-muted">{description}</p>

      <div className="mt-6 rounded-2xl border border-dashed border-line bg-surface/60 px-6 py-14 text-center">
        <p className="text-sm font-semibold text-ink">Not built yet</p>
        <p className="mx-auto mt-1 max-w-sm text-sm text-muted">
          This screen lands in {milestone}. The shell, navigation and access rules are already in
          place.
        </p>
      </div>

      {footer ? <div className="mt-6">{footer}</div> : null}
    </div>
  );
}
