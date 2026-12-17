'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ApiClientError } from '@/lib/api';
import { useLogin, useVerifyMfa } from '../hooks/use-auth';

const fieldClass =
  'h-12 w-full rounded-xl border border-line bg-surface px-4 text-[15px] text-ink outline-none transition placeholder:text-muted/70 focus:border-brand focus:ring-4 focus:ring-brand/10';

const SESSION_SECONDS = { remember: 60 * 60 * 24 * 30, session: 60 * 60 * 8 };

function setSessionHint(maxAge: number) {
  document.cookie = `wh_session=1; path=/; max-age=${maxAge}; samesite=lax`;
}

export function LoginForm() {
  const router = useRouter();
  const login = useLogin();
  const verifyMfa = useVerifyMfa();

  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [mfaToken, setMfaToken] = useState<string | null>(null);
  const [code, setCode] = useState('');
  const [remember, setRemember] = useState(true);

  const pending = login.isPending || verifyMfa.isPending;

  function finish() {
    setSessionHint(remember ? SESSION_SECONDS.remember : SESSION_SECONDS.session);
    router.replace('/overview');
    router.refresh();
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get('email') ?? '').trim();
    const password = String(formData.get('password') ?? '');
    const rememberMe = Boolean(formData.get('remember'));
    setRemember(rememberMe);

    if (!email || !password) {
      setError('Enter your work email and password.');
      return;
    }

    login.mutate(
      { email, password, remember: rememberMe },
      {
        onSuccess: (result) => {
          if (result.mfaRequired && result.mfaToken) {
            setMfaToken(result.mfaToken);
            return;
          }
          finish();
        },
        onError: (err) => {
          setError(err instanceof ApiClientError ? err.message : 'Could not sign in. Try again.');
        },
      },
    );
  }

  function handleMfaSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!mfaToken) return;
    setError(null);

    verifyMfa.mutate(
      { mfaToken, code: code.trim(), remember },
      {
        onSuccess: () => finish(),
        onError: (err) => {
          setError(err instanceof ApiClientError ? err.message : 'That code is not valid.');
        },
      },
    );
  }

  if (mfaToken) {
    return (
      <div>
        <h1 className="text-[2rem] font-bold leading-tight tracking-[-0.02em] text-ink">
          Two-step verification
        </h1>
        <p className="mt-2 text-[15px] text-muted">
          Enter the 6-digit code from your authenticator app.
        </p>

        <form onSubmit={handleMfaSubmit} className="mt-8 space-y-5">
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-ink">Verification code</span>
            <input
              name="code"
              inputMode="numeric"
              autoComplete="one-time-code"
              autoFocus
              value={code}
              onChange={(event) => setCode(event.target.value.replace(/[^\d]/g, '').slice(0, 10))}
              placeholder="123456"
              className={`${fieldClass} tracking-[0.3em]`}
            />
          </label>

          {error ? (
            <p
              role="alert"
              className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-100"
            >
              {error}
            </p>
          ) : null}

          <Button
            type="submit"
            disabled={pending || code.trim().length < 6}
            className="h-12 w-full rounded-xl text-[15px] font-semibold"
          >
            {pending ? 'Verifying…' : 'Verify and sign in'}
          </Button>

          <button
            type="button"
            onClick={() => {
              setMfaToken(null);
              setCode('');
              setError(null);
            }}
            className="w-full text-center text-sm font-semibold text-brand transition hover:text-brand-hover"
          >
            Use a different account
          </button>
        </form>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-[2rem] font-bold leading-tight tracking-[-0.02em] text-ink">
        Welcome back <span aria-hidden>👋</span>
      </h1>
      <p className="mt-2 text-[15px] text-muted">Sign in to your workspace</p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        <label className="block">
          <span className="mb-2 block text-sm font-semibold text-ink">Work email</span>
          <input
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@company.com"
            className={fieldClass}
          />
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-semibold text-ink">Password</span>
          <span className="relative block">
            <input
              name="password"
              type={showPassword ? 'text' : 'password'}
              required
              autoComplete="current-password"
              placeholder="Enter your password"
              className={`${fieldClass} pr-16`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              className="absolute inset-y-0 right-0 px-4 text-sm font-semibold text-brand transition hover:text-brand-hover focus-visible:outline-none focus-visible:underline"
              aria-pressed={showPassword}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </span>
        </label>

        <div className="flex items-center justify-between gap-4">
          <label className="flex cursor-pointer items-center gap-2.5 text-sm text-ink">
            <input
              name="remember"
              type="checkbox"
              defaultChecked
              className="size-4 rounded border-line accent-brand"
            />
            Remember me
          </label>
          <Link
            href="/forgot-password"
            className="text-sm font-semibold text-brand transition hover:text-brand-hover"
          >
            Forgot password?
          </Link>
        </div>

        {error ? (
          <p
            role="alert"
            className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-100"
          >
            {error}
          </p>
        ) : null}

        <Button
          type="submit"
          disabled={pending}
          className="h-12 w-full rounded-xl text-[15px] font-semibold"
        >
          {pending ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>

      <div className="my-7 flex items-center gap-4">
        <span className="h-px flex-1 bg-line" />
        <span className="text-xs text-muted">or continue with</span>
        <span className="h-px flex-1 bg-line" />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => setError('Google sign-in is not configured yet.')}
          className="inline-flex h-12 items-center justify-center gap-2.5 rounded-xl border border-line bg-surface text-sm font-medium text-ink transition hover:bg-page focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15"
        >
          <GoogleMark />
          Google
        </button>
        <button
          type="button"
          onClick={() => setError('Microsoft sign-in is not configured yet.')}
          className="inline-flex h-12 items-center justify-center gap-2.5 rounded-xl border border-line bg-surface text-sm font-medium text-ink transition hover:bg-page focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15"
        >
          <MicrosoftMark />
          Microsoft
        </button>
      </div>

      <p className="mt-6 rounded-xl bg-page px-4 py-3 text-center text-xs leading-relaxed text-muted">
        New here?{' '}
        <Link href="/onboard" className="font-semibold text-brand hover:underline">
          Create a workspace
        </Link>{' '}
        or accept your invite link.
      </p>
    </div>
  );
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="size-[18px]" aria-hidden>
      <path
        fill="#4285F4"
        d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.7v3h3.9c2.3-2.1 3.5-5.2 3.5-8.9z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.9-3c-1.1.7-2.4 1.2-4 1.2-3.1 0-5.7-2.1-6.6-4.9H1.4v3.1A12 12 0 0 0 12 24z"
      />
      <path fill="#FBBC05" d="M5.4 14.4a7.2 7.2 0 0 1 0-4.6V6.7H1.4a12 12 0 0 0 0 10.8l4-3.1z" />
      <path
        fill="#EA4335"
        d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.4 6.7l4 3.1C6.3 6.9 8.9 4.8 12 4.8z"
      />
    </svg>
  );
}

function MicrosoftMark() {
  return (
    <svg viewBox="0 0 24 24" className="size-[18px]" aria-hidden>
      <rect x="2" y="2" width="9" height="9" fill="#F25022" />
      <rect x="13" y="2" width="9" height="9" fill="#7FBA00" />
      <rect x="2" y="13" width="9" height="9" fill="#00A4EF" />
      <rect x="13" y="13" width="9" height="9" fill="#FFB900" />
    </svg>
  );
}
