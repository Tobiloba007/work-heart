'use client';

import { useState } from 'react';
import { PageContainer } from '@/components/ui/page-container';
import { PENSION_ADMINISTRATORS, REMITTANCE_ITEMS, type RemittanceItem } from '../data';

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
      <span className="inline-flex h-6 shrink-0 items-center rounded-full bg-emerald-100 px-2.5 text-[11.5px] font-semibold text-emerald-800">
        Remitted
      </span>
    );
  }
  if (item.statusTone === 'warning') {
    return (
      <span className="inline-flex h-6 shrink-0 items-center rounded-full bg-amber-100 px-2.5 text-[11.5px] font-semibold text-amber-800">
        {item.status}
      </span>
    );
  }
  if (item.statusTone === 'neutral') {
    return (
      <span className="inline-flex h-6 shrink-0 items-center rounded-full bg-gray-100 px-2.5 text-[11.5px] font-semibold text-gray-500">
        {item.status}
      </span>
    );
  }
  return (
    <span className="inline-flex h-6 shrink-0 items-center rounded-full bg-indigo-100 px-2.5 text-[11.5px] font-semibold text-indigo-700">
      {item.status}
    </span>
  );
}

export function RemittancesView() {
  const [remittedIds, setRemittedIds] = useState<string[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  function notify(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(null), 3200);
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
      <h1 className="pt-4 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
        Remittances
      </h1>

      {/* Summary tiles */}
      <div className="mt-5 grid grid-cols-2 gap-2.5 lg:grid-cols-3 lg:gap-4">
        <div className="min-w-0 rounded-2xl border border-gray-200 bg-white px-3.5 py-3 lg:px-5 lg:py-4">
          <p className="truncate text-[12.5px] text-gray-500">Due this cycle</p>
          <p className="mt-1 truncate text-[17px] font-bold text-gray-900 tabular-nums lg:hidden">
            {compactNaira(dueTotal)}
          </p>
          <p className="mt-1 hidden truncate text-[25px] font-bold text-gray-900 tabular-nums lg:block">
            {naira(dueTotal)}
          </p>
          <p className="mt-1 truncate text-[11.5px] text-gray-500 lg:hidden">
            {remainingCount} payments
          </p>
          <p className="mt-1 hidden truncate text-[11.5px] text-gray-500 lg:block">
            PAYE, pension, NHF and NSITF
          </p>
        </div>
        <div className="min-w-0 rounded-2xl border border-amber-200 bg-amber-50 px-3.5 py-3 lg:px-5 lg:py-4">
          <p className="truncate text-[12.5px] text-gray-500">Next deadline</p>
          <p className="mt-1 truncate text-[17px] font-bold text-amber-800 tabular-nums lg:text-[25px]">
            Tue 8 Dec
          </p>
          <p className="mt-1 truncate text-[11.5px] text-gray-500 lg:hidden">Pension</p>
          <p className="mt-1 hidden truncate text-[11.5px] text-gray-500 lg:block">
            Pension · 5 days left
          </p>
        </div>
        <div className="hidden min-w-0 rounded-2xl border border-gray-200 bg-white px-5 py-4 lg:block">
          <p className="truncate text-[13px] text-gray-500">Remitted so far</p>
          <p className="mt-1 truncate text-[25px] font-bold text-gray-900 tabular-nums">
            {naira(remittedTotal)}
          </p>
          <p className="mt-1 truncate text-[11.5px] text-gray-500">
            {remittedTotal === 0 ? 'Nothing sent yet for November' : 'Sent for November'}
          </p>
        </div>
      </div>

      {/* Mobile cards */}
      <div className="mt-4 space-y-2.5 lg:hidden">
        {REMITTANCE_ITEMS.map((item) => {
          const isRemitted = remittedIds.includes(item.id);
          return (
            <section
              key={item.id}
              aria-label={item.title}
              className="rounded-2xl border border-gray-200 bg-white px-4 py-4"
            >
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-[15px] font-bold text-gray-900">{item.title}</h2>
                <StatusPill item={item} remitted={isRemitted} />
              </div>
              <p className="mt-1 text-[12.5px] text-gray-500">{item.subtitle}</p>
              <p className="mt-0.5 text-[12.5px] text-gray-500">Paid to {item.paidTo}</p>
              <div className="mt-2 flex items-baseline justify-between gap-3">
                <p className="text-[19px] font-bold tabular-nums text-gray-900">
                  {naira(item.amount)}
                </p>
                <p className="shrink-0 text-[12px] text-gray-500">Due {item.dueShort}</p>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => notify(`${item.title} schedule is downloading.`)}
                  className="inline-flex h-11 w-full items-center justify-center rounded-xl border border-gray-200 bg-white text-[14px] font-semibold text-emerald-800"
                >
                  Schedule
                </button>
                {isRemitted ? (
                  <button
                    type="button"
                    onClick={() => toggleRemitted(item)}
                    className="inline-flex h-11 w-full items-center justify-center rounded-xl border border-gray-200 bg-white text-[14px] font-semibold text-gray-900"
                  >
                    Undo
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => toggleRemitted(item)}
                    className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-gray-900 text-[14px] font-semibold text-white"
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
          className="rounded-2xl border border-gray-200 bg-white px-4 py-4"
        >
          <h2 className="text-[15px] font-bold text-gray-900">Pension by administrator</h2>
          <div className="mt-2 divide-y divide-gray-100">
            {PENSION_ADMINISTRATORS.map((admin) => (
              <div key={admin.name} className="flex items-center justify-between gap-3 py-2.5">
                <div className="min-w-0">
                  <p className="truncate text-[13.5px] font-semibold text-gray-900">{admin.name}</p>
                  <p className="text-[12px] text-gray-500">{admin.employees} employees</p>
                </div>
                <p className="shrink-0 text-[13.5px] font-bold tabular-nums text-gray-900">
                  {naira(admin.total)}
                </p>
              </div>
            ))}
          </div>
        </section>

        <p className="px-1 text-[12px] leading-relaxed text-gray-500">
          Due dates and rates come from your payroll rule tables. Confirm them with a tax
          professional before launch. Figures here are samples.
        </p>
      </div>

      {/* Desktop tables */}
      <div className="mt-6 hidden space-y-5 lg:block">
        <section className="rounded-2xl border border-gray-200 bg-white px-5 py-5">
          <h2 className="text-[17px] font-bold text-gray-900">
            November 2026 statutory payments
          </h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[860px] border-collapse text-right text-[12.5px] tabular-nums">
              <thead>
                <tr className="text-[12px] font-medium text-gray-500">
                  <th scope="col" className="pb-3 pr-2 text-left font-medium">
                    Remittance
                  </th>
                  <th scope="col" className="px-2 pb-3 text-left font-medium">
                    Paid to
                  </th>
                  <th scope="col" className="px-2 pb-3 font-medium">
                    Amount
                  </th>
                  <th scope="col" className="px-2 pb-3 text-left font-medium">
                    Due
                  </th>
                  <th scope="col" className="px-2 pb-3 text-left font-medium">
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
                    <tr key={item.id} className="border-t border-gray-100">
                      <td className="py-3 pr-2 text-left">
                        <span className="block font-semibold text-gray-900">{item.title}</span>
                        <span className="block text-[11.5px] text-gray-500">{item.subtitle}</span>
                      </td>
                      <td className="max-w-[190px] px-2 py-3 text-left text-gray-900">
                        {item.paidTo}
                      </td>
                      <td className="whitespace-nowrap px-2 py-3 font-semibold text-gray-900">
                        {naira(item.amount)}
                      </td>
                      <td className="whitespace-nowrap px-2 py-3 text-left text-gray-900">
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
                            className="inline-flex h-9 items-center justify-center rounded-lg border border-gray-200 bg-white px-3 text-[12.5px] font-semibold text-emerald-800"
                          >
                            Download schedule
                          </button>
                          {isRemitted ? (
                            <button
                              type="button"
                              onClick={() => toggleRemitted(item)}
                              className="inline-flex h-9 items-center justify-center rounded-lg border border-gray-200 bg-white px-3 text-[12.5px] font-semibold text-gray-900"
                            >
                              Undo
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => toggleRemitted(item)}
                              className="inline-flex h-9 items-center justify-center rounded-lg bg-gray-900 px-3 text-[12.5px] font-semibold text-white"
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
        </section>

        <section className="rounded-2xl border border-gray-200 bg-white px-5 py-5">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-[17px] font-bold text-gray-900">
              Pension schedule by administrator
            </h2>
            <p className="shrink-0 text-[12px] text-gray-500">Sent to each PFA with the payment</p>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-right text-[12.5px] tabular-nums">
              <thead>
                <tr className="text-[12px] font-medium text-gray-500">
                  <th scope="col" className="pb-3 pr-2 text-left font-medium">
                    Administrator
                  </th>
                  <th scope="col" className="px-2 pb-3 font-medium">
                    Employees
                  </th>
                  <th scope="col" className="px-2 pb-3 font-medium">
                    Employee 8%
                  </th>
                  <th scope="col" className="px-2 pb-3 font-medium">
                    Employer 10%
                  </th>
                  <th scope="col" className="px-2 pb-3 font-medium">
                    Total
                  </th>
                  <th scope="col" className="pb-3 pl-2 font-medium">
                    <span className="sr-only">Schedule</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {PENSION_ADMINISTRATORS.map((admin) => (
                  <tr key={admin.name} className="border-t border-gray-100">
                    <td className="py-3 pr-2 text-left font-semibold text-gray-900">
                      {admin.name}
                    </td>
                    <td className="whitespace-nowrap px-2 py-3 text-gray-900">
                      {admin.employees}
                    </td>
                    <td className="whitespace-nowrap px-2 py-3 text-gray-900">
                      {naira(admin.employeeShare)}
                    </td>
                    <td className="whitespace-nowrap px-2 py-3 text-gray-900">
                      {naira(admin.employerShare)}
                    </td>
                    <td className="whitespace-nowrap px-2 py-3 font-semibold text-gray-900">
                      {naira(admin.total)}
                    </td>
                    <td className="whitespace-nowrap py-3 pl-2">
                      <button
                        type="button"
                        onClick={() => notify(`${admin.name} schedule is downloading.`)}
                        className="inline-flex h-9 items-center justify-center rounded-lg border border-gray-200 bg-white px-3 text-[12.5px] font-semibold text-emerald-800"
                      >
                        Schedule
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <p className="text-[12px] leading-relaxed text-gray-500">
          Due dates and rates come from your payroll rule tables. Confirm them with a tax
          professional before launch. Figures here are samples.
        </p>
      </div>

      {toast ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-24 left-1/2 z-50 w-max max-w-[calc(100vw-2.5rem)] -translate-x-1/2 rounded-xl bg-gray-900 px-4 py-2.5 text-center text-[14px] font-medium text-white shadow-lg lg:bottom-8"
        >
          {toast}
        </div>
      ) : null}
    </PageContainer>
  );
}
