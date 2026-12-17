'use client';

import Link from 'next/link';
import { useState } from 'react';
import { DoodleBackdrop } from '@/components/brand/doodle-backdrop';
import { Logo } from '@/components/brand/logo';
import { cn } from '@/lib/utils';
import {
  FIELD,
  LABEL,
  PRIMARY_BUTTON,
} from '@/features/onboard/components/form-controls';

const COMPANY = 'Brightfield Logistics';
const SHORT_COMPANY = 'Brightfield';
const INVITER = 'Tayo Adeleke';
const PERSON = {
  initials: 'AN',
  name: 'Adaeze Nwosu',
  role: 'Operations Manager · Operations',
  email: 'adaeze.nwosu@brightfield.com',
};

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d="m5 12.5 4.5 4.5L19 7" />
    </svg>
  );
}

export function AcceptInviteView({ token }: { token: string }) {
  const [password, setPassword] = useState('supersecret99');
  const [confirm, setConfirm] = useState('supersecret99');
  const [show, setShow] = useState(false);
  const [agreed, setAgreed] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [joined, setJoined] = useState(false);

  const strength =
    password.length >= 16
      ? 4
      : password.length >= 12
        ? 3
        : password.length >= 8
          ? 2
          : password.length > 0
            ? 1
            : 0;

  function join() {
    if (!agreed) {
      setError('Accept the Terms and Privacy Policy to continue.');
      return;
    }
    if (password.length < 8) {
      setError('Use at least 8 characters for your password.');
      return;
    }
    if (password !== confirm) {
      setError('The two passwords do not match.');
      return;
    }
    setError(null);
    setJoined(true);
  }

  return (
    <div className="min-h-dvh bg-surface lg:flex">
      <aside className="relative hidden shrink-0 flex-col overflow-hidden bg-brand-tint px-10 py-9 lg:flex lg:w-[46%]">
        <DoodleBackdrop />

        <div className="relative flex items-center gap-3">
          <Logo className="size-10 rounded-[12px]" />
          <span className="text-[15px] font-bold tracking-[-0.01em] text-ink">{COMPANY}</span>
        </div>

        <div className="relative my-auto max-w-[440px] xl:max-w-[540px] 2xl:max-w-[600px]">
          <h2 className="text-[38px] font-bold leading-[1.14] tracking-[-0.025em] text-ink xl:text-[46px] 2xl:text-[50px]">
            Welcome to the team’s new home for work.
          </h2>
          <p className="mt-4 text-[14px] leading-relaxed text-[#3f5a6b] xl:mt-5 xl:text-[15.5px]">
            Everything about your day, in one place.
          </p>
        </div>

        <p className="relative text-[11.5px] text-[#83998f]">Powered by WorkHeart</p>
      </aside>

      <main className="flex min-h-dvh flex-1 flex-col px-4 py-7 sm:px-6 lg:items-center lg:justify-center lg:px-10 lg:py-12">
        <div className="animate-fade-up mx-auto w-full max-w-[380px] lg:max-w-[420px] xl:max-w-[520px] 2xl:max-w-[580px]">
          <Logo className="size-[52px] rounded-[14px]" />

          <h1 className="mt-5 text-[26px] font-bold leading-[1.15] tracking-[-0.02em] text-ink lg:text-[30px]">
            You&apos;re invited to join {SHORT_COMPANY}
          </h1>
          <p className="mt-2 text-[13px] leading-relaxed text-muted lg:text-[13.5px]">
            Create your password to clock in, make requests and see your payslips.
          </p>

          <div className="mt-5 flex items-center gap-3 rounded-xl bg-page px-3.5 py-3">
            <span className="grid size-[34px] shrink-0 place-items-center rounded-full bg-[#d9ede5] text-[11.5px] font-bold text-[#0f7b5f]">
              {PERSON.initials}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[12.5px] font-bold leading-snug text-ink">
                {PERSON.name}
              </span>
              <span className="block truncate text-[11px] leading-snug text-muted">
                {PERSON.role}
              </span>
            </span>
          </div>

          <div className="mt-2.5 rounded-xl bg-[#eff7f3] px-3.5 py-3">
            <p className="text-[11.5px] leading-relaxed text-[#2f5a4c]">
              <span className="font-semibold">Your access:</span> Line manager. You can approve
              your team’s requests. You&apos;ll set up two-step verification after you join.
            </p>
          </div>

          {joined ? (
            <div className="animate-fade-up mt-5 rounded-xl border border-[#cfe6da] bg-[#eef8f3] px-4 py-5 text-center">
              <span className="mx-auto grid size-11 place-items-center rounded-full bg-[#d9ede5] text-[#0f7b5f]">
                <CheckIcon className="size-5" />
              </span>
              <p className="mt-3 text-[15px] font-bold text-ink">You&apos;re in, Adaeze.</p>
              <p className="mt-1 text-[12px] leading-relaxed text-[#2f5a4c]">
                Your password is set. Open WorkHeart to clock in and see your day.
              </p>
              <Link href="/login" className={cn(PRIMARY_BUTTON, 'mt-4 w-full')}>
                Go to sign in
              </Link>
            </div>
          ) : (
            <form
              className="mt-4 space-y-3.5"
              onSubmit={(event) => {
                event.preventDefault();
                join();
              }}
            >
              <input type="hidden" name="token" value={token} />

              <label className="block">
                <span className={LABEL}>Work email</span>
                <input
                  readOnly
                  value={PERSON.email}
                  aria-label="Work email"
                  className="h-11 w-full cursor-default rounded-xl border border-edge bg-page px-3.5 text-[14px] text-ink outline-none"
                />
              </label>

              <div>
                <span className={LABEL}>Create a password</span>
                <div className="relative">
                  <input
                    type={show ? 'text' : 'password'}
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value);
                      setError(null);
                    }}
                    className={cn(FIELD, 'pr-[62px]')}
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShow((previous) => !previous)}
                    className="absolute right-1 top-1/2 h-9 -translate-y-1/2 rounded-lg px-2.5 text-[12.5px] font-semibold text-ink transition hover:bg-page focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15 motion-reduce:transition-none"
                  >
                    {show ? 'Hide' : 'Show'}
                  </button>
                </div>
                <div className="mt-2 flex gap-1.5" aria-hidden>
                  {[0, 1, 2, 3].map((index) => (
                    <span
                      key={index}
                      className={cn(
                        'h-[3px] flex-1 rounded-full transition-colors duration-200 motion-reduce:transition-none',
                        index < strength ? 'bg-brand' : 'bg-[#e3e6ea]',
                      )}
                    />
                  ))}
                </div>
                <p className="sr-only" role="status" aria-live="polite">
                  Password strength {strength} of 4.
                </p>
              </div>

              <label className="block">
                <span className={LABEL}>Confirm password</span>
                <input
                  type={show ? 'text' : 'password'}
                  value={confirm}
                  onChange={(event) => {
                    setConfirm(event.target.value);
                    setError(null);
                  }}
                  className={FIELD}
                  autoComplete="new-password"
                />
              </label>

              <label className="flex cursor-pointer items-start gap-2.5 pt-0.5">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={() => {
                    setAgreed((previous) => !previous);
                    setError(null);
                  }}
                  className="mt-0.5 size-4 shrink-0 rounded accent-[#0f7b5f]"
                />
                <span className="text-[12px] leading-relaxed text-ink">
                  I agree to the Terms of Service and Privacy Policy.
                </span>
              </label>

              {error ? (
                <p role="alert" className="text-[11.5px] font-medium text-danger-ink">
                  {error}
                </p>
              ) : null}

              <button type="submit" className={cn(PRIMARY_BUTTON, 'w-full')}>
                Join the workspace
              </button>
            </form>
          )}

          <p className="mt-4 text-center text-[11px] leading-relaxed text-muted">
            Invited by {INVITER} · Powered by WorkHeart
          </p>
        </div>
      </main>
    </div>
  );
}
