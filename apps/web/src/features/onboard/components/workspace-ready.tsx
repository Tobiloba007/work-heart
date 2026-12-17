'use client';

import type { ReactNode } from 'react';
import { Logo } from '@/components/brand/logo';
import { cn } from '@/lib/utils';
import { PRIMARY_BUTTON } from './form-controls';
import { WORKSPACE_DOMAIN } from './step-workspace';

function Checkmark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d="m5 12.5 4.5 4.5L19 7" />
    </svg>
  );
}

function ChevronRight({ className }: { className?: string }) {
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

function PersonIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <circle cx="12" cy="8.5" r="3.5" />
      <path d="M5 19.5a7 7 0 0 1 14 0" />
    </svg>
  );
}

function DocumentIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
      <path d="M14 3v5h5" />
      <path d="M9 13h6M9 17h4" />
    </svg>
  );
}

function AccessIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <circle cx="10" cy="8.5" r="3.5" />
      <path d="M3.5 19.5a6.5 6.5 0 0 1 10.4-5.4" />
      <path d="m15 17.5 1.7 1.7 3.3-3.4" />
    </svg>
  );
}

function CalendarIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <rect x="4" y="5" width="16" height="15" rx="2.5" />
      <path d="M8 3v4M16 3v4M4 10.5h16" />
    </svg>
  );
}

function PayrollIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <rect x="3" y="5.5" width="18" height="13" rx="2.5" />
      <path d="M3 10.5h18" />
      <path d="M7 14.5h3.5" />
    </svg>
  );
}

function LinkRow({
  icon,
  title,
  hint,
  onClick,
}: {
  icon: ReactNode;
  title: string;
  hint: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-xl border border-edge bg-surface px-3.5 py-3 text-left transition-all duration-200 ease-out hover:border-[#c3d6cc] hover:bg-page active:scale-[0.995] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15 motion-reduce:transition-none motion-reduce:active:scale-100"
    >
      <span className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-[#eef4f1] text-[#0f7b5f]">
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[12.5px] font-bold leading-snug text-ink">{title}</span>
        <span className="mt-0.5 block text-[11px] leading-snug text-muted">{hint}</span>
      </span>
      <ChevronRight className="size-4 shrink-0 text-[#9aa3af]" />
    </button>
  );
}

function HandoverRow({
  icon,
  title,
  hint,
  action,
  onClick,
}: {
  icon: ReactNode;
  title: string;
  hint: string;
  action: string;
  onClick: () => void;
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-edge bg-surface px-3.5 py-3">
      <span className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-[#eef4f1] text-[#0f7b5f]">
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[12.5px] font-bold leading-snug text-ink">{title}</span>
        <span className="mt-0.5 block text-[11px] leading-snug text-muted">{hint}</span>
      </span>
      <button
        type="button"
        onClick={onClick}
        className="shrink-0 rounded-lg border border-edge bg-surface px-3 py-1.5 text-[11.5px] font-semibold text-ink transition-all duration-200 ease-out hover:bg-page active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15 motion-reduce:transition-none motion-reduce:active:scale-100"
      >
        {action}
      </button>
    </div>
  );
}

export function WorkspaceReady({
  invites,
  skipped,
  notify,
  onOpen,
}: {
  invites: number;
  skipped: number;
  notify: (message: string) => void;
  onOpen: () => void;
}) {
  const address = `brightfield.${WORKSPACE_DOMAIN}`;

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(address);
      notify('Workspace address copied.');
    } catch {
      notify('Copy failed — select the address to copy it.');
    }
  }

  return (
    <div className="min-h-dvh bg-surface">
      <div className="mx-auto w-full max-w-[470px] px-4 pt-7 pb-32 sm:px-6 lg:py-14">
        <div className="animate-fade-up flex items-center justify-center gap-2.5">
          <Logo className="size-8 rounded-[10px] lg:size-9 lg:rounded-[11px]" />
          <span className="text-[16px] font-bold tracking-[-0.01em] text-ink lg:text-[17px]">
            WorkHeart
          </span>
        </div>

        <div className="animate-pop mt-7 grid size-[86px] place-items-center rounded-full bg-[#e8f4ef] lg:mt-8 lg:size-[92px] mx-auto">
          <Checkmark className="size-[34px] text-[#0f7b5f] lg:size-[38px]" />
        </div>

        <h1 className="mt-4 text-center text-[26px] font-bold leading-tight tracking-[-0.02em] text-ink lg:mt-5 lg:text-[31px]">
          Your workspace is ready 🎉
        </h1>
        <p className="mt-2 text-center text-[12.5px] leading-relaxed text-muted lg:text-[13px]">
          Brightfield Logistics is live. We&apos;ve emailed {invites} people their invite.
        </p>

        <div className="animate-fade-up mt-5 flex items-center gap-3 rounded-xl border border-edge bg-surface px-3.5 py-3">
          <span className="min-w-0 flex-1 truncate text-[12.5px] font-medium text-ink">
            {address}
          </span>
          <button
            type="button"
            onClick={copyLink}
            className="shrink-0 rounded-lg border border-edge bg-surface px-3 py-1.5 text-[11.5px] font-semibold text-ink transition-all duration-200 ease-out hover:bg-page active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15 motion-reduce:transition-none motion-reduce:active:scale-100"
          >
            Copy link
          </button>
        </div>

        <div className="animate-fade-up wh-delay-1 mt-2.5 grid grid-cols-2 gap-2.5">
          <div className="rounded-xl border border-[#cfe6da] bg-[#eef8f3] px-3.5 py-3">
            <p className="text-[11px] leading-none text-muted">Invites sent</p>
            <p
              key={invites}
              className="animate-pop mt-1.5 text-[24px] font-bold leading-none tabular-nums text-[#0f7b5f]"
            >
              {invites}
            </p>
            <p className="mt-1.5 text-[11px] leading-none text-muted">emailed just now</p>
          </div>
          <div className="rounded-xl border border-edge bg-surface px-3.5 py-3">
            <p className="text-[11px] leading-none text-muted">Skipped</p>
            <p
              key={skipped}
              className="animate-pop mt-1.5 text-[24px] font-bold leading-none tabular-nums text-ink"
            >
              {skipped}
            </p>
            {skipped > 0 ? (
              <button
                type="button"
                onClick={() => notify('The skipped rows will download as a CSV.')}
                className="mt-1.5 text-[11px] leading-none text-muted underline underline-offset-2 transition hover:text-ink focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15 motion-reduce:transition-none"
              >
                download the list
              </button>
            ) : (
              <p className="mt-1.5 text-[11px] leading-none text-muted">nothing skipped</p>
            )}
          </div>
        </div>

        <div className="animate-fade-up wh-delay-2 mt-5">
          <p className="text-[12px] font-bold text-ink">For you, as Super Admin</p>
          <div className="mt-2 space-y-2">
            <LinkRow
              icon={<PersonIcon className="size-[18px]" />}
              title="Connect Google or Microsoft sign-in"
              hint="Let people sign in with their work account"
              onClick={() => notify('Sign-in settings will open here.')}
            />
            <LinkRow
              icon={<DocumentIcon className="size-[18px]" />}
              title="Choose approval steps and limits"
              hint="Who signs off, and the spending limits"
              onClick={() => notify('Approval settings will open here.')}
            />
            <LinkRow
              icon={<AccessIcon className="size-[18px]" />}
              title="Review access levels"
              hint="See who has elevated access"
              onClick={() => notify('Access levels will open here.')}
            />
          </div>
        </div>

        <div className="animate-fade-up wh-delay-3 mt-5">
          <p className="text-[12px] font-bold text-ink">Hand over to your team</p>
          <div className="mt-2 space-y-2">
            <HandoverRow
              icon={<CalendarIcon className="size-[18px]" />}
              title="Leave policies and holidays"
              hint="Needs someone with HR access"
              action="Ask HR"
              onClick={() => notify("We'll let your HR lead know.")}
            />
            <HandoverRow
              icon={<PayrollIcon className="size-[18px]" />}
              title="Payroll rules and pay dates"
              hint="Needs someone with payroll access"
              action="Ask payroll"
              onClick={() => notify("We'll let your payroll lead know.")}
            />
          </div>
        </div>

        <p className="animate-fade-up wh-delay-4 mt-3 text-[10.5px] leading-relaxed text-muted">
          Super Admins can&apos;t see salaries or payroll, so these steps go to the people whose
          roles allow it. We&apos;ll send them a reminder.
        </p>

        <div className="mt-6 hidden lg:block">
          <button type="button" onClick={onOpen} className={cn(PRIMARY_BUTTON, 'w-full')}>
            Open workspace settings
          </button>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface px-4 py-3 lg:hidden">
        <button type="button" onClick={onOpen} className={cn(PRIMARY_BUTTON, 'w-full')}>
          Open workspace settings
        </button>
      </div>
    </div>
  );
}
