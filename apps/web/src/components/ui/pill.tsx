import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export type PillTone = 'neutral' | 'brand' | 'warm' | 'danger';

const TONES: Record<PillTone, string> = {
  neutral: 'bg-[#eef0f3] text-muted',
  brand: 'bg-brand-tint text-brand-dark',
  warm: 'bg-warning text-warning-ink',
  danger: 'border border-danger-line bg-danger text-danger-ink',
};

export function Pill({
  children,
  tone = 'neutral',
  className,
}: {
  children: ReactNode;
  tone?: PillTone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-3.5 py-1.5 text-[14px] font-semibold',
        TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
