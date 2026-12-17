import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/**
 * PRD §10.3: flat with a hairline on mobile, white bordered on the desktop grey page.
 */
export function Panel({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <section
      className={cn(
        // Flat sections bleed to the screen edges below lg, then become inset cards.
        'border-t border-hairline bg-surface',
        'lg:rounded-[20px] lg:border lg:border-edge lg:shadow-[0_1px_2px_rgba(16,24,40,0.03)]',
        className,
      )}
    >
      {children}
    </section>
  );
}

export function PanelHeader({
  title,
  action,
  className,
  divider = true,
}: {
  title: ReactNode;
  action?: ReactNode;
  className?: string;
  divider?: boolean;
}) {
  return (
    <div
      className={cn(
        'flex items-center justify-between gap-3',
        divider && 'border-b border-hairline pb-3.5',
        className,
      )}
    >
      <h2 className="text-[18px] font-bold tracking-[-0.01em] text-ink lg:text-[20px]">{title}</h2>
      {action}
    </div>
  );
}

export { Pill } from '@/components/ui/pill';
