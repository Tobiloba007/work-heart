'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { BellIcon, SearchIcon } from '@/components/ui/icons';
import { PageContainer } from '@/components/ui/page-container';
import {
  PAID_CLAIMS,
  PAYOUT_CLAIMS,
  PAYOUT_STATUS_LABEL,
  payoutClaimSlug,
  type PaidClaim,
  type PayoutClaim,
} from '../data';
import { cn } from '@/lib/utils';

const CARD =
  'rounded-[20px] border border-edge bg-surface shadow-[0_1px_2px_rgba(16,24,40,0.04),0_2px_6px_rgba(16,24,40,0.05)]';

const PRIMARY_BUTTON =
  'inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-4 text-[14px] font-semibold text-white transition-all duration-200 ease-out hover:bg-brand-hover active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/20 motion-reduce:transition-none motion-reduce:active:scale-100';

const SECONDARY_BUTTON =
  'inline-flex items-center justify-center gap-2 rounded-xl border border-edge bg-surface px-4 text-[14px] font-semibold text-brand transition-all duration-200 ease-out hover:bg-brand-tint-soft active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15 motion-reduce:transition-none motion-reduce:active:scale-100';

const PAID_PILL =
  'inline-flex h-6 shrink-0 items-center rounded-full bg-[#e7f4ee] px-2.5 text-[11.5px] font-semibold text-[#0f7b5f]';

function naira(value: number): string {
  return `₦${value.toLocaleString('en-NG')}`;
}

function StatusPill({ status }: { status: PayoutClaim['status'] }) {
  const tone =
    status === 'verified'
      ? 'bg-[#e7f4ee] text-[#0f7b5f]'
      : status === 'to-verify'
        ? 'bg-[#fdf1e0] text-[#a15c00]'
        : status === 'mismatch'
          ? 'bg-[#fdeceb] text-[#b3261e]'
          : 'bg-page text-muted';

  return (
    <span
      className={cn(
        'inline-flex h-6 shrink-0 items-center rounded-full px-2.5 text-[11.5px] font-semibold',
        tone,
      )}
    >
      {PAYOUT_STATUS_LABEL[status]}
    </span>
  );
}

function Avatar({ initials, tint }: { initials: string; tint: string }) {
  return (
    <span
      className={cn(
        'grid size-10 shrink-0 place-items-center rounded-full text-[12px] font-bold',
        tint,
      )}
    >
      {initials}
    </span>
  );
}

export function PayoutsView() {
  const [tab, setTab] = useState<'to-pay' | 'paid'>('to-pay');
  const [paidIds, setPaidIds] = useState<string[]>([]);
  const [verifiedIds, setVerifiedIds] = useState<string[]>(
    PAYOUT_CLAIMS.filter((claim) => claim.selected).map((claim) => claim.id),
  );
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  function notify(message: string) {
    setToast(message);
  }

  const openClaims = useMemo(
    () => PAYOUT_CLAIMS.filter((claim) => !paidIds.includes(claim.id)),
    [paidIds],
  );

  const paidClaims = useMemo<PaidClaim[]>(
    () => [
      ...PAYOUT_CLAIMS.filter((claim) => paidIds.includes(claim.id)).map((claim) => ({
        id: claim.id,
        name: claim.name,
        initials: claim.initials,
        tint: claim.tint,
        purpose: claim.purpose,
        amount: claim.amount,
        paidAt: 'today, just now',
        bank: claim.bank,
        account: claim.account,
      })),
      ...PAID_CLAIMS,
    ],
    [paidIds],
  );

  const selected = openClaims.filter(
    (claim) => claim.status === 'verified' && verifiedIds.includes(claim.id),
  );
  const selectedTotal = selected.reduce((sum, claim) => sum + claim.amount, 0);
  const openTotal = openClaims.reduce((sum, claim) => sum + claim.amount, 0);

  function toggleSelected(claim: PayoutClaim) {
    setVerifiedIds((prev) =>
      prev.includes(claim.id) ? prev.filter((id) => id !== claim.id) : [...prev, claim.id],
    );
  }

  function markSelectedPaid() {
    if (selected.length === 0) {
      notify('Select at least one verified claim first.');
      return;
    }
    const count = selected.length;
    setPaidIds((prev) => [...prev, ...selected.map((claim) => claim.id)]);
    setVerifiedIds((prev) => prev.filter((id) => !selected.some((claim) => claim.id === id)));
    notify(`${count} claim${count === 1 ? '' : 's'} marked as paid.`);
  }

  return (
    <PageContainer>
      <header className="flex items-center gap-3">
        <h1 className="text-[26px] font-bold leading-tight tracking-[-0.02em] text-ink sm:text-[31px] lg:text-[35px]">
          <span className="lg:hidden">Payouts</span>
          <span className="hidden lg:inline">Expense payouts</span>
        </h1>
        <div className="ml-auto hidden shrink-0 items-center gap-3 lg:flex">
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

      <div className="mt-4 grid grid-cols-2 gap-1 rounded-2xl bg-page p-1 lg:mt-5 lg:max-w-[420px]">
        <button
          type="button"
          onClick={() => setTab('to-pay')}
          aria-pressed={tab === 'to-pay'}
          className={cn(
            'inline-flex h-11 items-center justify-center gap-2 rounded-xl text-[14px] font-semibold transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15 motion-reduce:transition-none',
            tab === 'to-pay'
              ? 'bg-surface text-ink shadow-[0_1px_2px_rgba(16,24,40,0.08)]'
              : 'text-muted hover:text-ink',
          )}
        >
          To pay
          <span
            className={cn(
              'grid h-[22px] min-w-[22px] place-items-center rounded-full px-1.5 text-[11.5px] font-bold tabular-nums',
              tab === 'to-pay' ? 'bg-page text-ink' : 'bg-surface text-muted',
            )}
          >
            {openClaims.length}
          </span>
        </button>
        <button
          type="button"
          onClick={() => setTab('paid')}
          aria-pressed={tab === 'paid'}
          className={cn(
            'inline-flex h-11 items-center justify-center gap-2 rounded-xl text-[14px] font-semibold transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15 motion-reduce:transition-none',
            tab === 'paid'
              ? 'bg-surface text-ink shadow-[0_1px_2px_rgba(16,24,40,0.08)]'
              : 'text-muted hover:text-ink',
          )}
        >
          Paid
        </button>
      </div>

      <div className="mt-4 lg:mt-5 lg:grid lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start lg:gap-5">
        {/* Mobile list */}
        <div className="space-y-2.5 pb-44 lg:hidden">
          {tab === 'to-pay'
            ? openClaims.map((claim) => {
                return (
                  <article
                    key={claim.id}
                    className="animate-fade-up rounded-2xl border border-edge bg-surface px-4 py-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]"
                  >
                    <div className="flex items-start gap-3">
                      <Avatar initials={claim.initials} tint={claim.tint} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-3">
                          <h2 className="truncate text-[15px] font-bold text-ink">{claim.name}</h2>
                          <p className="shrink-0 text-[15px] font-bold tabular-nums text-ink">
                            {naira(claim.amount)}
                          </p>
                        </div>
                        <p className="mt-0.5 text-[12.5px] leading-snug text-muted">
                          {claim.purpose} · HR approved {claim.approvedAt}
                        </p>
                      </div>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between gap-3">
                      <p className="truncate text-[12.5px] text-muted">
                        {claim.bank} ••••{claim.account}
                      </p>
                      <StatusPill status={claim.status} />
                    </div>

                    {claim.status === 'verified' ? (
                      <div className="mt-3 grid grid-cols-2 gap-2.5">
                        <Link
                          href={`/payouts/${payoutClaimSlug(claim.name)}`}
                          className={cn(SECONDARY_BUTTON, 'h-11 w-full')}
                        >
                          Review
                        </Link>
                        <button
                          type="button"
                          onClick={() => toggleSelected(claim)}
                          className={cn(PRIMARY_BUTTON, 'h-11 w-full')}
                        >
                          Mark as paid
                        </button>
                      </div>
                    ) : null}

                    {claim.status === 'to-verify' || claim.status === 'mismatch' ? (
                      <Link
                        href={`/payouts/${payoutClaimSlug(claim.name)}`}
                        className={cn(SECONDARY_BUTTON, 'mt-3 h-11 w-full')}
                      >
                        Verify receipt
                      </Link>
                    ) : null}

                    {claim.status === 'needs-approver' ? (
                      <p className="mt-3 text-[12px] leading-relaxed text-muted">
                        You can&apos;t pay your own claim. Another approver must.
                      </p>
                    ) : null}
                  </article>
                );
              })
            : paidClaims.map((claim) => (
                <article
                  key={claim.id}
                  className="animate-fade-up rounded-2xl border border-edge bg-surface px-4 py-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]"
                >
                  <div className="flex items-start gap-3">
                    <Avatar initials={claim.initials} tint={claim.tint} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <h2 className="truncate text-[15px] font-bold text-ink">{claim.name}</h2>
                        <p className="shrink-0 text-[15px] font-bold tabular-nums text-ink">
                          {naira(claim.amount)}
                        </p>
                      </div>
                      <p className="mt-0.5 truncate text-[12.5px] leading-snug text-muted">
                        {claim.purpose} · {claim.bank} ••••{claim.account}
                      </p>
                    </div>
                  </div>
                  <div className="mt-2.5 flex justify-end">
                    <span className={PAID_PILL}>Paid {claim.paidAt}</span>
                  </div>
                </article>
              ))}

          <p className="rounded-2xl bg-page px-4 py-3 text-[12px] leading-relaxed text-muted">
            When you mark a claim as paid, it moves from &ldquo;With HR&rdquo; to &ldquo;Paid&rdquo;
            on the employee&apos;s Requests screen.
          </p>
        </div>

        {/* Desktop table */}
        {tab === 'to-pay' ? (
          <section className={cn(CARD, 'hidden animate-fade-up px-5 py-5 lg:block')}>
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-[16px] font-bold text-ink">Approved by HR</h2>
              <span className="shrink-0 rounded-full bg-page px-2.5 py-1 text-[12px] font-semibold text-muted">
                {openClaims.length} claims · {naira(openTotal)}
              </span>
            </div>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-right text-[12.5px] tabular-nums">
                <thead>
                  <tr className="text-[12px] font-medium text-muted">
                    <th scope="col" className="pb-3 pr-2 text-left font-medium">
                      Employee
                    </th>
                    <th scope="col" className="whitespace-nowrap px-2 pb-3 font-medium">
                      Amount
                    </th>
                    <th scope="col" className="whitespace-nowrap px-2 pb-3 text-left font-medium">
                      Approved
                    </th>
                    <th scope="col" className="whitespace-nowrap pb-3 pl-2 text-left font-medium">
                      Receipt
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {openClaims.map((claim) => (
                    <tr key={claim.id} className="border-t border-line">
                      <td className="py-3 pr-2 text-left">
                        <div className="flex items-center gap-2.5">
                          <Avatar initials={claim.initials} tint={claim.tint} />
                          <Link
                            href={`/payouts/${payoutClaimSlug(claim.name)}`}
                            className="min-w-0 hover:underline"
                          >
                            <span className="block truncate font-semibold text-ink">
                              {claim.name}
                            </span>
                            <span className="block truncate text-[11.5px] text-muted">
                              {claim.purpose}
                            </span>
                          </Link>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-2 py-3 font-semibold text-ink">
                        {naira(claim.amount)}
                      </td>
                      <td className="whitespace-nowrap px-2 py-3 text-left text-muted">
                        HR approved {claim.approvedAt}
                      </td>
                      <td className="whitespace-nowrap py-3 pl-2 text-left">
                        <StatusPill status={claim.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ) : (
          <section className={cn(CARD, 'hidden animate-fade-up px-5 py-5 lg:block')}>
            <h2 className="text-[16px] font-bold text-ink">Paid this month</h2>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-right text-[12.5px] tabular-nums">
                <thead>
                  <tr className="text-[12px] font-medium text-muted">
                    <th scope="col" className="pb-3 pr-2 text-left font-medium">
                      Employee
                    </th>
                    <th scope="col" className="whitespace-nowrap px-2 pb-3 font-medium">
                      Amount
                    </th>
                    <th scope="col" className="whitespace-nowrap px-2 pb-3 text-left font-medium">
                      Paid
                    </th>
                    <th scope="col" className="whitespace-nowrap pb-3 pl-2 text-left font-medium">
                      Bank account
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {paidClaims.map((claim) => (
                    <tr key={claim.id} className="border-t border-line">
                      <td className="py-3 pr-2 text-left">
                        <div className="flex items-center gap-2.5">
                          <Avatar initials={claim.initials} tint={claim.tint} />
                          <span className="min-w-0">
                            <span className="block truncate font-semibold text-ink">
                              {claim.name}
                            </span>
                            <span className="block truncate text-[11.5px] text-muted">
                              {claim.purpose}
                            </span>
                          </span>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-2 py-3 font-semibold text-ink">
                        {naira(claim.amount)}
                      </td>
                      <td className="whitespace-nowrap px-2 py-3 text-left text-muted">
                        Paid {claim.paidAt}
                      </td>
                      <td className="whitespace-nowrap py-3 pl-2 text-left text-muted">
                        {claim.bank} ••••{claim.account}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Desktop rail */}
        <aside className="hidden space-y-4 lg:block">
          <section className={cn(CARD, 'animate-fade-up px-5 py-5')}>
            <p className="text-[15px] font-bold text-ink">Ready to pay</p>
            <p className="mt-1 text-[28px] font-bold tracking-[-0.02em] tabular-nums text-ink">
              {naira(selectedTotal)}
            </p>
            <p className="mt-1 text-[12px] text-muted">
              {selected.length} verified claim{selected.length === 1 ? '' : 's'} selected
            </p>
            <div className="mt-4 space-y-2.5">
              <button
                type="button"
                onClick={markSelectedPaid}
                className={cn(PRIMARY_BUTTON, 'h-12 w-full')}
              >
                Mark {selected.length} as paid
              </button>
              <button
                type="button"
                onClick={() => notify('Bank file (CSV) is downloading.')}
                className={cn(SECONDARY_BUTTON, 'h-12 w-full')}
              >
                Export bank file (CSV)
              </button>
            </div>
            <p className="mt-4 text-[12px] leading-relaxed text-muted">
              3 claims need attention: one receipt to verify, one amount that doesn&apos;t match, and
              your own claim, which another approver must pay. Payments above ₦100,000 need CFO
              release.
            </p>
          </section>

          <section className={cn(CARD, 'animate-fade-up px-5 py-5')}>
            <p className="text-[15px] font-bold text-ink">What Ada sees</p>
            <p className="mt-2 text-[12px] font-semibold text-muted">Now</p>
            <ol className="mt-2 space-y-3">
              {[
                ['Line Manager approved', 'Mon 9 Nov, 10:40'],
                ['HR approved', 'Tue 10 Nov, 11:05'],
              ].map(([title, when]) => (
                <li key={title} className="flex gap-2.5">
                  <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-[#0f7b5f] text-white">
                    <svg
                      viewBox="0 0 24 24"
                      className="size-2.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      aria-hidden
                    >
                      <path d="m5 13 4 4L19 7" />
                    </svg>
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
                  <span className="block text-[12.5px] font-semibold text-[#a15c00]">
                    Finance payout
                  </span>
                  <span className="block text-[11.5px] text-muted">Waiting for payment</span>
                </span>
              </li>
            </ol>

            <p className="mt-4 text-[12px] font-semibold text-muted">After you mark it as paid</p>
            <ol className="mt-2 space-y-3">
              {[
                ['Line Manager approved', 'Mon 9 Nov, 10:40'],
                ['HR approved', 'Tue 10 Nov, 11:05'],
                ['Paid', 'Tue 10 Nov, 14:20 · GTBank ••••4821'],
              ].map(([title, when]) => (
                <li key={title} className="flex gap-2.5">
                  <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-[#0f7b5f] text-white">
                    <svg
                      viewBox="0 0 24 24"
                      className="size-2.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      aria-hidden
                    >
                      <path d="m5 13 4 4L19 7" />
                    </svg>
                  </span>
                  <span>
                    <span className="block text-[12.5px] font-semibold text-ink">{title}</span>
                    <span className="block text-[11.5px] text-muted">{when}</span>
                  </span>
                </li>
              ))}
            </ol>

            <p className="mt-4 text-[12px] leading-relaxed text-muted">
              The request moves from &ldquo;With HR&rdquo; to &ldquo;Paid&rdquo; on Ada&apos;s
              Requests screen, and she gets a notification.
            </p>
          </section>
        </aside>
      </div>

      {/* Mobile sticky action bar */}
      <div className="fixed inset-x-0 bottom-[72px] z-40 border-t border-line bg-surface px-4 py-3 lg:hidden">
        <div className="flex items-center justify-between gap-3">
          <p className="text-[12px] text-muted">
            {selected.length} verified claim{selected.length === 1 ? '' : 's'} selected
          </p>
          <p className="text-[15px] font-bold tabular-nums text-ink">{naira(selectedTotal)}</p>
        </div>
        <div className="mt-2 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => notify('Bank file is downloading.')}
            className={cn(SECONDARY_BUTTON, 'h-11 w-full text-ink')}
          >
            Export bank file
          </button>
          <button
            type="button"
            onClick={markSelectedPaid}
            className={cn(PRIMARY_BUTTON, 'h-11 w-full')}
          >
            Mark {selected.length} as paid
          </button>
        </div>
      </div>

      {toast ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-24 left-1/2 z-50 w-max max-w-[calc(100vw-2.5rem)] -translate-x-1/2 animate-fade-up rounded-xl bg-ink px-4 py-2.5 text-center text-[14px] font-medium text-white shadow-lg motion-reduce:animate-none lg:bottom-8"
        >
          {toast}
        </div>
      ) : null}
    </PageContainer>
  );
}
