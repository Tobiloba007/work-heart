'use client';

import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import {
  BellIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  DownloadIcon,
  SearchIcon,
  SignOutIcon,
} from '@/components/ui/icons';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { PageContainer } from '@/components/ui/page-container';
import { useSignOut } from '@/features/auth/components/sign-out-button';
import type { ApiUser } from '@/lib/api-types';
import { cn } from '@/lib/utils';
import {
  DOCUMENTS,
  HIGHLIGHTS,
  NOTIFICATIONS,
  PAYSLIPS,
  PROFILE_CHECKS,
  buildProfile,
  buildWorkDetails,
} from '../data';

const UNREAD_NOTIFICATIONS = 3;
const TOTAL_CHECKS = PROFILE_CHECKS.length;

const inputClass =
  'h-11 w-full rounded-[10px] border border-edge bg-surface px-3.5 text-[14.5px] text-ink outline-none transition placeholder:text-muted focus:border-brand focus:ring-4 focus:ring-brand/10';

export function ProfileView({ user }: { user: ApiUser }) {
  const PROFILE = buildProfile(user);
  const WORK_DETAILS = buildWorkDetails(PROFILE);

  const [done, setDone] = useState<string[]>(
    PROFILE_CHECKS.map((check) => check.key).filter((key) => key !== 'emergency'),
  );
  const [open, setOpen] = useState<string | null>(null);
  const [addingContact, setAddingContact] = useState(false);
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [notifications, setNotifications] = useState<Record<string, boolean>>(
    Object.fromEntries(NOTIFICATIONS.map((item) => [item.id, item.on])),
  );
  const [notice, setNotice] = useState<string | null>(null);
  const [signOutOpen, setSignOutOpen] = useState(false);
  const signOut = useSignOut();

  // Desktop opens with payslips showing, the way the mock does; the phone keeps
  // every section closed so the list stays scannable.
  useEffect(() => {
    if (window.matchMedia('(min-width: 1024px)').matches) setOpen('payslips');
  }, []);

  useEffect(() => {
    if (notice === null) return;
    const timer = setTimeout(() => setNotice(null), 3200);
    return () => clearTimeout(timer);
  }, [notice]);

  const percent = Math.round((done.length / TOTAL_CHECKS) * 100);
  const onCount = Object.values(notifications).filter(Boolean).length;

  function toggleSection(key: string) {
    setOpen((current) => (current === key ? null : key));
  }

  function saveContact(event: FormEvent) {
    event.preventDefault();
    if (contactName.trim().length === 0) return;

    setDone((current) => (current.includes('emergency') ? current : [...current, 'emergency']));
    setAddingContact(false);
    setNotice(`Emergency contact saved · ${contactName.trim()}`);
  }

  return (
    <PageContainer>
      <header className="flex items-center justify-between gap-3 lg:gap-5">
        <h1 className="truncate text-[26px] font-bold leading-tight tracking-[-0.02em] text-ink sm:text-[31px] lg:text-[35px]">
          Profile
        </h1>

        <div className="hidden shrink-0 items-center gap-3 lg:flex">
          <div className="relative">
            <SearchIcon className="pointer-events-none absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-muted" />
            <input
              type="search"
              placeholder="Search"
              aria-label="Search"
              className="h-12 w-[320px] rounded-full border border-line bg-surface pl-11 pr-4 text-[15px] text-ink outline-none transition placeholder:text-muted focus:border-brand focus:ring-4 focus:ring-brand/10"
            />
          </div>

          <button
            type="button"
            aria-label={`Notifications, ${UNREAD_NOTIFICATIONS} unread`}
            className="relative grid size-11 shrink-0 place-items-center rounded-xl border border-edge bg-surface text-ink transition hover:bg-page focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15"
          >
            <BellIcon className="size-[19px]" />
            <span className="absolute -right-1.5 -top-1.5 grid size-[22px] place-items-center rounded-full bg-danger-ink text-[11px] font-bold text-white ring-2 ring-page">
              {UNREAD_NOTIFICATIONS}
            </span>
          </button>
        </div>
      </header>

      <div className="mt-5 lg:mt-7 lg:grid lg:grid-cols-[minmax(0,425px)_minmax(0,1fr)] lg:items-start lg:gap-7">
        <div className="space-y-5 lg:space-y-6">
          <section className="flex animate-fade-up items-center gap-4 lg:flex-col lg:items-center lg:gap-4 lg:rounded-[18px] lg:border lg:border-edge lg:bg-surface lg:px-6 lg:py-8 lg:text-center">
            <span
              aria-hidden
              className="grid size-[78px] shrink-0 animate-pop place-items-center rounded-full bg-[#e3f1ec] text-[27px] font-bold text-brand-dark ring-2 ring-brand/45 lg:size-[136px] lg:text-[42px]"
            >
              {PROFILE.initials}
            </span>

            <div className="min-w-0">
              <h2 className="text-[20px] font-bold tracking-[-0.01em] text-ink lg:text-[26px]">
                {PROFILE.name}
              </h2>
              <p className="mt-1 text-[14px] leading-snug text-muted lg:text-[15px]">
                {PROFILE.role} · {PROFILE.team}
              </p>
              <p className="text-[14px] leading-snug text-muted lg:text-[15px]">
                {PROFILE.company}
              </p>
            </div>
          </section>

          <section className="animate-fade-up wh-delay-1 lg:rounded-[18px] lg:border lg:border-edge lg:bg-surface lg:p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-[16.5px] font-bold tracking-[-0.01em] text-ink">
                Profile {percent}% complete 🚀
              </h2>
              <span className="shrink-0 text-[13.5px] text-muted">
                {done.length} of {TOTAL_CHECKS} done
              </span>
            </div>

            <div
              className="mt-3 h-[10px] overflow-hidden rounded-full bg-[#e9edec]"
              role="progressbar"
              aria-valuenow={percent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Profile completion"
            >
              <div
                className="h-full rounded-full bg-brand transition-[width] duration-700 ease-out"
                style={{ width: `${percent}%` }}
              />
            </div>

            <ul className="mt-2 divide-y divide-hairline lg:mt-3 lg:divide-y-0">
              {PROFILE_CHECKS.map((check) => {
                const isDone = done.includes(check.key);
                const isContact = check.key === 'emergency';

                return (
                  <li key={check.key} className="flex items-center gap-3 py-2.5">
                    {isDone ? (
                      <span className="grid size-[22px] shrink-0 place-items-center rounded-full bg-brand text-white">
                        <CheckIcon className="size-3.5" />
                      </span>
                    ) : (
                      <span
                        aria-hidden
                        className="size-[22px] shrink-0 rounded-full border-2 border-[#d8dce3]"
                      />
                    )}

                    <span
                      className={cn(
                        'min-w-0 flex-1 text-[15px] leading-snug',
                        isDone ? 'text-ink' : 'font-semibold text-ink',
                      )}
                    >
                      {check.label}
                    </span>

                    {isContact && !isDone ? (
                      <button
                        type="button"
                        onClick={() => setAddingContact((current) => !current)}
                        aria-expanded={addingContact}
                        className="shrink-0 rounded-full border border-edge px-4 py-1.5 text-[13.5px] font-semibold text-brand-dark transition hover:border-brand/50 hover:bg-brand-tint-soft focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15"
                      >
                        {addingContact ? 'Close' : 'Add'}
                      </button>
                    ) : null}
                  </li>
                );
              })}
            </ul>

            {addingContact ? (
              <form
                onSubmit={saveContact}
                className="mt-2 animate-fade-up space-y-3 rounded-[12px] bg-page px-3.5 py-3.5"
              >
                <p className="text-[13.5px] font-semibold text-muted">Emergency contact</p>

                <input
                  value={contactName}
                  onChange={(event) => setContactName(event.target.value)}
                  placeholder="Full name"
                  aria-label="Emergency contact name"
                  className={inputClass}
                />
                <input
                  value={contactPhone}
                  onChange={(event) => setContactPhone(event.target.value)}
                  inputMode="tel"
                  placeholder="Phone number"
                  aria-label="Emergency contact phone"
                  className={inputClass}
                />

                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setAddingContact(false)}
                    className="h-10 rounded-[10px] px-3.5 text-[14px] font-semibold text-muted transition hover:text-ink focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={contactName.trim().length === 0}
                    className="h-10 rounded-[10px] bg-brand px-4 text-[14px] font-semibold text-white transition hover:bg-brand-hover active:scale-[0.99] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/25 disabled:pointer-events-none disabled:opacity-40"
                  >
                    Save contact
                  </button>
                </div>
              </form>
            ) : null}
          </section>

          <section className="mt-6 animate-fade-up wh-delay-2 lg:mt-0 lg:rounded-[18px] lg:border lg:border-edge lg:bg-surface lg:p-5">
            <h2 className="text-[17px] font-bold tracking-[-0.01em] text-ink">Your highlights</h2>

            <ul className="mt-3 flex flex-wrap gap-2.5">
              {HIGHLIGHTS.map((highlight) => (
                <li
                  key={highlight.label}
                  className="flex items-center gap-2 rounded-full bg-[#f1f3f4] px-3.5 py-2 text-[13.5px] font-semibold text-ink"
                >
                  <span aria-hidden className="text-[14px]">
                    {highlight.icon}
                  </span>
                  {highlight.label}
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="space-y-0 lg:space-y-6">
          <section className="mt-6 animate-fade-up lg:mt-0 lg:rounded-[18px] lg:border lg:border-edge lg:bg-surface lg:px-6 lg:py-5">
            <h2 className="hidden text-[17px] font-bold tracking-[-0.01em] text-ink lg:block">
              Work details
            </h2>

            <dl className="divide-y divide-hairline border-t border-hairline lg:mt-3">
              {WORK_DETAILS.map((detail) => (
                <div key={detail.label} className="flex items-baseline justify-between gap-4 py-3.5">
                  <dt className="shrink-0 text-[14.5px] text-muted">{detail.label}</dt>
                  <dd className="min-w-0 truncate text-[14.5px] font-semibold text-ink">
                    {detail.value}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="mt-6 animate-fade-up wh-delay-1 lg:mt-0 lg:rounded-[18px] lg:border lg:border-edge lg:bg-surface lg:px-6 lg:py-5">
            <h2 className="hidden text-[17px] font-bold tracking-[-0.01em] text-ink lg:block">
              Documents and settings
            </h2>

            <div className="divide-y divide-hairline border-t border-hairline lg:mt-3">
              <Collapsible
                title="Payslips"
                meta="Latest: Oct 2026"
                open={open === 'payslips'}
                onToggle={() => toggleSection('payslips')}
              >
                <ul className="divide-y divide-hairline">
                  {PAYSLIPS.map((payslip) => (
                    <li key={payslip.id} className="flex items-center justify-between gap-3 py-3">
                      <div className="min-w-0">
                        <p className="truncate text-[14.5px] font-semibold text-ink">
                          {payslip.month}
                        </p>
                        <p className="text-[13px] text-muted">{payslip.paid}</p>
                      </div>

                      <button
                        type="button"
                        onClick={() => setNotice(`${payslip.month} payslip downloaded`)}
                        className="flex shrink-0 items-center gap-2 rounded-[10px] border border-edge bg-surface px-3.5 py-2 text-[13.5px] font-semibold text-ink transition hover:border-brand/40 hover:bg-brand-tint-soft focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15"
                      >
                        <DownloadIcon className="size-4" />
                        Download
                      </button>
                    </li>
                  ))}
                </ul>
              </Collapsible>

              <Collapsible
                title="Documents"
                meta={`${DOCUMENTS.length} files`}
                open={open === 'documents'}
                onToggle={() => toggleSection('documents')}
              >
                <ul className="divide-y divide-hairline">
                  {DOCUMENTS.map((document) => (
                    <li key={document.id} className="flex items-center justify-between gap-3 py-3">
                      <div className="min-w-0">
                        <p className="truncate text-[14.5px] font-semibold text-ink">
                          {document.name}
                        </p>
                        <p className="text-[13px] text-muted">{document.meta}</p>
                      </div>

                      <button
                        type="button"
                        onClick={() => setNotice(`${document.name} downloaded`)}
                        aria-label={`Download ${document.name}`}
                        className="flex shrink-0 items-center gap-2 rounded-[10px] border border-edge bg-surface px-3.5 py-2 text-[13.5px] font-semibold text-ink transition hover:border-brand/40 hover:bg-brand-tint-soft focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15"
                      >
                        <DownloadIcon className="size-4" />
                        Download
                      </button>
                    </li>
                  ))}
                </ul>
              </Collapsible>

              <Collapsible
                title="Notification settings"
                meta={`${onCount} on`}
                open={open === 'notifications'}
                onToggle={() => toggleSection('notifications')}
              >
                <ul className="divide-y divide-hairline">
                  {NOTIFICATIONS.map((item) => {
                    const on = notifications[item.id];

                    return (
                      <li key={item.id} className="flex items-center justify-between gap-4 py-3">
                        <div className="min-w-0">
                          <p className="text-[14.5px] font-medium leading-snug text-ink">
                            {item.label}
                          </p>
                          <p className="mt-0.5 text-[13px] leading-snug text-muted">
                            {item.description}
                          </p>
                        </div>

                        <button
                          type="button"
                          role="switch"
                          aria-checked={on}
                          aria-label={item.label}
                          disabled={item.locked}
                          onClick={() =>
                            setNotifications((current) => ({
                              ...current,
                              [item.id]: !current[item.id],
                            }))
                          }
                          className={cn(
                            'relative h-6 w-11 shrink-0 rounded-full transition-colors duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/20',
                            on ? (item.locked ? 'bg-brand/55' : 'bg-brand') : 'bg-[#d8dce3]',
                            item.locked ? 'cursor-not-allowed' : 'hover:brightness-[0.97]',
                          )}
                        >
                          <span
                            className={cn(
                              'absolute left-[3px] top-[3px] size-[18px] rounded-full bg-white shadow-[0_1px_2px_rgba(16,24,40,0.18)] transition-transform duration-200 ease-out',
                              on ? 'translate-x-[20px]' : 'translate-x-0',
                            )}
                          />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </Collapsible>

              <div>
                <button
                  type="button"
                  onClick={() => toggleSection('two-step')}
                  aria-expanded={open === 'two-step'}
                  className="flex w-full items-center justify-between gap-4 py-4 text-left transition hover:opacity-80 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15"
                >
                  <span className="text-[16px] font-bold text-ink">Two-step verification</span>

                  <span className="flex items-center gap-3">
                    <span className="rounded-full bg-brand-tint px-3 py-1 text-[13px] font-semibold text-brand-dark">
                      On
                    </span>
                    <ChevronRightIcon
                      className={cn(
                        'size-4 text-muted transition-transform duration-300',
                        open === 'two-step' && 'rotate-90',
                      )}
                    />
                  </span>
                </button>

                <div
                  inert={open !== 'two-step'}
                  className={cn(
                    'grid transition-[grid-template-rows] duration-300 ease-out',
                    open === 'two-step' ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
                  )}
                >
                  <div className="overflow-hidden">
                    <p className="pb-4 text-[14px] leading-relaxed text-muted">
                      You&apos;ll be asked for a code from your authenticator app when you sign in
                      on a new device. Ask HR if you need to move it to a new phone.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="mt-6 animate-fade-up wh-delay-2 lg:mt-0">
            <button
              type="button"
              onClick={() => setSignOutOpen(true)}
              className="flex w-full items-center gap-3.5 rounded-[14px] border border-danger-line bg-danger px-4 py-3.5 text-left transition hover:brightness-[0.985] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-danger-line/50 lg:px-5"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-[10px] border border-danger-line bg-surface text-danger-ink">
                <SignOutIcon className="size-[18px]" />
              </span>

              <span className="min-w-0 flex-1">
                <span className="block text-[15.5px] font-bold text-danger-ink">Sign out</span>
                <span className="block text-[13.5px] leading-snug text-muted">
                  See you tomorrow, {user.firstName}
                </span>
              </span>

              <ChevronRightIcon className="size-4 shrink-0 text-muted" />
            </button>
          </section>
        </div>
      </div>

      {notice !== null ? (
        <div
          role="status"
          className="fixed inset-x-4 bottom-24 z-40 mx-auto flex max-w-sm animate-fade-up items-center gap-3 rounded-[14px] bg-ink px-4 py-3.5 text-[14px] font-medium leading-snug text-white shadow-[0_12px_32px_rgba(16,24,40,0.28)] lg:inset-x-auto lg:bottom-8 lg:right-8 lg:mx-0"
        >
          <span className="grid size-6 shrink-0 place-items-center rounded-full bg-brand">
            <CheckIcon className="size-3.5" />
          </span>
          <span>{notice}</span>
        </div>
      ) : null}

      <ConfirmDialog
        open={signOutOpen}
        title="Sign out of WorkHeart?"
        description="Your saved changes stay put. You'll need to sign in again to pick up where you left off."
        confirmLabel="Sign out"
        cancelLabel="Stay signed in"
        onConfirm={() => {
          setSignOutOpen(false);
          signOut();
        }}
        onClose={() => setSignOutOpen(false)}
      />
    </PageContainer>
  );
}

function Collapsible({
  title,
  meta,
  open,
  onToggle,
  children,
}: {
  title: string;
  meta: string;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  return (
    <div>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-4 py-4 text-left transition hover:opacity-80 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15"
      >
        <span className="text-[16px] font-bold text-ink">{title}</span>

        <span className="flex items-center gap-3 text-[13.5px] text-muted">
          {meta}
          <ChevronDownIcon
            className={cn('size-4 shrink-0 transition-transform duration-300', open && 'rotate-180')}
          />
        </span>
      </button>

      <div
        inert={!open}
        className={cn(
          'grid transition-[grid-template-rows] duration-300 ease-out',
          open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
        )}
      >
        <div className="overflow-hidden">
          <div className="pb-4">{children}</div>
        </div>
      </div>
    </div>
  );
}
