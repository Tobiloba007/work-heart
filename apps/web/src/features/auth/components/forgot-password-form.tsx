'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';

import { Button } from '@/components/ui/button';

type Step = 'email' | 'code' | 'password' | 'done';

const CODE_LENGTH = 6;
const RESEND_SECONDS = 45;

function maskEmail(value: string) {
  const [local, domain] = value.split('@');
  if (!domain) return value;
  return `${local.slice(0, 1)}•••@${domain}`;
}
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const inputClass =
  'h-12 w-full rounded-xl border border-line bg-surface px-4 text-[15px] text-ink outline-none transition placeholder:text-muted/70 focus:border-brand focus:ring-4 focus:ring-brand/10 motion-reduce:transition-none';

const inputErrorClass =
  'border-red-400 focus:border-red-500 focus:ring-red-500/10';

const PASSWORD_RULES = [
  { id: 'length', label: 'At least 8 characters', test: (value: string) => value.length >= 8 },
  { id: 'upper', label: 'One uppercase letter', test: (value: string) => /[A-Z]/.test(value) },
  { id: 'number', label: 'One number', test: (value: string) => /[0-9]/.test(value) },
  {
    id: 'symbol',
    label: 'One symbol, such as ! or #',
    test: (value: string) => /[^A-Za-z0-9]/.test(value),
  },
] as const;

const STRENGTH_LABELS = ['Too short', 'Weak', 'Fair', 'Good', 'Strong'] as const;

function getPasswordStrength(value: string) {
  const score = value ? PASSWORD_RULES.filter((rule) => rule.test(value)).length : 0;
  return { score, label: STRENGTH_LABELS[score] };
}

function ChevronLeftIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4"
      aria-hidden="true"
    >
      <path d="m15 18-6-6 6-6" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-8 w-8"
      aria-hidden="true"
    >
      <rect x="4" y="10.5" width="16" height="10.5" rx="2.5" />
      <path d="M8 10.5V7a4 4 0 0 1 8 0v3.5" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-8 w-8"
      aria-hidden="true"
    >
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <path d="m3.5 7 8.5 6 8.5-6" />
    </svg>
  );
}

function KeyIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-8 w-8"
      aria-hidden="true"
    >
      <circle cx="8" cy="8" r="4.5" />
      <path d="m11.2 11.2 8 8" />
      <path d="m16 16 2.5-2.5" />
      <path d="m18.5 18.5 2-2" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-10 w-10"
      aria-hidden="true"
    >
      <path d="m5 12.5 4.5 4.5L19 7" />
    </svg>
  );
}

function Spinner() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className="h-4 w-4 animate-spin motion-reduce:animate-none"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function ForgotPasswordForm() {
  const router = useRouter();

  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [digits, setDigits] = useState<string[]>(Array(CODE_LENGTH).fill(''));
  const [codeError, setCodeError] = useState<string | null>(null);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [pending, setPending] = useState<'email' | 'code' | 'password' | null>(null);
  const [shake, setShake] = useState(false);
  const [visible, setVisible] = useState(true);

  const [resendIn, setResendIn] = useState(0);

  const headingRef = useRef<HTMLHeadingElement>(null);
  const codeRefs = useRef<Array<HTMLInputElement | null>>([]);

  // Demo build: the network calls land here at M1. Mirrors the sign-in stub.
  const simulateRequest = useCallback(
    (ms = 900) => new Promise<void>((resolve) => window.setTimeout(resolve, ms)),
    [],
  );

  const goto = useCallback((next: Step) => {
    setVisible(false);
    window.setTimeout(() => {
      setStep(next);
      setVisible(true);
    }, 150);
  }, []);

  useEffect(() => {
    headingRef.current?.focus();
  }, [step]);

  useEffect(() => {
    if (step !== 'code') return;
    codeRefs.current[0]?.focus();
  }, [step]);

  useEffect(() => {
    if (resendIn <= 0) return;
    const timer = window.setTimeout(() => setResendIn((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [resendIn]);

  function triggerShake() {
    setShake(true);
    window.setTimeout(() => setShake(false), 400);
  }

  async function handleEmailSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = email.trim();

    if (!value) {
      setEmailError('Enter your work email to continue.');
      triggerShake();
      return;
    }
    if (!EMAIL_PATTERN.test(value)) {
      setEmailError('That email address doesn’t look right.');
      triggerShake();
      return;
    }

    setEmailError(null);
    setPending('email');
    await simulateRequest();
    setPending(null);
    setResendIn(RESEND_SECONDS);
    goto('code');
  }

  function handleDigitChange(index: number, raw: string) {
    const value = raw.replace(/\D/g, '');
    if (!value) {
      setDigits((prev) => prev.map((digit, i) => (i === index ? '' : digit)));
      return;
    }

    const next = [...digits];
    const chars = value.slice(0, CODE_LENGTH - index).split('');
    chars.forEach((char, offset) => {
      next[index + offset] = char;
    });
    setDigits(next);
    setCodeError(null);

    const focusIndex = Math.min(index + chars.length, CODE_LENGTH - 1);
    codeRefs.current[focusIndex]?.focus();
  }

  function handleDigitKeyDown(index: number, event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Backspace' && !digits[index] && index > 0) {
      event.preventDefault();
      setDigits((prev) => prev.map((digit, i) => (i === index - 1 ? '' : digit)));
      codeRefs.current[index - 1]?.focus();
    }
    if (event.key === 'ArrowLeft' && index > 0) {
      event.preventDefault();
      codeRefs.current[index - 1]?.focus();
    }
    if (event.key === 'ArrowRight' && index < CODE_LENGTH - 1) {
      event.preventDefault();
      codeRefs.current[index + 1]?.focus();
    }
  }

  function handleCodePaste(event: React.ClipboardEvent<HTMLInputElement>) {
    const pasted = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, CODE_LENGTH);
    if (!pasted) return;
    event.preventDefault();
    const next = Array(CODE_LENGTH).fill('');
    pasted.split('').forEach((char, index) => {
      next[index] = char;
    });
    setDigits(next);
    setCodeError(null);
    codeRefs.current[Math.min(pasted.length, CODE_LENGTH - 1)]?.focus();
  }

  async function handleCodeSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const code = digits.join('');

    if (code.length < CODE_LENGTH) {
      setCodeError('Enter all six digits from the email we sent you.');
      triggerShake();
      return;
    }

    setCodeError(null);
    setPending('code');
    await simulateRequest();
    setPending(null);
    goto('password');
  }

  async function handleResend() {
    if (resendIn > 0 || pending) return;
    setPending('code');
    await simulateRequest(600);
    setPending(null);
    setDigits(Array(CODE_LENGTH).fill(''));
    setCodeError(null);
    setResendIn(RESEND_SECONDS);
    codeRefs.current[0]?.focus();
  }

  async function handlePasswordSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const failed = PASSWORD_RULES.find((rule) => !rule.test(password));
    if (failed) {
      setPasswordError(`Your password needs: ${failed.label.toLowerCase()}.`);
      triggerShake();
      return;
    }
    if (password !== confirmPassword) {
      setPasswordError('Those passwords don’t match yet.');
      triggerShake();
      return;
    }

    setPasswordError(null);
    setPending('password');
    await simulateRequest();
    setPending(null);
    goto('done');
  }

  function handleBackToEmail() {
    setDigits(Array(CODE_LENGTH).fill(''));
    setCodeError(null);
    goto('email');
  }

  const strength = getPasswordStrength(password);

  const statusMessage =
    step === 'code'
      ? `Code sent to ${email}. Enter the six-digit code to continue.`
      : step === 'password'
        ? 'Code verified. Choose a new password.'
        : step === 'done'
          ? 'Your password has been updated.'
          : '';

  return (
    <div className="flex min-h-full w-full max-w-[440px] flex-col">
      <p className="sr-only" role="status" aria-live="polite">
        {statusMessage}
      </p>

      {step !== 'done' && (
        <button
          type="button"
          onClick={() => (step === 'email' ? router.push('/login') : handleBackToEmail())}
          className="mb-10 inline-flex h-12 w-12 items-center justify-center rounded-xl border border-line bg-surface text-ink transition-colors hover:bg-page focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15 lg:h-auto lg:w-auto lg:justify-start lg:gap-2 lg:border-0 lg:bg-transparent lg:text-sm lg:font-medium lg:text-muted lg:hover:text-ink motion-reduce:transition-none"
          aria-label={step === 'email' ? 'Back to sign in' : 'Change email address'}
        >
          <ChevronLeftIcon />
          <span className="hidden lg:inline">{step === 'email' ? 'Back to sign in' : 'Back'}</span>
        </button>
      )}

      <div
        className={`flex flex-1 flex-col transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none ${
          visible
            ? 'translate-y-0 opacity-100'
            : 'translate-y-1 opacity-0 motion-reduce:translate-y-0'
        }`}
      >
        <div
          className={`mb-6 flex items-center justify-center rounded-full bg-brand/10 text-brand-dark ${
            step === 'done' ? 'mx-auto h-28 w-28' : 'h-[72px] w-[72px]'
          }`}
        >
          {step === 'done' ? (
            <CheckIcon />
          ) : step === 'code' ? (
            <MailIcon />
          ) : step === 'password' ? (
            <KeyIcon />
          ) : (
            <LockIcon />
          )}
        </div>

        {step === 'email' && (
          <>
            <h1
              ref={headingRef}
              tabIndex={-1}
              className="text-[2rem] font-bold leading-tight tracking-tight text-ink outline-none"
            >
              Forgot your password?
            </h1>
            <p className="mt-3 text-[15px] leading-relaxed text-muted">
              Enter your work email and we’ll send you a 6-digit code to reset it.
            </p>

            <form id="forgot-email-form" onSubmit={handleEmailSubmit} noValidate className="mt-8">
              <label htmlFor="forgot-email" className="mb-2 block text-sm font-semibold text-ink">
                Work email
              </label>
              <input
                id="forgot-email"
                type="email"
                name="email"
                inputMode="email"
                autoComplete="email"
                autoCapitalize="none"
                spellCheck={false}
                placeholder="you@company.com"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  if (emailError) setEmailError(null);
                }}
                aria-invalid={Boolean(emailError)}
                aria-describedby={emailError ? 'forgot-email-error' : undefined}
                className={`${inputClass} ${emailError ? inputErrorClass : ''} ${shake ? 'wh-shake motion-safe:animate-[wh-shake_0.4s_ease-in-out]' : ''}`}
              />
              {emailError && (
                <p id="forgot-email-error" className="mt-2 text-sm text-red-600">
                  {emailError}
                </p>
              )}
            </form>
          </>
        )}

        {step === 'code' && (
          <>
            <h1
              ref={headingRef}
              tabIndex={-1}
              className="text-[2rem] font-bold leading-tight tracking-tight text-ink outline-none"
            >
              Check your email 📬
            </h1>
            <p className="mt-3 text-[15px] leading-relaxed text-muted">
              We sent a 6-digit code to{' '}
              <span className="font-semibold text-ink">{maskEmail(email)}</span>. It expires in 10
              minutes.
            </p>

            <form id="forgot-code-form" onSubmit={handleCodeSubmit} noValidate className="mt-8">
              <label htmlFor="code-0" className="mb-2 block text-sm font-semibold text-ink">
                Verification code
              </label>
              <div
                className={`flex gap-3 ${shake ? 'wh-shake motion-safe:animate-[wh-shake_0.4s_ease-in-out]' : ''}`}
              >
                {Array.from({ length: CODE_LENGTH }).map((_, index) => (
                  <input
                    key={index}
                    id={`code-${index}`}
                    ref={(node) => {
                      codeRefs.current[index] = node;
                    }}
                    type="text"
                    inputMode="numeric"
                    autoComplete={index === 0 ? 'one-time-code' : 'off'}
                    maxLength={CODE_LENGTH}
                    value={digits[index]}
                    onChange={(event) => handleDigitChange(index, event.target.value)}
                    onKeyDown={(event) => handleDigitKeyDown(index, event)}
                    onPaste={handleCodePaste}
                    aria-label={`Digit ${index + 1} of ${CODE_LENGTH}`}
                    aria-invalid={Boolean(codeError)}
                    aria-describedby={codeError ? 'forgot-code-error' : undefined}
                    className={`h-16 w-full min-w-0 rounded-xl border border-line bg-surface text-center text-xl font-semibold text-ink outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/10 motion-reduce:transition-none ${
                      codeError ? inputErrorClass : ''
                    }`}
                  />
                ))}
              </div>
              {codeError && (
                <p id="forgot-code-error" className="mt-2 text-sm text-red-600">
                  {codeError}
                </p>
              )}

              <div className="mt-4 text-sm text-muted">
                {resendIn > 0 ? (
                  <span>
                    Didn’t get it?{' '}
                    <span className="font-semibold tabular-nums text-ink">
                      Resend code in 0:{String(resendIn).padStart(2, '0')}
                    </span>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={handleResend}
                    className="font-semibold text-brand transition-colors hover:text-brand-dark focus-visible:outline-none focus-visible:underline"
                  >
                    Resend code
                  </button>
                )}
              </div>
            </form>
          </>
        )}

        {step === 'password' && (
          <>
            <h1
              ref={headingRef}
              tabIndex={-1}
              className="text-[2rem] font-bold leading-tight tracking-tight text-ink outline-none"
            >
              Create a new password
            </h1>
            <p className="mt-3 text-[15px] leading-relaxed text-muted">
              Choose something you haven’t used before.
            </p>

            <form id="forgot-password-form" onSubmit={handlePasswordSubmit} noValidate className="mt-8">
              <label htmlFor="new-password" className="mb-2 block text-sm font-semibold text-ink">
                New password
              </label>
              <div className="relative">
                <input
                  id="new-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    if (passwordError) setPasswordError(null);
                  }}
                  aria-invalid={Boolean(passwordError)}
                  aria-describedby={passwordError ? 'forgot-password-error' : undefined}
                  className={`${inputClass} pr-16 ${passwordError ? inputErrorClass : ''} ${shake ? 'wh-shake motion-safe:animate-[wh-shake_0.4s_ease-in-out]' : ''}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  className="absolute inset-y-0 right-0 px-4 text-sm font-semibold text-brand transition-colors hover:text-brand-dark focus-visible:outline-none focus-visible:underline"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>

              <div className="mt-3 flex gap-1.5" aria-hidden="true">
                {PASSWORD_RULES.map((rule, index) => (
                  <span
                    key={rule.id}
                    className={`h-1 flex-1 rounded-full transition-colors motion-reduce:transition-none ${
                      index < strength.score ? 'bg-brand' : 'bg-line'
                    }`}
                  />
                ))}
              </div>
              <p className="mt-2 text-sm text-muted">
                Password strength: <span className="font-semibold text-ink">{strength.label}</span>
              </p>

              <label
                htmlFor="confirm-password"
                className="mb-2 mt-5 block text-sm font-semibold text-ink"
              >
                Confirm new password
              </label>
              <div className="relative">
                <input
                  id="confirm-password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(event) => {
                    setConfirmPassword(event.target.value);
                    if (passwordError) setPasswordError(null);
                  }}
                  aria-invalid={Boolean(passwordError)}
                  aria-describedby={passwordError ? 'forgot-password-error' : undefined}
                  className={`${inputClass} pr-16 ${passwordError ? inputErrorClass : ''}`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((value) => !value)}
                  className="absolute inset-y-0 right-0 px-4 text-sm font-semibold text-brand transition-colors hover:text-brand-dark focus-visible:outline-none focus-visible:underline"
                  aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                >
                  {showConfirmPassword ? 'Hide' : 'Show'}
                </button>
              </div>

              {passwordError && (
                <p id="forgot-password-error" className="mt-2 text-sm text-red-600">
                  {passwordError}
                </p>
              )}

              <ul className="mt-5 space-y-2.5">
                {PASSWORD_RULES.map((rule) => {
                  const met = rule.test(password);
                  return (
                    <li key={rule.id} className="flex items-center gap-2.5 text-sm">
                      <span
                        aria-hidden="true"
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full transition-colors motion-reduce:transition-none ${
                          met
                            ? 'bg-brand text-brand-foreground'
                            : 'border border-line bg-surface text-transparent'
                        }`}
                      >
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="3"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="h-3 w-3"
                        >
                          <path d="m5 12.5 4.5 4.5L19 7" />
                        </svg>
                      </span>
                      <span className={met ? 'text-ink' : 'text-muted'}>{rule.label}</span>
                      <span className="sr-only">{met ? '(met)' : '(not met yet)'}</span>
                    </li>
                  );
                })}
              </ul>
            </form>
          </>
        )}

        {step === 'done' && (
          <div className="pt-12 lg:pt-0">
            <h1
              ref={headingRef}
              tabIndex={-1}
              className="text-center text-[2rem] font-bold leading-tight tracking-tight text-ink outline-none"
            >
              Password updated 🎉
            </h1>
            <p className="mt-3 text-center text-[15px] leading-relaxed text-muted">
              You can now sign in with your new password.
            </p>
          </div>
        )}
      </div>

      <div
        className={
          step === 'done' ? 'mt-auto pt-10 lg:mt-0 lg:pt-6' : 'mt-auto pt-10 lg:mt-8 lg:pt-0'
        }
      >
        {step === 'email' && (
          <Button
            type="submit"
            form="forgot-email-form"
            variant="primary"
            size="md"
            className="h-12 w-full gap-2 text-[15px]"
            disabled={pending === 'email'}
          >
            {pending === 'email' ? (
              <>
                <Spinner />
                Sending code…
              </>
            ) : (
              'Send reset code'
            )}
          </Button>
        )}

        {step === 'code' && (
          <Button
            type="submit"
            form="forgot-code-form"
            variant="primary"
            size="md"
            className="h-12 w-full gap-2 text-[15px]"
            disabled={pending === 'code'}
          >
            {pending === 'code' ? (
              <>
                <Spinner />
                Checking code…
              </>
            ) : (
              'Verify code'
            )}
          </Button>
        )}

        {step === 'password' && (
          <Button
            type="submit"
            form="forgot-password-form"
            variant="primary"
            size="md"
            className="h-12 w-full gap-2 text-[15px]"
            disabled={pending === 'password'}
          >
            {pending === 'password' ? (
              <>
                <Spinner />
                Updating password…
              </>
            ) : (
              'Update password'
            )}
          </Button>
        )}

        {step === 'done' ? (
          <Button
            type="button"
            variant="primary"
            size="md"
            className="h-12 w-full text-[15px]"
            onClick={() => router.push('/login')}
          >
            Back to sign in
          </Button>
        ) : step === 'password' ? null : step === 'code' ? (
          <button
            type="button"
            onClick={handleBackToEmail}
            className="mt-5 block w-full text-center text-sm font-semibold text-brand transition-colors hover:text-brand-dark focus-visible:outline-none focus-visible:underline"
          >
            Use a different email
          </button>
        ) : (
          <Link
            href="/login"
            className="mt-5 block text-center text-sm font-semibold text-brand transition-colors hover:text-brand-dark focus-visible:outline-none focus-visible:underline"
          >
            Back to sign in
          </Link>
        )}
      </div>
    </div>
  );
}
