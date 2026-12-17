'use client';

import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { useLeaveBalances } from '../hooks/use-requests';

export function LeaveBalance({ className }: { className?: string }) {
  const query = useLeaveBalances();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  // The card shows the primary annual-leave pot; other types live on the request form.
  const annual =
    query.data?.find((balance) => balance.code === 'ANNUAL') ?? query.data?.[0] ?? null;

  const total = annual ? annual.granted + annual.carriedOver : 0;
  const used = annual?.used ?? 0;
  const left = annual?.remaining ?? 0;
  const percent = total > 0 ? Math.round((used / total) * 100) : 0;

  return (
    <section className={cn('rounded-[18px] border border-edge bg-surface p-5 lg:p-6', className)}>
      <h2 className="text-[17px] font-bold tracking-[-0.01em] text-ink lg:text-[20px]">
        {annual?.name ?? 'Annual leave'}
      </h2>

      {query.isLoading ? (
        <div className="mt-4 space-y-3 motion-safe:animate-pulse" aria-hidden>
          <div className="h-8 w-24 rounded bg-[#ececea]" />
          <div className="h-[7px] rounded-full bg-[#ececea]" />
        </div>
      ) : !annual ? (
        <p className="mt-4 text-[14px] text-muted">No leave allowance assigned yet.</p>
      ) : (
        <>
          <p className="mt-4 flex items-baseline gap-2">
            <span className="text-[30px] font-bold leading-none tracking-[-0.02em] text-ink lg:text-[34px]">
              {left}
            </span>
            <span className="text-[14px] text-muted">
              {left === 1 ? 'day left' : 'days left'}
            </span>
          </p>

          <div
            role="img"
            aria-label={`${used} of ${total} days of ${annual.name.toLowerCase()} used this year`}
            className="mt-4 h-[7px] overflow-hidden rounded-full bg-[#e9ebef]"
          >
            <div
              style={{ width: ready ? `${percent}%` : '0%' }}
              className="h-full rounded-full bg-brand transition-[width] duration-700 ease-out"
            />
          </div>

          <p className="mt-2.5 text-[13px] text-muted">
            {used} of {total} days used this year
          </p>
        </>
      )}
    </section>
  );
}
