'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Logo } from '@/components/brand/logo';
import { BellIcon, CheckIcon, ChevronLeftIcon, SearchIcon } from '@/components/ui/icons';
import { PageContainer } from '@/components/ui/page-container';
import { Panel } from '@/features/overview/components/panel';
import type { PayrollEmployee } from '@/features/finance/payroll-data';
import { cn } from '@/lib/utils';

const CARD =
  'rounded-[20px] border border-edge bg-surface shadow-[0_1px_2px_rgba(16,24,40,0.04),0_2px_6px_rgba(16,24,40,0.05)]';

const PRIMARY_BUTTON =
  'inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand px-4 text-[14px] font-semibold text-white transition-all duration-200 ease-out hover:bg-brand-hover active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/20 motion-reduce:transition-none motion-reduce:active:scale-100';

const SECONDARY_BUTTON =
  'inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-edge bg-surface px-4 text-[14px] font-semibold text-brand transition-all duration-200 ease-out hover:bg-brand-tint-soft active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15 motion-reduce:transition-none motion-reduce:active:scale-100';

function naira(value: number): string {
  return `₦${value.toLocaleString('en-NG')}`;
}

function GeneratedBanner({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'flex items-center gap-2.5 rounded-[14px] bg-[#f2f8f5] px-4 py-3.5 text-[13px] font-semibold leading-snug text-[#0f7b5f]',
        className,
      )}
    >
      <span className="grid size-6 shrink-0 place-items-center rounded-full bg-[#0f7b5f] text-white">
        <CheckIcon className="size-3.5" />
      </span>
      128 payslips generated · emailed at 09:32
    </div>
  );
}

export function PayslipView({ employee }: { employee: PayrollEmployee }) {
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  function notify(message: string) {
    setToast(message);
  }

  const displayName = employee.mobileName ?? employee.name;
  const firstName = displayName.split(' ')[0];
  const employeeId = 'BL-0142';

  const basic = Math.round(employee.gross * 0.5);
  const housing = Math.round(employee.gross * 0.25);
  const transport = Math.round(employee.gross * 0.15);
  const other = employee.gross - basic - housing - transport;

  const earnings = [
    { label: 'Basic salary', value: basic },
    { label: 'Housing', value: housing },
    { label: 'Transport', value: transport },
    { label: 'Other allowances', value: other },
  ];

  const deductions = [
    { label: 'PAYE tax', value: employee.paye },
    { label: 'Pension (8%)', value: employee.pension },
    { label: 'National Housing Fund (2.5%)', value: employee.nhf },
  ];

  const totalDeductions = employee.gross - employee.net;

  return (
    <PageContainer>
      {/* Mobile header */}
      <div className="flex items-center gap-3 lg:hidden">
        <Link
          href="/payroll"
          aria-label="Back to payroll"
          className="grid size-11 shrink-0 place-items-center rounded-[14px] border border-edge bg-surface text-ink transition hover:bg-page focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15 motion-reduce:transition-none"
        >
          <ChevronLeftIcon className="size-[20px]" />
        </Link>
        <h1 className="text-[22px] font-bold leading-tight tracking-[-0.02em] text-ink">
          Payslip
        </h1>
      </div>

      {/* Desktop header */}
      <header className="hidden items-center gap-3 lg:flex">
        <Link
          href="/payroll"
          aria-label="Back to payroll"
          className="grid size-11 shrink-0 place-items-center rounded-[14px] border border-edge bg-surface text-ink transition hover:bg-page focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15 motion-reduce:transition-none"
        >
          <ChevronLeftIcon className="size-[20px]" />
        </Link>
        <p className="text-[14px] text-muted">
          Payroll / <span className="text-[20px] font-bold tracking-[-0.01em] text-ink">Payslip</span>
        </p>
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
          <Link
            href="/notices"
            aria-label="Notifications, 3 unread"
            className="relative grid size-11 shrink-0 place-items-center rounded-full border border-edge bg-surface text-ink transition hover:bg-page focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15 motion-reduce:transition-none"
          >
            <BellIcon className="size-[18px]" />
            <span className="absolute -right-1 -top-1 grid size-[20px] place-items-center rounded-full bg-danger-ink text-[11px] font-bold text-white ring-2 ring-page">
              3
            </span>
          </Link>
        </div>
      </header>

      <div className="mt-5 lg:mt-6 lg:grid lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start lg:gap-5">
        {/* Payslip card */}
        <Panel className={cn(CARD, 'animate-fade-up px-4 py-4 lg:px-6 lg:py-6')}>
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <Logo className="size-10 shrink-0" />
              <div className="min-w-0">
                <p className="truncate text-[15px] font-bold text-ink">Brightfield Logistics</p>
                <p className="text-[12px] text-muted">Payslip · November 2026</p>
              </div>
            </div>
            <span className="inline-flex h-6 shrink-0 items-center rounded-full bg-[#e7f4ee] px-2.5 text-[11.5px] font-semibold text-[#0f7b5f] lg:text-[12px]">
              <span className="lg:hidden">Paid</span>
              <span className="hidden lg:inline">Paid Fri 27 Nov</span>
            </span>
          </div>

          <div className="mt-4 flex items-center gap-3 rounded-[14px] border border-line px-3.5 py-3">
            <span
              className={cn(
                'grid size-10 shrink-0 place-items-center rounded-full text-[12px] font-bold',
                employee.tint,
              )}
            >
              {employee.initials}
            </span>
            <div className="min-w-0">
              <p className="truncate text-[14.5px] font-bold text-ink">
                <span className="lg:hidden">{displayName}</span>
                <span className="hidden lg:inline">{employee.name}</span>
              </p>
              <p className="truncate text-[12px] text-muted">
                <span className="lg:hidden">
                  {employee.role} · GTBank ••••4821
                </span>
                <span className="hidden lg:inline">
                  {employee.role} · {employeeId} · GTBank ••••4821
                </span>
              </p>
            </div>
          </div>

          <div className="mt-5 grid gap-6 lg:grid-cols-2 lg:gap-8">
            <section>
              <h2 className="text-[11.5px] font-bold uppercase tracking-[0.06em] text-muted">
                Earnings
              </h2>
              <dl className="mt-1 divide-y divide-hairline">
                {earnings.map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between gap-3 py-2.5"
                  >
                    <dt className="text-[13.5px] text-muted">{row.label}</dt>
                    <dd className="text-[13.5px] font-semibold tabular-nums text-ink">
                      {naira(row.value)}
                    </dd>
                  </div>
                ))}
              </dl>
              <div className="flex items-center justify-between gap-3 border-t border-line py-2.5">
                <span className="text-[13.5px] font-bold text-ink">Gross pay</span>
                <span className="text-[13.5px] font-bold tabular-nums text-ink">
                  {naira(employee.gross)}
                </span>
              </div>
            </section>

            <section>
              <h2 className="text-[11.5px] font-bold uppercase tracking-[0.06em] text-muted">
                Deductions
              </h2>
              <dl className="mt-1 divide-y divide-hairline">
                {deductions.map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between gap-3 py-2.5"
                  >
                    <dt className="min-w-0 text-[13.5px] text-muted">{row.label}</dt>
                    <dd className="shrink-0 text-[13.5px] font-semibold tabular-nums text-ink">
                      {naira(row.value)}
                    </dd>
                  </div>
                ))}
              </dl>
              <div className="flex items-center justify-between gap-3 border-t border-line py-2.5">
                <span className="text-[13.5px] font-bold text-ink">Total deductions</span>
                <span className="text-[13.5px] font-bold tabular-nums text-ink">
                  {naira(totalDeductions)}
                </span>
              </div>
            </section>
          </div>

          <div className="mt-4 flex items-center justify-between gap-3 rounded-[14px] bg-[#f2f8f5] px-4 py-4">
            <span className="text-[14.5px] font-bold text-ink">Net pay</span>
            <span className="text-[22px] font-bold tabular-nums text-[#1f6f5c] lg:text-[28px]">
              {naira(employee.net)}
            </span>
          </div>

          <div className="mt-3 rounded-[14px] bg-page px-4 py-3.5">
            <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-muted">
              <span className="lg:hidden">Paid by the company, not deducted:</span>
              <span className="hidden lg:inline">
                Paid by the company (not deducted from you)
              </span>
            </p>
            <div className="mt-2 hidden space-y-1.5 lg:block">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[13px] text-muted">Employer pension (10%)</span>
                <span className="text-[13px] font-bold tabular-nums text-ink">
                  {naira(employee.employerPension)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-[13px] text-muted">NSITF (1%)</span>
                <span className="text-[13px] font-bold tabular-nums text-ink">
                  {naira(employee.nsitf)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-[13px] text-muted">ITF (1%, set aside monthly)</span>
                <span className="text-[13px] font-bold tabular-nums text-ink">
                  {naira(employee.itf)}
                </span>
              </div>
            </div>
            <p className="mt-2 text-[12.5px] leading-relaxed text-muted lg:hidden">
              Employer pension (10%) {naira(employee.employerPension)}
              <br />
              NSITF (1%) {naira(employee.nsitf)} · ITF (1%) {naira(employee.itf)}
            </p>
          </div>

          <GeneratedBanner className="mt-4 lg:hidden" />

          <p className="mt-3 text-[12px] leading-relaxed text-muted">
            Generated by WorkHeart · Confidential. Sample figures.
          </p>
        </Panel>

        {/* Desktop sidebar */}
        <aside className="hidden lg:block">
          <Panel className={cn(CARD, 'animate-fade-up px-5 py-5')}>
            <h2 className="text-[16px] font-bold text-ink">Payslips</h2>
            <GeneratedBanner className="mt-3" />
            <div className="mt-4 space-y-2.5">
              <button
                type="button"
                onClick={() => notify('Payslip PDF is downloading.')}
                className={cn(PRIMARY_BUTTON, 'h-12 w-full')}
              >
                Download PDF
              </button>
              <button
                type="button"
                onClick={() => notify(`Payslip re-sent to ${firstName}.`)}
                className={cn(SECONDARY_BUTTON, 'h-12 w-full')}
              >
                Send to {firstName} again
              </button>
              <button
                type="button"
                onClick={() => notify('All 128 payslips are being zipped.')}
                className={cn(SECONDARY_BUTTON, 'h-12 w-full')}
              >
                Download all 128 (ZIP)
              </button>
            </div>
            <p className="mt-4 text-[12px] leading-relaxed text-muted">
              Employees see their payslip under Profile, Payslips, from the pay date.
            </p>
          </Panel>
        </aside>
      </div>

      {/* Mobile actions */}
      <div className="mt-4 grid grid-cols-2 gap-2.5 pb-10 lg:hidden">
        <button
          type="button"
          onClick={() => notify(`Payslip re-sent to ${firstName}.`)}
          className={cn(SECONDARY_BUTTON, 'h-12 w-full text-ink')}
        >
          Send again
        </button>
        <button
          type="button"
          onClick={() => notify('Payslip PDF is downloading.')}
          className={cn(PRIMARY_BUTTON, 'h-12 w-full')}
        >
          Download PDF
        </button>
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
