import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/**
 * PRD §10.2 page gutter. Every dashboard screen shares this one container so the
 * content column is the same width and padding from screen to screen.
 */
export function PageContainer({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        /*
         * 768–1023 has no sidebar yet and no two-column layout either, so a
         * 960px-wide single column just stretches phone cards. Cap it there
         * and let it open back up once the desktop layout kicks in at `lg`.
         */
        'mx-auto w-full max-w-[1360px] px-5 pb-10 pt-5 sm:px-8 md:max-w-[880px] lg:max-w-[1360px] lg:py-9',
        className,
      )}
    >
      {children}
    </div>
  );
}
