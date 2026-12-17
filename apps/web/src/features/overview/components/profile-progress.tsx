'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import type { Completeness } from '@/lib/api-types';

export function ProfileProgress({
  className,
  completeness,
}: {
  className?: string;
  completeness?: Completeness;
}) {
  const target = completeness?.percent ?? 0;
  const [percent, setPercent] = useState(0);

  // Count up on mount; reduced-motion users get the final value straight away.
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduced) {
      setPercent(target);
      return;
    }

    let frame = 0;
    const start = performance.now();
    const duration = 900;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setPercent(Math.round(target * eased));

      if (progress < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target]);

  const next = completeness?.items.find((item) => !item.done);

  if (target >= 100) return null;

  return (
    <section className={cn('rounded-[20px] bg-brand-tint px-5 py-5 lg:px-7 lg:py-7', className)}>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[18px] font-bold tracking-[-0.01em] text-ink lg:text-[19px]">
          Finish setting up your profile 🚀
        </h2>
        <span className="shrink-0 text-[17px] font-bold tabular-nums text-ink lg:text-[18px]">
          {percent}%
        </span>
      </div>

      <div
        className="mt-4 h-2.5 overflow-hidden rounded-full bg-white/80"
        role="progressbar"
        aria-valuenow={target}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Profile completeness"
      >
        <div
          className="h-full rounded-full bg-brand transition-[width] duration-500 ease-out"
          style={{ width: `${percent}%` }}
        />
      </div>

      <div className="mt-3 flex items-center justify-between gap-3">
        <p className="text-[16px] text-muted">
          {next ? `Next: ${next.label.toLowerCase()}` : 'Almost there'}
        </p>
        <Link
          href="/profile"
          className="group inline-flex items-center gap-1 text-[16px] font-bold text-brand transition-colors hover:text-brand-hover"
        >
          Continue
          <span className="transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden>
            →
          </span>
        </Link>
      </div>
    </section>
  );
}
