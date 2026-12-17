'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { BellIcon, CheckIcon, SearchIcon } from '@/components/ui/icons';
import { PageContainer } from '@/components/ui/page-container';
import { Panel } from '@/features/overview/components/panel';
import {
  PENSION_ADMINISTRATORS,
  REMITTANCE_ITEMS,
  type RemittanceItem,
} from '@/features/finance/remittances-data';
import { cn } from '@/lib/utils';

const CARD =
  'rounded-[20px] border border-edge bg-surface shadow-[0_1px_2px_rgba(16,24,40,0.04),0_2px_6px_rgba(16,24,40,0.05)]';

const PRIMARY_BUTTON =
  'inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand px-4 text-[14px] font-semibold text-white transition-all duration-200 ease-out hover:bg-brand-hover active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/20 motion-reduce:transition-none motion-reduce:active:scale-100';

const SECONDARY_BUTTON =
  'inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-edge bg-surface px-4 text-[14px] font-semibold text-brand transition-all duration-200 ease-out hover:bg-brand-tint-soft active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15 motion-reduce:transition-none motion-reduce:active:scale-100';

const DARK_BUTTON =
  'inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-ink px-4 text-[14px] font-semibold text-white transition-all duration-200 ease-out hover:bg-ink/90 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ink/20 motion-reduce:transition-none motion-reduce:active:scale-100';

function naira(value: number): string {
  return `₦${value.toLocaleString('en-NG')}`;
}

function compactNaira(value: number): string {
  if (value >= 1_000_000) {
    const rounded = Math.round((value / 1_000_000) * 10) / 10;
    return `₦${rounded}m`;
  }
  return `₦${Math.round(value / 1_000)}k`;
}

function StatusPill({ item, remitted }: { item: RemittanceItem; remitted: boolean }) {
  if (remitted) {
    return (
      <span className="inline-flex h-6 shrink-0 items-center rounded-full bg-[#e7f4ee] px-2.5 text-[11.5px] font-semibold text-[#0f7b5f]">
        Remitted
      </span>
    );
  }
  if (item.statusTone === 'warning') {
    return (
      <span className="inline-flex h-6 shrink-0 items-center rounded-full bg-[#fdf1e0] px-2.5 text-[11.5px] font-semibold text-[#a15c00]">
        {item.status}
      </span>
    );
  }
  if (item.statusTone === 'neutral') {
    return (
      <span className="inline-flex h-6 shrink-0 items-center rounded-full bg-page px-2.5 text-[11.5px] font-semibold text-muted">
        {item.status}
      </span>
    );
  }
  return (
    <span className="inline-flex h-6 shrink-0 items-center rounded-full bg-[#e8eefc] px-2.5 text-[11.5px] font-semibold text-[#2f4eb5]">
      {item.status}
    </span>
  );
}

export function RemittancesView() {
  const [remittedIds, setRemittedIds] = useState<string[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  function notify(message: string) {
    setToast(message);
  }

  function toggleRemitted(item: RemittanceItem) {
    setRemittedIds((prev) => {
      const isRemitted = prev.includes(item.id);
      notify(isRemitted ? `${item.title} marked as not remitted.` : `${item.title} marked as remitted.`);
      return isRemitted ? prev.filter((id) => id !== item.id) : [...prev, item.id];
    });
  }

  const cycleItems = REMITTANCE_ITEMS.filter((item) => item.id !== 'itf');
  const dueTotal = cycleItems
    .filter((item) => !remittedIds.includes(item.id))
    .reduce((sum, item) => sum + item.amount, 0);
  const remittedTotal = REMITTANCE_ITEMS.filter((item) => remittedIds.includes(item.id)).reduce(
    (sum, item) => sum + item.amount,
    0,
  );
  const remainingCount = cycleItems.filter((item) => !remittedIds.includes(item.id)).length;

  return (
    <PageContainer>
      <header className="flex items-center gap-3">
        <h1 className="text-[26px] font-bold leading-tight tracking-[-0.02em] text-ink sm:text-[31px] lg:text-[35px]">
          Remittances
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

      {/* Summary tiles */}
      <div className="mt-5 grid grid-cols-2 gap-2.5 lg:mt-6 lg:grid-cols-3 lg:gap-3 xl:gap-4">
        <div className="min-w-0 rounded-[14px] border border-edge bg-surface px-3.5 py-3 lg:px-4 lg:py-4 xl:px-5">
          <p className="truncate text-[12.5px] text-muted lg:text-[13px]">Due this cycle</p>
          <p className="mt-1 truncate text-[17px] font-bold tracking-[-0.02em] text-ink tabular-nums lg:hidden">
            {compactNaira(dueTotal)}
          </p>
          <p className="mt-1 hidden truncate text-[19px] font-bold tracking-[-0.02em] text-ink tabular-nums lg:block xl:text-[25px]">
            {naira(dueTotal)}
          </p>
          <p className="mt-1 truncate text-[11.5px] leading-snug text-muted lg:hidden">
            {remainingCount} payments
          </p>
          <p className="mt-1 hidden truncate text-[11.5px] leading-snug text-muted lg:block">
            PAYE, pension, NHF and NSITF
          </p>
        </div>
        <div className="min-w-0 rounded-[14px] border border-[#f3ddba] bg-[#fdf3e3] px-3.5 py-3 lg:px-4 lg:py-4 xl:px-5">
          <p className="truncate text-[12.5px] text-muted lg:text-[13px]">Next deadline</p>
          <p className="mt-1 truncate text-[17px] font-bold tracking-[-0.02em] text-[#a15c00] tabular-nums lg:text-[19px] xl:text-[25px]">
            Tue 8 Dec
          </p>
          <p className="mt-1 truncate text-[11.5px] leading-snug text-muted lg:hidden">Pension</p>
          <p className="mt-1 hidden truncate text-[11.5px] leading-snug text-muted lg:block">
            Pension · 5 days left
          </p>
        </div>
        <div className="hidden min-w-0 rounded-[14px] border border-edge bg-surface px-4 py-4 lg:block xl:px-5">
          <p className="truncate text-[13px] text-muted">Remitted so far</p>
          <p className="mt-1 truncate text-[19px] font-bold tracking-[-0.02em] text-ink tabular-nums xl:text-[25px]">
            {naira(remittedTotal)}
          </p>
          <p className="mt-1 truncate text-[11.5px] leading-snug text-muted">
            {remittedTotal === 0 ? 'Nothing sent yet for November' : 'Sent for November'}
          </p>
        </div>
      </div>

      {/* Mobile cards */}
      <div className="mt-4 space-y-2.5 pb-10 lg:hidden">
        {REMITTANCE_ITEMS.map((item) => {
          const isRemitted = remittedIds.includes(item.id);
          return (
            <section
              key={item.id}
              aria-label={item.title}
              className="animate-fade-up rounded-[20px] border border-edge bg-surface px-4 py-4 shadow-[0_1px_2px_rgba(16,24,40,0.04),0_2px_6px_rgba(16,24,40,0.05)]"
            >
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-[15px] font-bold text-ink">{item.title}</h2>
                <StatusPill item={item} remitted={isRemitted} />
              </div>
              <p className="mt-1 text-[12.5px] leading-snug text-muted">{item.subtitle}</p>
              <p className="mt-0.5 text-[12.5px] leading-snug text-muted">Paid to {item.paidTo}</p>
              <div className="mt-2 flex items-baseline justify-between gap-3">
                <p className="text-[19px] font-bold tabular-nums text-ink">{naira(item.amount)}</p>
                <p className="shrink-0 text-[12px] text-muted">Due {item.dueShort}</p>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => notify(`${item.title} schedule is downloading.`)}
                  className={cn(SECONDARY_BUTTON, 'h-11 w-full')}
                >
                  Schedule
                </button>
                {isRemitted ? (
                  <button
                    type="button"
                    onClick={() => toggleRemitted(item)}
                    className={cn(SECONDARY_BUTTON, 'h-11 w-full')}
                  >
                    Undo
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => toggleRemitted(item)}
                    className={cn(DARK_BUTTON, 'h-11 w-full')}
                  >
                    Mark as remitted
                  </button>
                )}
              </div>
            </section>
          );
        })}

        <section
          aria-label="Pension by administrator"
          className="animate-fade-up rounded-[20px] border border-edge bg-surface px-4 py-4 shadow-[0_1px_2px_rgba(16,24,40,0.04),0_2px_6px_rgba(16,24,40,0.05)]"
        >
          <h2 className="text-[15px] font-bold text-ink">Pension by administrator</h2>
          <div className="mt-2 divide-y divide-hairline">
            {PENSION_ADMINISTRATORS.map((admin) => (
              <div key={admin.name} className="flex items-center justify-between gap-3 py-2.5">
                <div className="min-w-0">
                  <p className="truncate text-[13.5px] font-semibold text-ink">{admin.name}</p>
                  <p className="text-[12px] text-muted">{admin.employees} employees</p>
                </div>
                <p className="shrink-0 text-[13.5px] font-bold tabular-nums text-ink">
                  {naira(admin.total)}
                </p>
              </div>
            ))}
          </div>
        </section>

        <p className="px-1 text-[12px] leading-relaxed text-muted">
          Due dates and rates come from your payroll rule tables. Confirm them with a tax
          professional before launch. Figures here are samples.
        </p>
      </div>

      {/* Desktop tables */}
      <div className="mt-6 hidden space-y-5 lg:block">
        <Panel className={cn(CARD, 'animate-fade-up px-4 py-5 xl:px-5')}>
          <h2 className="text-[16px] font-bold text-ink xl:text-[17px]">
            November 2026 statutory payments
          </h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[860px] border-collapse text-right text-[12px] tabular-nums xl:min-w-[920px] xl:text-[12.5px]">
              <thead>
                <tr className="text-[12px] font-medium text-muted">
                  <th scope="col" className="pb-3 pr-2 text-left font-medium">
                    Remittance
                  </th>
                  <th scope="col" className="whitespace-nowrap px-2 pb-3 text-left font-medium">
                    Paid to
                  </th>
                  <th scope="col" className="whitespace-nowrap px-2 pb-3 font-medium">
                    Amount
                  </th>
                  <th scope="col" className="whitespace-nowrap px-2 pb-3 text-left font-medium">
                    Due
                  </th>
                  <th scope="col" className="whitespace-nowrap px-2 pb-3 text-left font-medium">
                    Status
                  </th>
                  <th scope="col" className="pb-3 pl-2 font-medium">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {REMITTANCE_ITEMS.map((item) => {
                  const isRemitted = remittedIds.includes(item.id);
                  return (
                    <tr
                      key={item.id}
                      className="border-t border-line transition-colors duration-200 hover:bg-page motion-reduce:transition-none"
                    >
                      <td className="py-3 pr-2 text-left">
                        <span className="block font-semibold text-ink">{item.title}</span>
                        <span className="block text-[11.5px] text-muted">{item.subtitle}</span>
                      </td>
                      <td className="max-w-[190px] whitespace-normal px-2 py-3 text-left text-ink">
                        {item.paidTo}
                      </td>
                      <td className="whitespace-nowrap px-2 py-3 font-semibold text-ink">
                        {naira(item.amount)}
                      </td>
                      <td className="whitespace-nowrap px-2 py-3 text-left text-ink">
                        {item.dueLong}
                      </td>
                      <td className="whitespace-nowrap px-2 py-3 text-left">
                        <StatusPill item={item} remitted={isRemitted} />
                      </td>
                      <td className="whitespace-nowrap py-3 pl-2">
                        <span className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => notify(`${item.title} schedule is downloading.`)}
                            className="inline-flex h-9 items-center justify-center rounded-lg border border-edge bg-surface px-3 text-[12.5px] font-semibold text-brand transition-all duration-200 ease-out hover:bg-brand-tint-soft active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15 motion-reduce:transition-none motion-reduce:active:scale-100"
                          >
                            Download schedule
                          </button>
                          {isRemitted ? (
                            <button
                              type="button"
                              onClick={() => toggleRemitted(item)}
                              className="inline-flex h-9 items-center justify-center rounded-lg border border-edge bg-surface px-3 text-[12.5px] font-semibold text-ink transition-all duration-200 ease-out hover:bg-page active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ink/15 motion-reduce:transition-none motion-reduce:active:scale-100"
                            >
                              Undo
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => toggleRemitted(item)}
                              className="inline-flex h-9 items-center justify-center rounded-lg bg-ink px-3 text-[12.5px] font-semibold text-white transition-all duration-200 ease-out hover:bg-ink/90 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ink/20 motion-reduce:transition-none motion-reduce:active:scale-100"
                            >
                              Mark as remitted
                            </button>
                          )}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel className={cn(CARD, 'animate-fade-up px-4 py-5 xl:px-5')}>
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-[16px] font-bold text-ink xl:text-[17px]">
              Pension schedule by administrator
            </h2>
            <p className="shrink-0 text-[12px] text-muted">Sent to each PFA with the payment</p>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-right text-[12px] tabular-nums xl:text-[12.5px]">
              <thead>
                <tr className="text-[12px] font-medium text-muted">
                  <th scope="col" className="pb-3 pr-2 text-left font-medium">
                    Administrator
                  </th>
                  <th scope="col" className="whitespace-nowrap px-2 pb-3 font-medium">
                    Employees
                  </th>
                  <th scope="col" className="whitespace-nowrap px-2 pb-3 font-medium">
                    Employee 8%
                  </th>
                  <th scope="col" className="whitespace-nowrap px-2 pb-3 font-medium">
                    Employer 10%
                  </th>
                  <th scope="col" className="whitespace-nowrap px-2 pb-3 font-medium">
                    Total
                  </th>
                  <th scope="col" className="pb-3 pl-2 font-medium">
                    <span className="sr-only">Schedule</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {PENSION_ADMINISTRATORS.map((admin) => (
                  <tr
                    key={admin.name}
                    className="border-t border-line transition-colors duration-200 hover:bg-page motion-reduce:transition-none"
                  >
                    <td className="py-3 pr-2 text-left font-semibold text-ink">{admin.name}</td>
                    <td className="whitespace-nowrap px-2 py-3 text-ink">{admin.employees}</td>
                    <td className="whitespace-nowrap px-2 py-3 text-ink">
                      {naira(admin.employeeShare)}
                    </td>
                    <td className="whitespace-nowrap px-2 py-3 text-ink">
                      {naira(admin.employerShare)}
                    </td>
                    <td className="whitespace-nowrap px-2 py-3 font-semibold text-ink">
                      {naira(admin.total)}
                    </td>
                    <td className="whitespace-nowrap py-3 pl-2">
                      <button
                        type="button"
                        onClick={() => notify(`${admin.name} schedule is downloading.`)}
                        className="inline-flex h-9 items-center justify-center rounded-lg border border-edge bg-surface px-3 text-[12.5px] font-semibold text-brand transition-all duration-200 ease-out hover:bg-brand-tint-soft active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15 motion-reduce:transition-none motion-reduce:active:scale-100"
                      >
                        Schedule
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <p className="text-[12px] leading-relaxed text-muted">
          Due dates and rates come from your payroll rule tables. Confirm them with a tax
          professional before launch. Figures here are samples.
        </p>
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
