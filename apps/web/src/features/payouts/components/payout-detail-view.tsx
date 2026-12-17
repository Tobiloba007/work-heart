'use client';

import Link from 'next/link';
import { useEffect, useState, type ReactNode } from 'react';
import { BellIcon, ChevronLeftIcon, SearchIcon } from '@/components/ui/icons';
import { PageContainer } from '@/components/ui/page-container';
import { payoutDetailFor, type PayoutClaim } from '../data';
import { cn } from '@/lib/utils';

const CARD =
  'rounded-[20px] border border-edge bg-surface shadow-[0_1px_2px_rgba(16,24,40,0.04),0_2px_6px_rgba(16,24,40,0.05)]';

const PRIMARY_BUTTON =
  'inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-4 text-[14px] font-semibold text-white transition-all duration-200 ease-out hover:bg-brand-hover active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/20 motion-reduce:transition-none motion-reduce:active:scale-100';

const SECONDARY_BUTTON =
  'inline-flex items-center justify-center gap-2 rounded-xl border border-edge bg-surface px-4 text-[14px] font-semibold text-brand transition-all duration-200 ease-out hover:bg-brand-tint-soft active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15 motion-reduce:transition-none motion-reduce:active:scale-100';

const DANGER_BUTTON =
  'inline-flex items-center justify-center gap-2 rounded-xl border border-[#f2c9c5] bg-surface px-4 text-[14px] font-semibold text-[#b3261e] transition-all duration-200 ease-out hover:bg-[#fdeceb] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#b3261e]/15 motion-reduce:transition-none motion-reduce:active:scale-100';

function naira(value: number): string {
  return `₦${value.toLocaleString('en-NG')}`;
}

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d="m5 13 4 4L19 7" />
    </svg>
  );
}

function Row({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-t border-line py-3 first:border-t-0 first:pt-0">
      <dt className="shrink-0 text-[12.5px] text-muted">{label}</dt>
      <dd className="text-right text-[13px] font-semibold text-ink">{value}</dd>
    </div>
  );
}

function Receipt({ claim }: { claim: PayoutClaim }) {
  const detail = payoutDetailFor(claim);
  const total = detail.lines.reduce((sum, line) => sum + line.amount, 0);

  return (
    <div className="rounded-[14px] bg-[#f4f2ef] px-4 py-6">
      <div className="mx-auto w-full max-w-[260px] rounded-md bg-white px-4 py-5 shadow-[0_1px_3px_rgba(16,24,40,0.12)]">
        <p className="text-center text-[12.5px] font-bold uppercase tracking-[0.02em] text-ink">
          {detail.merchant}
        </p>
        <p className="mt-0.5 text-center text-[10.5px] text-muted">{detail.merchantSub}</p>
        <div className="mt-3 border-t border-dashed border-[#d7d2ca] pt-2.5">
          {[
            { label: 'Date', value: detail.receiptDate },
            ...detail.lines.map((line) => ({
              label: line.label,
              value: line.amount.toLocaleString('en-NG', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              }),
            })),
          ].map((item) => (
            <div key={item.label} className="flex items-center justify-between gap-3 py-1">
              <span className="text-[10px] text-muted">{item.label}</span>
              <span className="text-[10px] tabular-nums text-ink">{item.value}</span>
            </div>
          ))}
        </div>
        <div className="mt-2 flex items-center justify-between gap-3 border-t border-[#d7d2ca] pt-2">
          <span className="text-[11px] font-bold text-ink">TOTAL</span>
          <span className="text-[11px] font-bold tabular-nums text-ink">
            ₦{total.toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        </div>
        <p className="mt-5 text-center text-[9.5px] text-muted">{detail.receiptNote}</p>
      </div>
    </div>
  );
}

function Timeline() {
  const now = [
    ['Line Manager approved', 'Mon 9 Nov, 10:40'],
    ['HR approved', 'Tue 10 Nov, 11:05'],
  ];
  const after = [
    ['Line Manager approved', 'Mon 9 Nov, 10:40'],
    ['HR approved', 'Tue 10 Nov, 11:05'],
    ['Paid', 'Tue 10 Nov, 14:20 · GTBank ••••4821'],
  ];

  return (
    <>
      <p className="mt-2 text-[12px] font-semibold text-muted">Now</p>
      <ol className="mt-2 space-y-3">
        {now.map(([title, when]) => (
          <li key={title} className="flex gap-2.5">
            <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-[#0f7b5f] text-white">
              <CheckIcon className="size-2.5" />
            </span>
            <span>
              <span className="block text-[12.5px] font-semibold text-ink">{title}</span>
              <span className="block text-[11.5px] text-muted">{when}</span>
            </span>
          </li>
        ))}
        <li className="flex gap-2.5">
          <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full border-2 border-[#dc8b1f] bg-[#fdf1e0]">
            <span className="size-1.5 rounded-full bg-[#dc8b1f]" />
          </span>
          <span>
            <span className="block text-[12.5px] font-semibold text-[#a15c00]">Finance payout</span>
            <span className="block text-[11.5px] text-muted">Waiting for payment</span>
          </span>
        </li>
      </ol>

      <p className="mt-4 text-[12px] font-semibold text-muted">After you mark it as paid</p>
      <ol className="mt-2 space-y-3">
        {after.map(([title, when]) => (
          <li key={title} className="flex gap-2.5">
            <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-[#0f7b5f] text-white">
              <CheckIcon className="size-2.5" />
            </span>
            <span>
              <span className="block text-[12.5px] font-semibold text-ink">{title}</span>
              <span className="block text-[11.5px] text-muted">{when}</span>
            </span>
          </li>
        ))}
      </ol>
    </>
  );
}

export function PayoutDetailView({ claim }: { claim: PayoutClaim }) {
  const detail = payoutDetailFor(claim);
  const [verified, setVerified] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  function notify(message: string) {
    setToast(message);
  }

  const checks = [
    {
      title: 'Amount matches the receipt',
      detail: `${naira(claim.amount)} claimed · ${naira(claim.amount)} on the receipt`,
    },
    {
      title: 'Receipt date is within the policy window',
      detail: `${detail.claimDate} · claimed within 30 days`,
    },
    {
      title: 'Within the travel policy',
      detail: `Under the ₦50,000 limit, so no CEO sign-off needed`,
    },
    {
      title: 'Approved by manager and HR',
      detail: 'Emeka Nwosu, then Ngozi Adeyemi',
    },
  ];

  return (
    <PageContainer>
      {/* Mobile header */}
      <div className="flex items-center gap-3 lg:hidden">
        <Link
          href="/payouts"
          aria-label="Back to payouts"
          className="grid size-11 shrink-0 place-items-center rounded-[14px] border border-edge bg-surface text-ink transition hover:bg-page focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15 motion-reduce:transition-none"
        >
          <ChevronLeftIcon className="size-5" />
        </Link>
        <h1 className="text-[22px] font-bold leading-tight tracking-[-0.02em] text-ink">
          Verify and pay
        </h1>
      </div>

      {/* Desktop header */}
      <header className="hidden items-center gap-3 lg:flex">
        <Link
          href="/payouts"
          aria-label="Back to payouts"
          className="grid size-11 shrink-0 place-items-center rounded-[14px] border border-edge bg-surface text-ink transition hover:bg-page focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15 motion-reduce:transition-none"
        >
          <ChevronLeftIcon className="size-5" />
        </Link>
        <p className="text-[14px] text-muted">
          Payouts /{' '}
          <span className="text-[20px] font-bold tracking-[-0.01em] text-ink">Verify and pay</span>
        </p>
        <div className="ml-auto flex shrink-0 items-center gap-3">
          <div className="relative">
            <SearchIcon className="pointer-events-none absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-muted" />
            <input
              type="search"
              aria-label="Search"
              placeholder="Search"
              className="h-11 w-[180px] rounded-full border border-line bg-surface pl-11 pr-4 text-[14px] text-ink outline-none transition placeholder:text-muted focus:border-brand focus:ring-4 focus:ring-brand/10 motion-reduce:transition-none xl:w-[260px]"
            />
          </div>
          <button
            type="button"
            aria-label="Notifications, 3 unread"
            onClick={() => notify('Notifications opened.')}
            className="relative grid size-11 shrink-0 place-items-center rounded-full border border-edge bg-surface text-ink transition hover:bg-page focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15 motion-reduce:transition-none"
          >
            <BellIcon className="size-[18px]" />
            <span className="absolute -right-1 -top-1 grid size-[20px] place-items-center rounded-full bg-danger-ink text-[11px] font-bold text-white ring-2 ring-page">
              3
            </span>
          </button>
        </div>
      </header>

      <div className="mt-5 pb-32 lg:mt-6 lg:grid lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start lg:gap-5 lg:pb-10">
        <div className="space-y-4">
          {/* Claim card */}
          <section className={cn(CARD, 'animate-fade-up px-4 py-4 lg:px-6 lg:py-6')}>
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <span
                  className={cn(
                    'grid size-11 shrink-0 place-items-center rounded-full text-[13px] font-bold',
                    claim.tint,
                  )}
                >
                  {claim.initials}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[15.5px] font-bold text-ink">{claim.name}</p>
                  <p className="truncate text-[12px] text-muted">
                    {claim.name === 'Ada Okafor' ? 'Product Designer' : 'Employee'} · Design team
                  </p>
                </div>
              </div>
              <span className="inline-flex h-6 shrink-0 items-center rounded-full bg-[#fbf0e2] px-2.5 text-[11.5px] font-semibold text-[#8a5b1c]">
                Travel
              </span>
            </div>

            <dl className="mt-4">
              <Row label="Claim" value={`${claim.purpose} · ${detail.claimDate}`} />
              <Row label="Amount" value={naira(claim.amount)} />
              <div className="hidden lg:block">
                <Row label="Description" value={detail.description} />
              </div>
              <Row
                label="Pay into"
                value={
                  <>
                    <span className="lg:hidden">
                      {claim.bank} ••••{claim.account} (name matches)
                    </span>
                    <span className="hidden lg:inline">
                      {claim.bank} ••••{claim.account} · {detail.accountName} (name matches)
                    </span>
                  </>
                }
              />
            </dl>
          </section>

          {/* Receipt card */}
          <section className={cn(CARD, 'animate-fade-up px-4 py-4 lg:px-6 lg:py-6')}>
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-[15.5px] font-bold text-ink">Receipt</h2>
              <div className="hidden gap-2 lg:flex">
                <button
                  type="button"
                  onClick={() => notify('Receipt opened at full size.')}
                  className="inline-flex h-9 items-center justify-center rounded-lg border border-edge bg-surface px-3 text-[12.5px] font-semibold text-brand transition-all duration-200 ease-out hover:bg-brand-tint-soft focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15 motion-reduce:transition-none"
                >
                  Zoom
                </button>
                <button
                  type="button"
                  onClick={() => notify('Receipt is downloading.')}
                  className="inline-flex h-9 items-center justify-center rounded-lg border border-edge bg-surface px-3 text-[12.5px] font-semibold text-brand transition-all duration-200 ease-out hover:bg-brand-tint-soft focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15 motion-reduce:transition-none"
                >
                  Download
                </button>
              </div>
            </div>

            <div className="mt-3">
              <Receipt claim={claim} />
            </div>
          </section>

          {/* Checks — mobile only (desktop shows them in the rail) */}
          <section className={cn(CARD, 'animate-fade-up px-4 py-4 lg:hidden')}>
            <h2 className="text-[15.5px] font-bold text-ink">Checks</h2>
            <ul className="mt-2">
              {checks.map((check) => (
                <li key={check.title} className="flex gap-3 border-t border-line py-3 first:border-t-0">
                  <span className="mt-0.5 grid size-[22px] shrink-0 place-items-center rounded-full bg-[#0f7b5f] text-white">
                    <CheckIcon className="size-3" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[13px] font-semibold text-ink">{check.title}</span>
                    <span className="mt-0.5 block text-[11.5px] leading-relaxed text-muted">
                      {check.detail}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-2 flex items-center justify-between gap-3 border-t border-line pt-3">
              <span className="text-[13.5px] font-semibold text-ink">Receipt verified</span>
              <button
                type="button"
                role="switch"
                aria-checked={verified}
                aria-label="Receipt verified"
                onClick={() => {
                  setVerified((prev) => !prev);
                  notify(verified ? 'Receipt marked as not verified.' : 'Receipt verified.');
                }}
                className={cn(
                  'relative h-[26px] w-[46px] shrink-0 rounded-full transition-colors duration-200 ease-out focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/20 motion-reduce:transition-none',
                  verified ? 'bg-[#0f7b5f]' : 'bg-[#d5d8dd]',
                )}
              >
                <span
                  className={cn(
                    'absolute left-[2px] top-[2px] size-[22px] rounded-full bg-white shadow transition-transform duration-200 ease-out motion-reduce:transition-none',
                    verified ? 'translate-x-[20px]' : 'translate-x-0',
                  )}
                />
              </button>
            </div>
          </section>

          {/* What Ada sees — mobile */}
          <section className={cn(CARD, 'animate-fade-up px-4 py-4 lg:hidden')}>
            <h2 className="text-[15.5px] font-bold text-ink">
              What {detail.accountName.split(' ')[0]} sees
            </h2>
            <Timeline />
          </section>
        </div>

        {/* Desktop rail */}
        <aside className="hidden space-y-4 lg:block">
          <section className={cn(CARD, 'animate-fade-up px-5 py-5')}>
            <h2 className="text-[16px] font-bold text-ink">Verify and pay</h2>
            <ul className="mt-2">
              {checks.map((check) => (
                <li
                  key={check.title}
                  className="flex gap-3 border-t border-line py-3 first:border-t-0"
                >
                  <span className="mt-0.5 grid size-[22px] shrink-0 place-items-center rounded-full bg-[#0f7b5f] text-white">
                    <CheckIcon className="size-3" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[13px] font-semibold text-ink">{check.title}</span>
                    <span className="mt-0.5 block text-[11.5px] leading-relaxed text-muted">
                      {check.detail}
                    </span>
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-2 flex items-center justify-between gap-3 border-t border-line pt-3">
              <span className="text-[13.5px] font-semibold text-ink">Receipt verified</span>
              <button
                type="button"
                role="switch"
                aria-checked={verified}
                aria-label="Receipt verified"
                onClick={() => {
                  setVerified((prev) => !prev);
                  notify(verified ? 'Receipt marked as not verified.' : 'Receipt verified.');
                }}
                className={cn(
                  'relative h-[26px] w-[46px] shrink-0 rounded-full transition-colors duration-200 ease-out focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/20 motion-reduce:transition-none',
                  verified ? 'bg-[#0f7b5f]' : 'bg-[#d5d8dd]',
                )}
              >
                <span
                  className={cn(
                    'absolute left-[2px] top-[2px] size-[22px] rounded-full bg-white shadow transition-transform duration-200 ease-out motion-reduce:transition-none',
                    verified ? 'translate-x-[20px]' : 'translate-x-0',
                  )}
                />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => notify('Problem flagged. HR has been notified.')}
                className={cn(DANGER_BUTTON, 'h-11 w-full')}
              >
                Flag a problem
              </button>
              <button
                type="button"
                onClick={() => notify(`${claim.name} marked as paid.`)}
                className={cn(PRIMARY_BUTTON, 'h-11 w-full')}
              >
                Mark as paid
              </button>
            </div>
          </section>

          <section className={cn(CARD, 'animate-fade-up px-5 py-5')}>
            <h2 className="text-[16px] font-bold text-ink">
              What {detail.accountName.split(' ')[0]} sees
            </h2>
            <Timeline />
            <p className="mt-4 text-[12px] leading-relaxed text-muted">
              The request moves from &ldquo;With HR&rdquo; to &ldquo;Paid&rdquo; on{' '}
              {detail.accountName.split(' ')[0]}&apos;s Requests screen, and she gets a notification.
            </p>
          </section>
        </aside>
      </div>

      {/* Mobile footer actions */}
      <div className="fixed inset-x-0 bottom-[72px] z-40 border-t border-line bg-surface px-4 py-3 lg:hidden">
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => notify('Problem flagged. HR has been notified.')}
            className={cn(DANGER_BUTTON, 'h-12 w-full')}
          >
            Flag a problem
          </button>
          <button
            type="button"
            onClick={() => notify(`${claim.name} marked as paid.`)}
            className={cn(PRIMARY_BUTTON, 'h-12 w-full')}
          >
            Mark as paid
          </button>
        </div>
      </div>

      {toast ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-40 left-1/2 z-50 w-max max-w-[calc(100vw-2.5rem)] -translate-x-1/2 rounded-xl bg-ink px-4 py-2.5 text-center text-[14px] font-medium text-white shadow-lg lg:bottom-8"
        >
          {toast}
        </div>
      ) : null}
    </PageContainer>
  );
}
