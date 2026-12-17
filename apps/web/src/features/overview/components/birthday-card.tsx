'use client';

import { useEffect, useRef, useState } from 'react';
import { useSendWish } from '@/features/celebrations/hooks/use-celebrations';
import { cn } from '@/lib/utils';
import type { Celebration } from '@/lib/api-types';

/** Flat portrait placeholder until real photos exist — same warm circle as the reference. */
function Portrait({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 72 72" aria-hidden className={cn('shrink-0', className)}>
      <defs>
        <clipPath id="wh-birthday-portrait">
          <circle cx="36" cy="36" r="36" />
        </clipPath>
      </defs>
      <g clipPath="url(#wh-birthday-portrait)">
        <circle cx="36" cy="36" r="36" fill="#f6d7a6" />
        <path d="M36 42c10.5 0 19 8.5 19 19v11H17V61c0-10.5 8.5-19 19-19z" fill="#22304f" />
        <path d="M31 36h10v10a5 5 0 0 1-10 0z" fill="#8a5a3b" />
        <circle cx="36" cy="30" r="13" fill="#8a5a3b" />
        <path d="M23 30a13 13 0 0 1 26 0c0-7-5.5-12.5-13-12.5S23 23 23 30z" fill="#2b1d16" />
        <path
          d="M31.5 54l4.5 5 4.5-5"
          stroke="#ffffff"
          strokeWidth="2.5"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}

const QUICK_WISHES = ['Happy birthday! 🎉', 'Enjoy your day 🥳'] as const;

const wishButton =
  'truncate rounded-full border border-celebrate-line bg-white px-2.5 py-3.5 text-[15px] font-medium text-ink transition-all duration-200 hover:bg-white/70 hover:shadow-[0_4px_14px_-8px_rgba(109,40,217,0.5)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-celebrate-ink/15 disabled:cursor-default disabled:bg-white disabled:text-celebrate-ink';

export function BirthdayCard({
  className,
  celebrations = [],
}: {
  className?: string;
  celebrations?: Celebration[];
}) {
  const person = celebrations[0];
  const sendWish = useSendWish();
  const [sent, setSent] = useState<string[]>([]);
  const [confirmation, setConfirmation] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  if (!person) return null;

  const name = `${person.firstName} ${person.lastName}`.trim();
  const firstName = person.firstName;

  function announce(message: string) {
    setConfirmation(message);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setConfirmation(null), 3200);
  }

  function send(message: string) {
    if (!person || sent.includes(message)) return;
    sendWish.mutate(
      { userId: person.id, message },
      {
        onSuccess: () => {
          setSent((current) => [...current, message]);
          announce(`Wish sent to ${firstName} 🎉`);
        },
        onError: () => announce(`Could not send your wish. Try again.`),
      },
    );
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const value = String(data.get('wish') ?? '').trim();
    if (!value) return;
    formRef.current?.reset();
    send(value);
  }

  return (
    <section className={cn('rounded-[20px] bg-celebrate px-5 py-5 lg:px-7 lg:py-7', className)}>
      <div className="flex items-center gap-4">
        <Portrait className="size-[72px]" />
        <div className="min-w-0">
          <p className="text-[15px] font-semibold leading-snug text-celebrate-ink">🎂 Birthday today</p>
          <p className="mt-1 truncate text-[19px] font-bold leading-tight text-ink lg:text-[20px]">
            {name}
          </p>
          {person.jobTitle ? (
            <p className="mt-1 truncate text-[16px] leading-snug text-muted">{person.jobTitle}</p>
          ) : null}
        </div>
      </div>

      <p className="mt-5 text-[16px] text-muted">
        {person.wishes.length + sent.length} colleagues have sent wishes
      </p>

      <div className="mt-5 grid grid-cols-2 gap-2.5 sm:gap-3">
        {QUICK_WISHES.map((wish) => {
          const isSent = sent.includes(wish);
          return (
            <button
              key={wish}
              type="button"
              onClick={() => send(wish)}
              disabled={isSent || sendWish.isPending}
              className={wishButton}
            >
              {isSent ? 'Sent ✓' : wish}
            </button>
          );
        })}
      </div>

      <form ref={formRef} onSubmit={handleSubmit} className="mt-4 flex items-center gap-3">
        <input
          name="wish"
          type="text"
          placeholder={`Write a wish for ${firstName}`}
          aria-label={`Write a wish for ${name}`}
          className="h-14 min-w-0 flex-1 rounded-xl border border-celebrate-line bg-white px-4 text-[16px] text-ink outline-none transition placeholder:text-muted focus:border-celebrate-ink/40 focus:ring-4 focus:ring-celebrate-ink/10"
        />
        <button
          type="submit"
          disabled={sendWish.isPending}
          className="h-14 shrink-0 rounded-xl bg-navy px-6 text-[15px] font-semibold text-white transition-all duration-200 hover:bg-navy/90 hover:shadow-[0_6px_18px_-10px_rgba(30,42,68,0.8)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-navy/20 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Send
        </button>
      </form>

      <p role="status" aria-live="polite" className="min-h-5">
        {confirmation ? (
          <span className="mt-2 inline-block animate-fade-in text-[14px] font-semibold text-celebrate-ink">
            {confirmation}
          </span>
        ) : null}
      </p>
    </section>
  );
}
