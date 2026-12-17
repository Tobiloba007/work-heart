'use client';

import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';

export function BackButton({ className }: { className?: string }) {
  const router = useRouter();

  return (
    <button
      type="button"
      onClick={() => router.back()}
      aria-label="Go back"
      className={cn(
        'grid size-11 shrink-0 place-items-center rounded-xl border border-edge bg-surface text-ink transition-all duration-200 hover:bg-page active:scale-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15',
        className,
      )}
    >
      <svg
        viewBox="0 0 24 24"
        aria-hidden
        className="size-[18px]"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M15 5l-7 7 7 7" />
      </svg>
    </button>
  );
}
