'use client';

import Link from 'next/link';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { FIELD, LABEL, OAUTH_BUTTON, PRIMARY_BUTTON } from './form-controls';

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="size-[18px]" aria-hidden>
      <path
        fill="#4285F4"
        d="M21.6 12.23c0-.7-.06-1.37-.18-2.02H12v3.82h5.38a4.6 4.6 0 0 1-2 3.02v2.5h3.23c1.9-1.75 2.99-4.33 2.99-7.32Z"
      />
      <path
        fill="#34A853"
        d="M12 22c2.7 0 4.96-.9 6.61-2.43l-3.23-2.5c-.9.6-2.04.96-3.38.96-2.6 0-4.8-1.76-5.59-4.12H3.07v2.59A10 10 0 0 0 12 22Z"
      />
      <path fill="#FBBC05" d="M6.41 13.9a6 6 0 0 1 0-3.8V7.5H3.07a10 10 0 0 0 0 9l3.34-2.6Z" />
      <path
        fill="#EA4335"
        d="M12 5.98c1.47 0 2.79.5 3.83 1.5l2.87-2.87C16.95 2.99 14.7 2 12 2a10 10 0 0 0-8.93 5.5l3.34 2.6C7.2 7.73 9.4 5.98 12 5.98Z"
      />
    </svg>
  );
}

function MicrosoftMark() {
  return (
    <svg viewBox="0 0 24 24" className="size-[17px]" aria-hidden>
      <path fill="#F25022" d="M3 3h8.5v8.5H3z" />
      <path fill="#7FBA00" d="M12.5 3H21v8.5h-8.5z" />
      <path fill="#00A4EF" d="M3 12.5h8.5V21H3z" />
      <path fill="#FFB900" d="M12.5 12.5H21V21h-8.5z" />
    </svg>
  );
}

export function StepAccount({
  onNext,
  notify,
}: {
  onNext: () => void;
  notify: (message: string) => void;
}) {
  const [password, setPassword] = useState('supersecret99');
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState('Founder or CEO');
  const [access, setAccess] = useState<string[]>([]);
  const [agreed, setAgreed] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const strength = password.length >= 12 ? 2 : password.length >= 8 ? 1 : 0;
  const strengthLabel = strength === 2 ? 'Good' : strength === 1 ? 'Fair' : 'Weak';

  function toggleAccess(value: string) {
    setAccess((prev) =>
      prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value],
    );
  }

  return (
    <>
      <div className="mt-6 flex gap-3">
        <button
          type="button"
          onClick={() => notify('Google sign-up is not connected yet.')}
          className={OAUTH_BUTTON}
        >
          <GoogleMark />
          Sign up with Google
        </button>
        <button
          type="button"
          onClick={() => notify('Microsoft sign-up is not connected yet.')}
          className={OAUTH_BUTTON}
        >
          <MicrosoftMark />
          <span className="hidden sm:inline">Sign up with Microsoft</span>
          <span className="sm:hidden">Microsoft</span>
        </button>
      </div>

      <div className="mt-5 flex items-center gap-3">
        <span className="h-px flex-1 bg-line" />
        <span className="text-[11.5px] text-muted">or use your email</span>
        <span className="h-px flex-1 bg-line" />
      </div>

      <form
        id="onboard-form"
        className="mt-5 space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (!agreed) {
            setError('Accept the Terms of Service and Privacy Policy to continue.');
            notify('Please accept the terms to continue.');
            return;
          }
          setError(null);
          onNext();
        }}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className={LABEL}>Full name</span>
            <input className={FIELD} defaultValue="Tayo Adeleke" autoComplete="name" />
          </label>
          <label className="block">
            <span className={LABEL}>Work email</span>
            <input
              type="email"
              className={FIELD}
              defaultValue="tayo@brightfield.com"
              autoComplete="email"
            />
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <span className={LABEL}>Phone number</span>
            <div className="flex">
              <span className="inline-flex h-11 shrink-0 items-center rounded-l-xl border border-r-0 border-edge bg-page px-3 text-[14px] text-ink">
                +234
              </span>
              <input
                type="tel"
                className={cn(FIELD, 'rounded-l-none')}
                defaultValue="803 555 0142"
                autoComplete="tel"
              />
            </div>
          </div>
          <div>
            <span className={LABEL}>Password</span>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className={cn(FIELD, 'pr-[62px]')}
                autoComplete="new-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-1 top-1/2 h-9 -translate-y-1/2 rounded-lg px-2.5 text-[12.5px] font-semibold text-ink transition hover:bg-page focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15"
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>
        </div>

        <div>
          <div className="flex gap-1.5">
            {[0, 1, 2].map((index) => {
              const filled = index < strength;
              const warning = strength === 0 && index === 0;
              return (
                <span
                  key={index}
                  className={cn(
                    'h-[3px] flex-1 rounded-full transition-colors duration-200 motion-reduce:transition-none',
                    filled && 'bg-[#0f7b5f]',
                    warning && 'bg-[#b3261e]',
                    !filled && !warning && 'bg-[#e3e6ea]',
                  )}
                />
              );
            })}
          </div>
          <p className="mt-1.5 text-[11.5px] text-muted">
            Password strength: <span className="font-semibold text-ink">{strengthLabel}</span>
          </p>
        </div>

        <fieldset className="pt-1">
          <legend className={LABEL}>You are setting this up as</legend>
          <div className="mt-2.5 flex flex-wrap gap-x-5 gap-y-2.5">
            {['Founder or CEO', 'HR lead', 'IT admin', 'Other'].map((option) => (
              <label key={option} className="flex cursor-pointer items-center gap-2">
                <input
                  type="radio"
                  name="role"
                  value={option}
                  checked={role === option}
                  onChange={() => setRole(option)}
                  className="size-4 accent-[#0f7b5f]"
                />
                <span className="text-[13px] text-ink">{option}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="rounded-xl bg-[#eff7f3] px-3.5 py-3">
          <p className="text-[12px] leading-relaxed text-[#2f5a4c]">
            <span className="font-semibold">You will be the Super Admin:</span> the person who
            manages workspace settings, access and security. Two-step verification is required, and
            we&apos;ll set it up right after you sign up.
          </p>
        </div>

        <div className="pt-1">
          <p className="text-[12.5px] font-semibold text-ink">
            Also give me access to <span className="font-normal text-muted">(optional)</span>
          </p>
          <div className="mt-2.5 flex flex-wrap gap-x-5 gap-y-2.5">
            {['HR views', 'Payroll views', 'Executive views'].map((option) => (
              <label key={option} className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={access.includes(option)}
                  onChange={() => toggleAccess(option)}
                  className="size-4 rounded accent-[#0f7b5f]"
                />
                <span className="text-[13px] text-ink">{option}</span>
              </label>
            ))}
          </div>
          <p className="mt-2 text-[11.5px] leading-relaxed text-muted">
            A Super Admin can&apos;t see salaries or payroll unless you tick one of these. Anything
            you add is recorded in the activity log.
          </p>
        </div>

        <div className="pt-1">
          <label className="flex cursor-pointer items-start gap-2.5">
            <input
              type="checkbox"
              checked={agreed}
              onChange={() => {
                setAgreed((prev) => !prev);
                setError(null);
              }}
              className="mt-0.5 size-4 shrink-0 rounded accent-[#0f7b5f]"
            />
            <span className="text-[12px] leading-relaxed text-ink">
              I agree to the{' '}
              <button
                type="button"
                onClick={() => notify('Terms of Service will open in a new tab.')}
                className="font-semibold underline underline-offset-2"
              >
                Terms of Service
              </button>{' '}
              and{' '}
              <button
                type="button"
                onClick={() => notify('Privacy Policy will open in a new tab.')}
                className="font-semibold underline underline-offset-2"
              >
                Privacy Policy
              </button>
              . WorkHeart handles staff data under the Nigeria Data Protection Act.
            </span>
          </label>
          {error ? (
            <p role="alert" className="mt-1.5 pl-[26px] text-[11.5px] font-medium text-danger-ink">
              {error}
            </p>
          ) : null}
        </div>

        <div className="hidden items-center justify-between gap-4 pt-2 lg:flex">
          <Link
            href="/login"
            className="text-[13px] font-semibold text-muted transition hover:text-ink focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15"
          >
            ← Back to sign in
          </Link>
          <button type="submit" className={PRIMARY_BUTTON}>
            Create account and continue
          </button>
        </div>
      </form>
    </>
  );
}
