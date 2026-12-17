'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { DoodleBackdrop } from '@/components/brand/doodle-backdrop';
import { Logo } from '@/components/brand/logo';
import { cn } from '@/lib/utils';
import { PRIMARY_BUTTON } from './form-controls';
import { StepAccount } from './step-account';
import { StepInvite } from './step-invite';
import { StepPeople, type PeopleMode } from './step-people';
import { FIX_ROWS, StepPeopleReview, TOTAL_ROWS } from './step-people-review';
import { StepWorkspace } from './step-workspace';
import { WorkspaceReady } from './workspace-ready';

const STEPS = [
  {
    label: 'Your account',
    title: 'Create your account',
    subtitle: 'Start with you. You will become the Super Admin of your company’s workspace.',
    subtitleMobile: 'You will become the Super Admin of your company’s workspace.',
    action: 'Create account and continue',
  },
  {
    label: 'Workspace',
    title: 'Set up your workspace',
    subtitle:
      'Tell us about the business and choose the address your people will use to sign in.',
    subtitleMobile: 'Choose the address your people will use to sign in.',
    action: 'Continue',
  },
  {
    label: 'Your people',
    title: 'Add your people',
    subtitle: "Upload a spreadsheet of your staff and we'll check it before sending a single invite.",
    subtitleMobile: "Upload a spreadsheet of your staff. We'll check it before sending any invites.",
    action: 'Check my file',
  },
  {
    label: 'Invite',
    title: 'Review and send invites',
    subtitle:
      'Everyone gets an email with a link to create their password. Nothing is sent until you press send.',
    subtitleMobile:
      'Everyone gets an email with a link to create their password. Nothing is sent until you press send.',
    action: 'Send 122 invites',
  },
];

/** Steps with a built screen. Later steps fall back to a notice. */
const BUILT = 4;

function Checkmark({ className }: { className?: string }) {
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

function Chevron({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d="m9 6 6 6-6 6" />
    </svg>
  );
}

function StepRail({ current }: { current: number }) {
  return (
    <aside className="relative hidden w-[290px] shrink-0 flex-col overflow-hidden bg-brand-tint px-6 py-6 lg:flex xl:w-[400px] xl:px-8 xl:py-8 2xl:w-[460px]">
      <DoodleBackdrop />

      <div className="relative flex items-center gap-2.5">
        <Logo className="size-9 rounded-[11px] xl:size-11 xl:rounded-[13px]" />
        <span className="text-[16px] font-bold tracking-[-0.01em] text-ink xl:text-[18px]">
          WorkHeart
        </span>
      </div>

      <p className="relative mt-9 text-[10.5px] font-bold uppercase tracking-[0.1em] text-[#6b8378] xl:mt-10 xl:text-[11px]">
        Set up your workspace
      </p>

      <ol className="relative mt-4 xl:mt-5">
        {STEPS.map((step, index) => {
          const number = index + 1;
          const done = number < current;
          const active = number === current;
          return (
            <li key={step.label} className="relative flex items-start gap-3 pb-5 xl:gap-3.5 xl:pb-6">
              {index < STEPS.length - 1 ? (
                <span
                  aria-hidden
                  className={cn(
                    'absolute left-[13px] top-8 h-[calc(100%-32px)] w-px xl:left-[14px]',
                    done ? 'bg-[#0f7b5f]/35' : 'bg-[#cfe0d7]',
                  )}
                />
              ) : null}
              <span
                className={cn(
                  'relative z-10 grid size-[27px] shrink-0 place-items-center rounded-full border text-[12.5px] font-semibold tabular-nums transition-colors duration-200 xl:size-[29px] xl:text-[13.5px] motion-reduce:transition-none',
                  done && 'border-transparent bg-brand text-white',
                  active && 'border-[1.5px] border-[#0f7b5f] bg-white text-ink',
                  !done && !active && 'border-[#c8d8d0] bg-transparent text-[#83998f]',
                )}
                aria-current={active ? 'step' : undefined}
              >
                {done ? <Checkmark className="size-[13px]" /> : number}
              </span>
              <span
                className={cn(
                  'pt-1 text-[13.5px] leading-none xl:text-[14.5px]',
                  active || done ? 'font-bold text-ink' : 'font-medium text-[#83998f]',
                )}
              >
                {step.label}
                <span className="sr-only">
                  {done ? ' (completed)' : active ? ` (step ${number} of ${STEPS.length})` : ''}
                </span>
              </span>
            </li>
          );
        })}
      </ol>

      <p className="relative mt-auto text-[11.5px] leading-relaxed text-[#83998f] xl:text-[12.5px]">
        Questions along the way? Chat with our team from the corner of any screen.
      </p>
    </aside>
  );
}

function Toast({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className="animate-fade-up fixed bottom-24 left-1/2 z-50 w-max max-w-[calc(100vw-2.5rem)] -translate-x-1/2 rounded-xl bg-ink px-4 py-2.5 text-center text-[14px] font-medium text-white shadow-lg lg:bottom-8"
    >
      {message}
    </div>
  );
}

export function OnboardView() {
  const [step, setStep] = useState(1);
  const [peopleMode, setPeopleMode] = useState<PeopleMode>('csv');
  const [peoplePhase, setPeoplePhase] = useState<'upload' | 'review'>('upload');
  const [fixedRows, setFixedRows] = useState<number[]>([]);
  const [done, setDone] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const notify = useCallback((message: string) => setToast(message), []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [step, done]);

  const meta = STEPS[step - 1];

  const reviewing = step === 3 && peoplePhase === 'review';
  const remaining = FIX_ROWS.length - fixedRows.length;
  const readyCount = TOTAL_ROWS - remaining;

  const view = reviewing
    ? {
        title: 'Check your file',
        subtitle:
          remaining === 0
            ? `We found ${readyCount} people ready to invite. Every row checked out.`
            : `We found ${readyCount} people ready to invite. Fix the ${remaining} ${
                remaining === 1 ? 'row' : 'rows'
              } below, or skip ${remaining === 1 ? 'it' : 'them'} for now.`,
        subtitleMobile:
          remaining === 0
            ? `We found ${readyCount} people ready to invite. Every row checked out.`
            : `We found ${readyCount} people ready to invite. Fix ${remaining} ${
                remaining === 1 ? 'row' : 'rows'
              } or skip ${remaining === 1 ? 'it' : 'them'} for now.`,
        action: `Continue with ${readyCount} people`,
      }
    : meta;

  const actionLabel = reviewing
    ? view.action
    : step === 3 && peopleMode === 'manual'
      ? 'Continue'
      : meta.action;

  if (done) {
    return (
      <>
        <WorkspaceReady
          invites={readyCount}
          skipped={remaining}
          notify={notify}
          onOpen={() => notify('Workspace settings will open from the dashboard.')}
        />
        <Toast message={toast} />
      </>
    );
  }

  function goNext() {
    if (step >= STEPS.length) {
      setDone(true);
      return;
    }
    if (step >= BUILT) {
      notify(`Step ${step + 1} is coming next.`);
      return;
    }
    setStep(step + 1);
  }

  function goBack() {
    if (step === 3 && peoplePhase === 'review') {
      setPeoplePhase('upload');
      return;
    }
    setStep((current) => Math.max(1, current - 1));
  }

  return (
    <div className="min-h-dvh bg-surface lg:flex">
      <StepRail current={step} />

      <div className="flex min-h-dvh flex-1 flex-col">
        <header className="border-b border-line bg-surface lg:hidden">
          <div className="flex h-14 items-center gap-2.5 px-4">
            <Logo className="size-8 rounded-[10px]" />
            <span className="text-[15px] font-bold text-ink">WorkHeart</span>
            <span className="ml-auto text-[11.5px] text-muted">
              Step {step} of {STEPS.length} · {meta.label}
            </span>
          </div>
          <div className="flex gap-1.5 px-4 pb-2.5" aria-hidden>
            {STEPS.map((entry, index) => (
              <span
                key={entry.label}
                className={cn(
                  'h-[3px] flex-1 rounded-full transition-colors duration-300 motion-reduce:transition-none',
                  index + 1 <= step ? 'bg-brand' : 'bg-[#e3e6ea]',
                )}
              />
            ))}
          </div>
        </header>

        <main className="flex-1 px-4 pt-6 pb-32 sm:px-8 lg:py-9">
          <div className="mx-auto w-full max-w-[620px] xl:max-w-[800px] 2xl:max-w-[900px]">
            <p className="hidden text-[12px] font-medium text-[#3f5a6b] lg:block">
              Step {step} of {STEPS.length}
            </p>
            <h1 className="mt-1 text-[27px] font-bold leading-tight tracking-[-0.02em] text-ink lg:text-[33px] xl:text-[36px]">
              {view.title}
            </h1>
            <p className="mt-2 text-[13.5px] leading-relaxed text-muted lg:text-[14px]">
              <span className="lg:hidden">{view.subtitleMobile}</span>
              <span className="hidden lg:inline">{view.subtitle}</span>
            </p>

            {step === 1 ? <StepAccount onNext={goNext} notify={notify} /> : null}
            {step === 2 ? <StepWorkspace onNext={goNext} onBack={goBack} /> : null}
            {step === 3 && !reviewing ? (
              <StepPeople
                onNext={goNext}
                onCheck={() => setPeoplePhase('review')}
                onBack={goBack}
                notify={notify}
                mode={peopleMode}
                onModeChange={setPeopleMode}
              />
            ) : null}
            {step === 3 && reviewing ? (
              <StepPeopleReview
                onNext={goNext}
                onBack={goBack}
                notify={notify}
                fixedRows={fixedRows}
                onFix={(row) =>
                  setFixedRows((previous) =>
                    previous.includes(row) ? previous : [...previous, row],
                  )
                }
              />
            ) : null}
            {step === 4 ? <StepInvite onSend={goNext} onBack={goBack} /> : null}
          </div>
        </main>

        <div className="fixed inset-x-0 bottom-0 z-40 flex gap-2.5 border-t border-line bg-surface px-4 py-3 lg:hidden">
          {step === 1 ? (
            <Link
              href="/login"
              aria-label="Back to sign in"
              className="grid size-12 shrink-0 place-items-center rounded-xl border border-edge bg-surface text-ink transition hover:bg-page focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15"
            >
              <Chevron className="size-5 rotate-180" />
            </Link>
          ) : (
            <button
              type="button"
              onClick={goBack}
              aria-label="Back to the previous step"
              className="grid size-12 shrink-0 place-items-center rounded-xl border border-edge bg-surface text-ink transition hover:bg-page active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15 motion-reduce:transition-none motion-reduce:active:scale-100"
            >
              <Chevron className="size-5 rotate-180" />
            </button>
          )}
          <button
            type="submit"
            form="onboard-form"
            className={cn(PRIMARY_BUTTON, 'flex-1')}
            disabled={step > BUILT}
          >
            {actionLabel}
          </button>
        </div>
      </div>

      <Toast message={toast} />
    </div>
  );
}
