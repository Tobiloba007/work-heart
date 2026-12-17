'use client';

import type { SelectHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export const PRIMARY_BUTTON =
  'inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-brand px-5 text-[14px] font-semibold text-white transition-all duration-200 ease-out hover:bg-brand-hover active:scale-[0.99] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/20 disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none motion-reduce:active:scale-100';

export const SECONDARY_BUTTON =
  'inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-edge bg-surface px-4 text-[13.5px] font-semibold text-ink transition-all duration-200 ease-out hover:bg-page active:scale-[0.99] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15 motion-reduce:transition-none motion-reduce:active:scale-100';

export const OAUTH_BUTTON =
  'inline-flex h-11 flex-1 items-center justify-center gap-2.5 rounded-xl border border-edge bg-surface text-[13.5px] font-semibold text-ink transition-all duration-200 ease-out hover:bg-page active:scale-[0.99] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15 motion-reduce:transition-none motion-reduce:active:scale-100';

export const FIELD =
  'h-11 w-full rounded-xl border border-edge bg-surface px-3.5 text-[14px] text-ink outline-none transition placeholder:text-[#9aa3af] focus:border-brand focus:ring-4 focus:ring-brand/10 motion-reduce:transition-none';

export const LABEL = 'mb-1.5 block text-[12.5px] font-semibold text-ink';

export const HINT = 'mt-1.5 text-[11.5px] leading-relaxed text-muted';

export function ChevronDown({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

export function Select({
  className,
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="relative">
      <select className={cn(FIELD, 'appearance-none pr-9', className)} {...props}>
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
    </div>
  );
}

/** Small teal tick used for inline "available" confirmations. */
export function StatusDot({ tone = 'ok' }: { tone?: 'ok' | 'warn' | 'bad' }) {
  const fill = tone === 'ok' ? '#0f7b5f' : tone === 'warn' ? '#b45309' : '#b3261e';
  return (
    <svg viewBox="0 0 24 24" className="size-[15px] shrink-0" aria-hidden>
      <circle cx="12" cy="12" r="10" fill={fill} />
      {tone === 'ok' ? (
        <path
          d="m8 12.4 2.6 2.6L16 9.6"
          fill="none"
          stroke="#fff"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : (
        <path
          d="M12 7.6v5.2"
          fill="none"
          stroke="#fff"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
      )}
      {tone === 'ok' ? null : (
        <circle cx="12" cy="16.2" r="1.1" fill="#fff" />
      )}
    </svg>
  );
}
