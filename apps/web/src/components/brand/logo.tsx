import { cn } from '@/lib/utils';

/**
 * WorkHeart mark: navy tile, gold disc, teal bar.
 * Decorative by default — the wordmark beside it carries the name.
 */
export function Logo({ className, label }: { className?: string; label?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      className={cn('size-11 shrink-0', className)}
      role={label ? 'img' : 'presentation'}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <rect width="48" height="48" rx="14" fill="var(--navy)" />
      <circle cx="24" cy="19" r="7" fill="var(--accent)" />
      <rect x="13" y="30" width="22" height="5" rx="2.5" fill="var(--brand)" />
    </svg>
  );
}
