'use client';

import { useRef, useState, type FormEvent } from 'react';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { ChevronDownIcon, PlusIcon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';
import { EXPENSE_TYPES, type ExpenseTypeKey } from '../data';
import { DateField } from './date-field';
import { Approvers, UploadField } from './request-fields';
import { RequestDialog } from './request-dialog';

type Claim = {
  id: number;
  type: ExpenseTypeKey;
  amount: string;
  date: string;
  note: string;
  receipt: string | null;
};

const SHORT_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

// Two claims are already filled in, so the sheet opens the way the mock does:
// two summaries and one empty card ready to type into.
const INITIAL_CLAIMS: Claim[] = [
  {
    id: 1,
    type: 'travel',
    amount: '25000',
    date: '2026-11-06',
    note: 'Taxi to the client meeting',
    receipt: 'taxi-receipt.pdf',
  },
  {
    id: 2,
    type: 'meals',
    amount: '12000',
    date: '2026-11-06',
    note: 'Lunch with the client',
    receipt: 'lunch-photo.jpg',
  },
  { id: 3, type: 'travel', amount: '', date: '', note: '', receipt: null },
];

const fieldClass =
  'h-[52px] w-full rounded-[12px] border border-edge bg-surface px-4 text-[15px] text-ink outline-none transition placeholder:text-muted focus:border-brand focus:ring-4 focus:ring-brand/10';

function naira(value: number): string {
  return `₦${new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(value)}`;
}

function shortDate(iso: string): string {
  const [, month, day] = iso.split('-').map(Number);
  return `${day} ${SHORT_MONTHS[month - 1]}`;
}

function typeLabel(type: ExpenseTypeKey): string {
  return EXPENSE_TYPES.find((option) => option.key === type)?.label ?? 'Other';
}

function isReady(claim: Claim): boolean {
  return Number(claim.amount) > 0 && claim.note.trim().length > 0;
}

export function NewExpenseClaims({
  open,
  onClose,
  onSubmit,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (summary: { total: number; count: number }) => void;
}) {
  if (!open) return null;
  return <ExpenseForm onClose={onClose} onSubmit={onSubmit} />;
}

function ExpenseForm({
  onClose,
  onSubmit,
}: {
  onClose: () => void;
  onSubmit: (summary: { total: number; count: number }) => void;
}) {
  const [claims, setClaims] = useState<Claim[]>(INITIAL_CLAIMS);
  const [activeId, setActiveId] = useState<number | null>(3);
  const [pendingRemove, setPendingRemove] = useState<number | null>(null);
  const nextId = useRef(4);

  const readyClaims = claims.filter(isReady);
  const total = readyClaims.reduce((sum, claim) => sum + Number(claim.amount), 0);
  const pendingClaim =
    pendingRemove === null ? null : (claims.find((claim) => claim.id === pendingRemove) ?? null);

  function blankClaim(): Claim {
    const claim: Claim = {
      id: nextId.current,
      type: 'travel',
      amount: '',
      date: '',
      note: '',
      receipt: null,
    };
    nextId.current += 1;
    return claim;
  }

  function patchClaim(id: number, patch: Partial<Claim>) {
    setClaims((current) =>
      current.map((claim) => (claim.id === id ? { ...claim, ...patch } : claim)),
    );
  }

  function addClaim() {
    const claim = blankClaim();
    setClaims((current) => [...current, claim]);
    setActiveId(claim.id);
  }

  function removeClaim(id: number) {
    const remaining = claims.filter((claim) => claim.id !== id);

    if (remaining.length === 0) {
      const claim = blankClaim();
      setClaims([claim]);
      setActiveId(claim.id);
      return;
    }

    setClaims(remaining);
    if (activeId === id) setActiveId(null);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (readyClaims.length === 0) return;

    onSubmit({ total, count: readyClaims.length });
    onClose();
  }

  const footer = (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <p className="flex items-center justify-between text-[14px] text-muted lg:justify-start lg:gap-1.5">
        <span>
          {readyClaims.length} {readyClaims.length === 1 ? 'claim' : 'claims'} ready
        </span>
        <span aria-hidden className="hidden lg:inline">
          ·
        </span>
        <span className="text-[15px] font-bold text-ink">{naira(total)} total</span>
      </p>

      <div className="flex w-full items-center gap-3 lg:w-auto">
        <button
          type="button"
          onClick={onClose}
          className="hidden h-[52px] rounded-[12px] border border-edge bg-surface px-7 text-[15px] font-semibold text-ink transition hover:bg-page focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15 sm:block"
        >
          Cancel
        </button>

        <button
          type="submit"
          form="expense-claims-form"
          disabled={readyClaims.length === 0}
          className="h-[52px] flex-1 rounded-[12px] bg-brand text-[15.5px] font-semibold text-white transition hover:bg-brand-hover active:scale-[0.99] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/25 disabled:pointer-events-none disabled:opacity-40 lg:flex-none lg:px-8"
        >
          Submit claims
        </button>
      </div>
    </div>
  );

  return (
    <RequestDialog
      title="New expense claims"
      subtitle="Add several claims and send them together"
      onClose={onClose}
      footer={footer}
    >
      <form id="expense-claims-form" onSubmit={handleSubmit} className="space-y-4">
        <ul className="space-y-3">
          {claims.map((claim, index) => {
            const expanded = activeId === claim.id;
            const ready = isReady(claim);
            const meta = ready
              ? [typeLabel(claim.type), naira(Number(claim.amount)), claim.date ? shortDate(claim.date) : null]
                  .filter(Boolean)
                  .join(' · ')
              : 'Fill in the details';

            return (
              <li key={claim.id} className="overflow-hidden rounded-[16px] border border-edge bg-surface">
                <button
                  type="button"
                  onClick={() => setActiveId(expanded ? null : claim.id)}
                  aria-expanded={expanded}
                  className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition hover:bg-page/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand/25"
                >
                  <span
                    className={cn(
                      'grid size-8 shrink-0 place-items-center rounded-full text-[13px] font-bold',
                      expanded ? 'bg-ink text-white' : 'bg-brand-tint text-brand-dark',
                    )}
                  >
                    {index + 1}
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15.5px] font-bold leading-snug text-ink">
                      {ready ? claim.note : 'New claim'}
                    </span>
                    <span className="mt-0.5 block truncate text-[13.5px] leading-snug text-muted">
                      {meta}
                    </span>
                  </span>

                  <ChevronDownIcon
                    className={cn(
                      'size-4 shrink-0 text-muted transition-transform duration-300',
                      expanded && 'rotate-180',
                    )}
                  />
                </button>

                <div
                  inert={!expanded}
                  className={cn(
                    'grid transition-[grid-template-rows] duration-300 ease-out',
                    expanded ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
                  )}
                >
                  <div className="overflow-hidden">
                    <div className="space-y-4 px-4 pb-4 pt-1">
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1fr)] lg:gap-5">
                        <div className="sm:col-span-2 lg:col-span-1">
                          <label
                            htmlFor={`expense-type-${claim.id}`}
                            className="text-[14.5px] font-semibold text-ink"
                          >
                            Type of expense
                          </label>
                          <div className="relative mt-2">
                            <select
                              id={`expense-type-${claim.id}`}
                              value={claim.type}
                              onChange={(event) =>
                                patchClaim(claim.id, {
                                  type: event.target.value as ExpenseTypeKey,
                                })
                              }
                              className={cn(fieldClass, 'appearance-none pr-11')}
                            >
                              {EXPENSE_TYPES.map((option) => (
                                <option key={option.key} value={option.key}>
                                  {option.label}
                                </option>
                              ))}
                            </select>
                            <ChevronDownIcon className="pointer-events-none absolute right-4 top-1/2 size-[18px] -translate-y-1/2 text-muted" />
                          </div>
                        </div>

                        <div>
                          <label
                            htmlFor={`expense-amount-${claim.id}`}
                            className="text-[14.5px] font-semibold text-ink"
                          >
                            Amount (₦)
                          </label>
                          <input
                            id={`expense-amount-${claim.id}`}
                            inputMode="numeric"
                            value={claim.amount}
                            onChange={(event) =>
                              patchClaim(claim.id, {
                                amount: event.target.value.replace(/[^\d]/g, ''),
                              })
                            }
                            placeholder="e.g. 45000"
                            className={cn(fieldClass, 'mt-2')}
                          />
                        </div>

                        <DateField
                          id={`expense-date-${claim.id}`}
                          label="Date"
                          value={claim.date}
                          align="end"
                          onChange={(date) => patchClaim(claim.id, { date })}
                        />
                      </div>

                      <div>
                        <label
                          htmlFor={`expense-note-${claim.id}`}
                          className="text-[14.5px] font-semibold text-ink"
                        >
                          What was it for?
                        </label>
                        <textarea
                          id={`expense-note-${claim.id}`}
                          rows={2}
                          value={claim.note}
                          onChange={(event) => patchClaim(claim.id, { note: event.target.value })}
                          placeholder="e.g. Taxi to the client meeting"
                          className="mt-2 w-full resize-none rounded-[12px] border border-edge bg-surface px-4 py-3 text-[15px] text-ink outline-none transition placeholder:text-muted focus:border-brand focus:ring-4 focus:ring-brand/10"
                        />
                      </div>

                      <UploadField
                        label="Receipt (required)"
                        hint="Photo or PDF · up to 10 MB"
                        fileName={claim.receipt}
                        onFile={(receipt) => patchClaim(claim.id, { receipt })}
                      />

                      <button
                        type="button"
                        onClick={() => setPendingRemove(claim.id)}
                        className="w-fit rounded-[8px] text-[14.5px] font-semibold text-danger-ink transition hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger-line"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        <button
          type="button"
          onClick={addClaim}
          className="flex h-[54px] w-full items-center justify-center gap-2 rounded-[14px] border-2 border-dashed border-brand/45 text-[15px] font-semibold text-brand transition hover:border-brand/70 hover:bg-brand-tint-soft focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15"
        >
          <PlusIcon className="size-[18px]" />
          Add another expense
        </button>

        <Approvers steps={['Line Manager', 'HR', 'Finance payout']} />
      </form>

      <ConfirmDialog
        open={pendingClaim !== null}
        title="Remove this claim?"
        description={
          pendingClaim === null
            ? ''
            : `${typeLabel(pendingClaim.type)} · ${naira(Number(pendingClaim.amount) || 0)}. Anything you typed in this entry is lost.`
        }
        confirmLabel="Remove claim"
        cancelLabel="Keep it"
        onConfirm={() => {
          if (pendingRemove !== null) removeClaim(pendingRemove);
          setPendingRemove(null);
        }}
        onClose={() => setPendingRemove(null)}
      />
    </RequestDialog>
  );
}
