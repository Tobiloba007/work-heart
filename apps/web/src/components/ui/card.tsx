import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div
      className={cn(
        'rounded-xl border border-line bg-surface p-5 shadow-sm shadow-black/[0.02]',
        className,
      )}
    >
      {children}
    </div>
  );
}

export function StatCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: string | number;
  hint?: string;
}) {
  return (
    <Card>
      <p className="text-sm font-medium text-muted">{label}</p>
      <p className="mt-2 text-3xl font-semibold tracking-tight">{value}</p>
      {hint ? <p className="mt-1 text-xs text-muted">{hint}</p> : null}
    </Card>
  );
}

export function ModulePlaceholder({
  title,
  description,
  featurePath,
}: {
  title: string;
  description: string;
  featurePath: string;
}) {
  return (
    <div className="mx-auto w-full max-w-[1360px] space-y-6 px-5 pb-10 pt-5 sm:px-8 md:max-w-[880px] lg:max-w-[1360px] lg:py-9">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        <p className="mt-1 text-sm text-muted">{description}</p>
      </div>
      <div className="rounded-xl border border-dashed border-line p-12 text-center text-sm text-muted">
        Module scaffolded. Build the UI in{' '}
        <code className="rounded bg-black/[0.06] px-1.5 py-0.5 font-mono text-xs dark:bg-white/[0.08]">
          {featurePath}
        </code>{' '}
        and the API module in{' '}
        <code className="rounded bg-black/[0.06] px-1.5 py-0.5 font-mono text-xs dark:bg-white/[0.08]">
          apps/api/src/modules
        </code>
        .
      </div>
    </div>
  );
}
