'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { BellIcon, CheckIcon, ChevronDownIcon, SearchIcon } from '@/components/ui/icons';
import { PageContainer } from '@/components/ui/page-container';
import { Panel } from '@/features/overview/components/panel';
import {
  PAYE_BANDS,
  PAYROLL_EMPLOYEES,
  PAYROLL_TOTALS,
  payrollEmployeeSlug,
  type PayrollEmployee,
} from '@/features/finance/payroll-data';
import { cn } from '@/lib/utils';

const CARD =
  'rounded-[20px] border border-edge bg-surface shadow-[0_1px_2px_rgba(16,24,40,0.04),0_2px_6px_rgba(16,24,40,0.05)]';

const PRIMARY_BUTTON =
  'inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand px-4 text-[14px] font-semibold text-white transition-all duration-200 ease-out hover:bg-brand-hover active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/20 motion-reduce:transition-none motion-reduce:active:scale-100';

const SECONDARY_BUTTON =
  'inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-edge bg-surface px-4 text-[14px] font-semibold text-brand transition-all duration-200 ease-out hover:bg-brand-tint-soft active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15 motion-reduce:transition-none motion-reduce:active:scale-100';

const STEPS = ['Draft', 'HR review', 'CFO approval', 'Locked', 'Payslips'];

function naira(value: number): string {
  return `₦${value.toLocaleString('en-NG')}`;
}

function compactNaira(value: number): string {
  if (value >= 1_000_000) return `₦${(value / 1_000_000).toFixed(1)}m`;
  return `₦${Math.round(value / 1_000)}k`;
}

function PayslipIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <rect x="5" y="3.5" width="14" height="17" rx="2" />
      <path d="M9 9h6M9 12.5h6M9 16h6" />
    </svg>
  );
}

function ExportIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d="M12 4v11" />
      <path d="m7.5 11 4.5 4.5L16.5 11" />
      <path d="M5 19.5h14" />
    </svg>
  );
}

function ProgressTimeline() {
  return (
    <ol className="mt-4 grid grid-cols-5 lg:mt-5">
      {STEPS.map((step, index) => {
        const done = index < STEPS.length - 1;
        return (
          <li key={step} className="relative flex min-w-0 flex-col items-center">
            {index < STEPS.length - 1 ? (
              <span
                aria-hidden
                className="absolute left-[calc(50%+14px)] right-[calc(-50%+14px)] top-3 h-[2px] bg-[#0f7b5f] lg:left-[calc(50%+16px)] lg:right-[calc(-50%+16px)] lg:top-3.5"
              />
            ) : null}
            <span
              className={cn(
                'relative z-10 grid size-6 shrink-0 place-items-center rounded-full border-2 border-surface lg:size-7',
                done ? 'bg-[#0f7b5f] text-white' : 'bg-[#fdf1e0] text-[#c26a08]',
              )}
            >
              {done ? (
                <CheckIcon className="size-3.5 lg:size-4" />
              ) : (
                <span className="size-2 rounded-full bg-[#dc8b1f]" />
              )}
            </span>
            <span
              className={cn(
                'mt-1.5 truncate text-center text-[10px] font-semibold leading-tight sm:text-[11px] lg:mt-2 lg:text-[12px]',
                done ? 'text-ink' : 'text-[#a15c00]',
              )}
            >
              {step}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function StatTile({
  label,
  mobileLabel,
  value,
  compact,
  detail,
  emphasis,
}: {
  label: string;
  mobileLabel?: string;
  value: string;
  compact: string;
  detail: string;
  emphasis?: boolean;
}) {
  return (
    <div
      className={cn(
        'min-w-0 rounded-[14px] border border-edge bg-surface px-3.5 py-3 lg:px-4 lg:py-4 xl:px-5',
        emphasis && 'bg-[#f2f8f5]',
      )}
    >
      <p className="truncate text-[12.5px] text-muted lg:text-[13px]">
        <span className="lg:hidden">{mobileLabel ?? label}</span>
        <span className="hidden lg:inline">{label}</span>
      </p>
      <p className="mt-1 truncate text-[17px] font-bold tracking-[-0.02em] text-ink tabular-nums lg:hidden">
        {compact}
      </p>
      <p className="mt-1 hidden truncate text-[19px] font-bold tracking-[-0.02em] text-ink tabular-nums lg:block xl:text-[25px]">
        {value}
      </p>
      <p className="mt-1 hidden truncate text-[11.5px] leading-snug text-muted lg:block">{detail}</p>
    </div>
  );
}

function EmployeeDetails({ employee }: { employee: PayrollEmployee }) {
  const href = `/payroll/payslip/${payrollEmployeeSlug(employee.name)}`;
  return (
    <div className="mt-3 border-t border-line pt-3 pb-4">
      <dl className="space-y-2 text-[13.5px]">
        <div className="flex items-center justify-between gap-4">
          <dt className="text-muted">Gross pay</dt>
          <dd className="font-semibold text-ink">{naira(employee.gross)}</dd>
        </div>
        <div className="flex items-center justify-between gap-4">
          <dt className="text-muted">PAYE</dt>
          <dd className="font-semibold text-ink">{naira(employee.paye)}</dd>
        </div>
        <div className="flex items-center justify-between gap-4">
          <dt className="text-muted">Pension 8%</dt>
          <dd className="font-semibold text-ink">{naira(employee.pension)}</dd>
        </div>
        <div className="flex items-center justify-between gap-4">
          <dt className="text-muted">NHF 2.5%</dt>
          <dd className="font-semibold text-ink">{naira(employee.nhf)}</dd>
        </div>
        <div className="flex items-center justify-between gap-4 border-t border-line pt-2">
          <dt className="font-semibold text-ink">Net pay</dt>
          <dd className="font-bold text-ink">{naira(employee.net)}</dd>
        </div>
      </dl>
      <p className="mt-3 text-[12px] leading-relaxed text-muted">
        Company pension 10% {naira(employee.employerPension)} · NSITF 1% {naira(employee.nsitf)} ·
        ITF 1% {naira(employee.itf)}
      </p>
      <Link
        href={href}
        className="mt-3 inline-flex h-10 w-full items-center justify-center rounded-xl border border-edge bg-surface text-[13.5px] font-semibold text-brand transition-all duration-200 ease-out hover:bg-brand-tint-soft active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15 motion-reduce:transition-none motion-reduce:active:scale-100"
      >
        View payslip
      </Link>
    </div>
  );
}

function PayrollTable() {
  return (
    <Panel className={cn(CARD, 'hidden animate-fade-up px-4 py-5 lg:block xl:px-5')}>
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-[16px] font-bold text-ink xl:text-[17px]">Pay breakdown per employee</h2>
        <span className="shrink-0 text-[12px] text-muted">Showing 10 of 128</span>
      </div>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[820px] border-collapse text-right text-[12px] tabular-nums xl:min-w-[900px] xl:text-[12.5px]">
          <thead>
            <tr className="text-[12px] font-medium text-muted">
              <th scope="col" className="pb-3 pr-2 text-left font-medium">
                Employee
              </th>
              <th scope="col" className="whitespace-nowrap px-2 pb-3 font-medium">
                Gross pay
              </th>
              <th scope="col" className="whitespace-nowrap px-2 pb-3 font-medium">
                PAYE
              </th>
              <th scope="col" className="whitespace-nowrap px-2 pb-3 font-medium">
                Pension 8%
              </th>
              <th scope="col" className="whitespace-nowrap px-2 pb-3 font-medium">
                NHF 2.5%
              </th>
              <th scope="col" className="whitespace-nowrap px-2 pb-3 font-medium">
                Net pay
              </th>
              <th scope="col" className="whitespace-nowrap px-2 pb-3 font-medium">
                Employer pension 10%
              </th>
              <th scope="col" className="whitespace-nowrap pb-3 pl-2 font-medium">
                NSITF 1%
              </th>
            </tr>
          </thead>
          <tbody>
            {PAYROLL_EMPLOYEES.map((employee) => (
              <tr
                key={employee.name}
                tabIndex={0}
                onClick={() =>
                  (window.location.href = `/payroll/payslip/${payrollEmployeeSlug(employee.name)}`)
                }
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    window.location.href = `/payroll/payslip/${payrollEmployeeSlug(employee.name)}`;
                  }
                }}
                className="cursor-pointer border-t border-line transition-colors duration-200 outline-none hover:bg-page focus-visible:bg-page motion-reduce:transition-none"
              >
                <td className="py-3 pr-2 text-left">
                  <div className="flex items-center gap-2.5 xl:gap-3">
                    <span
                      className={cn(
                        'grid size-8 shrink-0 place-items-center rounded-full text-[11px] font-bold',
                        employee.tint,
                      )}
                    >
                      {employee.initials}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate font-semibold text-ink">
                        {employee.name}
                      </span>
                      <span className="block truncate text-[11.5px] text-muted">
                        {employee.role}
                      </span>
                    </span>
                  </div>
                </td>
                <td className="whitespace-nowrap px-2 py-3 font-medium text-ink">
                  {naira(employee.gross)}
                </td>
                <td className="whitespace-nowrap px-2 py-3 text-ink">{naira(employee.paye)}</td>
                <td className="whitespace-nowrap px-2 py-3 text-ink">{naira(employee.pension)}</td>
                <td className="whitespace-nowrap px-2 py-3 text-ink">{naira(employee.nhf)}</td>
                <td className="whitespace-nowrap px-2 py-3 font-semibold text-ink">
                  {naira(employee.net)}
                </td>
                <td className="whitespace-nowrap px-2 py-3 text-ink">
                  {naira(employee.employerPension)}
                </td>
                <td className="whitespace-nowrap py-3 pl-2 text-ink">{naira(employee.nsitf)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-ink font-semibold text-ink">
              <td className="py-3.5 pr-2 text-left">All 128 employees</td>
              <td className="whitespace-nowrap px-2 py-3.5">{naira(PAYROLL_TOTALS.gross)}</td>
              <td className="whitespace-nowrap px-2 py-3.5">{naira(PAYROLL_TOTALS.paye)}</td>
              <td className="whitespace-nowrap px-2 py-3.5">{naira(PAYROLL_TOTALS.pension)}</td>
              <td className="whitespace-nowrap px-2 py-3.5">{naira(PAYROLL_TOTALS.nhf)}</td>
              <td className="whitespace-nowrap px-2 py-3.5">{naira(PAYROLL_TOTALS.net)}</td>
              <td className="whitespace-nowrap px-2 py-3.5">
                {naira(PAYROLL_TOTALS.employerPension)}
              </td>
              <td className="whitespace-nowrap py-3.5 pl-2">{naira(PAYROLL_TOTALS.nsitf)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </Panel>
  );
}

function PayeBands() {
  return (
    <Panel className={cn(CARD, 'hidden animate-fade-up px-4 py-5 lg:block xl:px-6')}>
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="text-[16px] font-bold text-ink xl:text-[17px]">How PAYE is worked out</h2>
        <p className="shrink-0 text-[12px] text-muted">Progressive bands</p>
      </div>
      <p className="mt-2 text-[12.5px] leading-relaxed text-muted">
        Each month&apos;s pay is turned into a yearly figure, pension and NHF are taken off, and
        the tax is charged band by band, then divided by 12.
      </p>
      <div className="mt-2 divide-y divide-hairline">
        {PAYE_BANDS.map((band) => (
          <div key={band.label} className="flex items-center justify-between gap-4 py-2.5">
            <span className="truncate text-[13px] text-muted">{band.label}</span>
            <span className="shrink-0 text-[13px] font-semibold text-ink tabular-nums">
              {band.rate}
            </span>
          </div>
        ))}
      </div>
      <p className="mt-3 text-[12px] leading-relaxed text-muted">
        Rates come from your payroll rule tables and must be confirmed by a tax professional before
        launch. Figures here are samples.
      </p>
    </Panel>
  );
}

export function PayrollView() {
  const firstEmployee = PAYROLL_EMPLOYEES[0];
  const [expanded, setExpanded] = useState<string>(firstEmployee ? firstEmployee.name : '');
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  function notify(message: string) {
    setToast(message);
  }

  return (
    <PageContainer>
      <header className="flex items-center gap-3 lg:mt-0">
        <h1 className="text-[26px] font-bold leading-tight tracking-[-0.02em] text-ink sm:text-[31px] lg:text-[35px]">
          Payroll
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

      <Panel className={cn(CARD, 'mt-5 animate-fade-up px-4 py-4 lg:mt-6 lg:px-5 lg:py-5 xl:px-6')}>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between lg:gap-6">
          <div className="min-w-0">
            <h2 className="text-[16px] font-bold text-ink lg:text-[17px]">
              <span className="lg:hidden">November 2026</span>
              <span className="hidden lg:inline">November 2026 payroll</span>
              <span className="ml-3 hidden h-6 items-center rounded-full bg-[#e7f4ee] px-2.5 align-middle text-[12px] font-semibold text-[#0f7b5f] lg:inline-flex">
                Approved and locked
              </span>
            </h2>
            <p className="mt-1 text-[12.5px] leading-snug text-muted lg:text-[13px]">
              Pay date Fri 27 Nov ·
              <span className="lg:hidden"> 128 people</span>
              <span className="hidden lg:inline"> 128 employees</span>
              <span className="hidden lg:inline"> · approved by Chidi Okeke (CFO) today 09:20</span>
            </p>
          </div>
          <span className="inline-flex h-6 w-fit shrink-0 items-center rounded-full bg-[#e7f4ee] px-2.5 text-[11.5px] font-semibold text-[#0f7b5f] lg:hidden">
            Locked
          </span>

          {/* Desktop actions: Generate + Export on row one, report tucked under Generate. */}
          <div className="hidden shrink-0 gap-2.5 lg:grid lg:grid-cols-[auto_auto] lg:justify-end">
            <Link
              href={`/payroll/payslip/${payrollEmployeeSlug(PAYROLL_EMPLOYEES[0]?.name ?? '')}`}
              className={cn(PRIMARY_BUTTON, 'whitespace-nowrap lg:h-12 lg:px-5')}
            >
              <PayslipIcon className="size-[18px]" />
              Generate 128 payslips
            </Link>
            <button
              type="button"
              onClick={() => notify('Bank file export logged. CFO release is required.')}
              className={cn(SECONDARY_BUTTON, 'whitespace-nowrap lg:h-12 lg:px-5')}
            >
              <ExportIcon className="size-[18px]" />
              Export bank file
            </button>
            <button
              type="button"
              onClick={() => notify('Payroll report is ready to download.')}
              className={cn(SECONDARY_BUTTON, 'whitespace-nowrap lg:h-12 lg:px-5')}
            >
              <ExportIcon className="size-[18px]" />
              Download payroll report
            </button>
          </div>
        </div>

        <ProgressTimeline />

        <p className="mt-4 hidden max-w-[62ch] text-[12px] leading-relaxed text-muted lg:block">
          Bank files contain account numbers. Downloads are logged and need CFO release. Executive
          pay is shown only to the CFO and CEO.
        </p>
      </Panel>

      <div className="mt-4 grid grid-cols-2 gap-2.5 lg:mt-6 lg:grid-cols-4 lg:gap-3 xl:gap-4">
        <StatTile
          label="Total gross pay"
          mobileLabel="Gross pay"
          compact={compactNaira(PAYROLL_TOTALS.gross)}
          value={naira(PAYROLL_TOTALS.gross)}
          detail="128 employees"
        />
        <StatTile
          label="Total deductions"
          mobileLabel="Deductions"
          compact={compactNaira(PAYROLL_TOTALS.paye + PAYROLL_TOTALS.pension + PAYROLL_TOTALS.nhf)}
          value={naira(PAYROLL_TOTALS.paye + PAYROLL_TOTALS.pension + PAYROLL_TOTALS.nhf)}
          detail="PAYE, pension and NHF"
        />
        <StatTile
          label="Total net pay"
          mobileLabel="Net pay"
          compact={compactNaira(PAYROLL_TOTALS.net)}
          value={naira(PAYROLL_TOTALS.net)}
          detail="Paid into bank accounts"
          emphasis
        />
        <StatTile
          label="Employer cost"
          mobileLabel="Employer cost"
          compact={compactNaira(107115000)}
          value={naira(107115000)}
          detail="Gross + pension, NSITF, ITF"
        />
      </div>

      <div className="mt-4 space-y-2.5 lg:hidden">
        <Link
          href={`/payroll/payslip/${payrollEmployeeSlug(PAYROLL_EMPLOYEES[0]?.name ?? '')}`}
          className={cn(PRIMARY_BUTTON, 'h-11 w-full')}
        >
          <PayslipIcon className="size-[18px]" />
          Generate 128 payslips
        </Link>
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => notify('Bank file export logged. CFO release is required.')}
            className={cn(SECONDARY_BUTTON, 'h-11 w-full')}
          >
            <ExportIcon className="size-[18px]" />
            Export bank file
          </button>
          <button
            type="button"
            onClick={() => notify('Payroll report is ready to download.')}
            className={cn(SECONDARY_BUTTON, 'h-11 w-full')}
          >
            <ExportIcon className="size-[18px]" />
            Report
          </button>
        </div>
      </div>

      <p className="mt-4 text-[12px] leading-relaxed text-muted lg:hidden">
        Bank files contain account numbers. Downloads are logged and need CFO release. Executive pay
        is shown only to the CFO and CEO.
      </p>

      <div className="mt-5 pb-10 lg:hidden">
        <div className="flex items-center justify-between gap-4 px-1">
          <h2 className="text-[16px] font-bold text-ink">Pay per employee</h2>
        </div>
        <div className="mt-3 divide-y divide-line">
          {PAYROLL_EMPLOYEES.slice(0, 6).map((employee) => {
            const open = expanded === employee.name;
            return (
              <div key={employee.name} className="animate-fade-up">
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => setExpanded(open ? '' : employee.name)}
                  className="flex w-full items-center gap-3 py-3.5 text-left focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15"
                >
                  <span
                    className={cn(
                      'grid size-9 shrink-0 place-items-center rounded-full text-[11.5px] font-bold',
                      employee.tint,
                    )}
                  >
                    {employee.initials}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14px] font-semibold text-ink">
                      {employee.mobileName ?? employee.name}
                    </span>
                    <span className="block truncate text-[12px] text-muted">
                      Gross {naira(employee.gross)}
                    </span>
                  </span>
                  <span className="shrink-0 text-right">
                    <span className="block text-[11px] text-muted">Net pay</span>
                    <span className="block text-[13.5px] font-bold text-[#1f6f5c]">
                      {naira(employee.net)}
                    </span>
                  </span>
                  <ChevronDownIcon
                    className={cn(
                      'size-4 shrink-0 text-muted transition-transform duration-200 ease-out motion-reduce:transition-none',
                      open && 'rotate-180',
                    )}
                  />
                </button>
                {open ? <EmployeeDetails employee={employee} /> : null}
              </div>
            );
          })}
        </div>
        <p className="mt-3 px-1 text-[12px] text-muted">Showing 6 of 128 · Sample figures</p>
      </div>

      <div className="mt-6 hidden space-y-5 lg:block">
        <PayrollTable />
        <PayeBands />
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
