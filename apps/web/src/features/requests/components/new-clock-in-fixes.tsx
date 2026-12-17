'use client';

import { useRef, useState, type FormEvent } from 'react';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { ChevronDownIcon, PlusIcon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';
import { DateField } from './date-field';
import { Approvers } from './request-fields';
import { RequestDialog } from './request-dialog';

type IssueKey = 'forgot' | 'wrong-time' | 'missing-out' | 'other';

type Correction = {
  id: number;
  day: string;
  issue: IssueKey;
  time: string;
  reason: string;
};

const ISSUES: { key: IssueKey; label: string }[] = [
  { key: 'forgot', label: 'I forgot to clock in' },
  { key: 'wrong-time', label: 'Wrong time recorded' },
  { key: 'missing-out', label: 'Missing clock-out' },
  { key: 'other', label: 'Something else' },
];

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = [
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

// Two corrections are already filled in, so the sheet opens the way the mock
// does: two summaries and one empty card ready to type into.
const INITIAL_CORRECTIONS: Correction[] = [
  { id: 1, day: '2026-11-06', issue: 'forgot', time: '08:30', reason: '' },
  { id: 2, day: '2026-11-02', issue: 'wrong-time', time: '17:00', reason: '' },
  { id: 3, day: '', issue: 'forgot', time: '', reason: '' },
];

const fieldClass =
  'h-[52px] w-full rounded-[12px] border border-edge bg-surface px-4 text-[15px] text-ink outline-none transition placeholder:text-muted focus:border-brand focus:ring-4 focus:ring-brand/10';

function dayLabel(iso: string): string {
  const [year, month, day] = iso.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return `${WEEKDAYS[date.getDay()]} ${day} ${MONTHS[month - 1]}`;
}

function issueLabel(issue: IssueKey): string {
  return ISSUES.find((option) => option.key === issue)?.label ?? 'Something else';
}

function isReady(correction: Correction): boolean {
  return correction.day.length > 0;
}

export function NewClockInFixes({
  open,
  onClose,
  onSubmit,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (summary: { count: number }) => void;
}) {
  if (!open) return null;
  return <ClockInForm onClose={onClose} onSubmit={onSubmit} />;
}

function ClockInForm({
  onClose,
  onSubmit,
}: {
  onClose: () => void;
  onSubmit: (summary: { count: number }) => void;
}) {
  const [corrections, setCorrections] = useState<Correction[]>(INITIAL_CORRECTIONS);
  const [activeId, setActiveId] = useState<number | null>(3);
  const [pendingRemove, setPendingRemove] = useState<number | null>(null);
  const nextId = useRef(4);

  const readyCorrections = corrections.filter(isReady);
  const pendingCorrection =
    pendingRemove === null
      ? null
      : (corrections.find((correction) => correction.id === pendingRemove) ?? null);

  function blankCorrection(): Correction {
    const correction: Correction = {
      id: nextId.current,
      day: '',
      issue: 'forgot',
      time: '',
      reason: '',
    };
    nextId.current += 1;
    return correction;
  }

  function patchCorrection(id: number, patch: Partial<Correction>) {
    setCorrections((current) =>
      current.map((correction) =>
        correction.id === id ? { ...correction, ...patch } : correction,
      ),
    );
  }

  function addCorrection() {
    const correction = blankCorrection();
    setCorrections((current) => [...current, correction]);
    setActiveId(correction.id);
  }

  function removeCorrection(id: number) {
    const remaining = corrections.filter((correction) => correction.id !== id);

    if (remaining.length === 0) {
      const correction = blankCorrection();
      setCorrections([correction]);
      setActiveId(correction.id);
      return;
    }

    setCorrections(remaining);
    if (activeId === id) setActiveId(null);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (readyCorrections.length === 0) return;

    onSubmit({ count: readyCorrections.length });
    onClose();
  }

  const footer = (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <p className="flex items-center justify-between text-[14px] text-muted lg:justify-start lg:gap-1.5">
        <span>
          {readyCorrections.length} {readyCorrections.length === 1 ? 'correction' : 'corrections'}{' '}
          ready
        </span>
        <span className="text-[15px] font-bold text-ink lg:hidden">Line Manager reviews</span>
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
          form="clock-in-form"
          disabled={readyCorrections.length === 0}
          className="h-[52px] flex-1 rounded-[12px] bg-brand text-[15.5px] font-semibold text-white transition hover:bg-brand-hover active:scale-[0.99] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/25 disabled:pointer-events-none disabled:opacity-40 lg:flex-none lg:px-8"
        >
          Submit corrections
        </button>
      </div>
    </div>
  );

  return (
    <RequestDialog
      title="Fix clock-ins"
      subtitle="Correct several days in one go"
      onClose={onClose}
      footer={footer}
    >
      <form id="clock-in-form" onSubmit={handleSubmit} className="space-y-4">
        <ul className="space-y-3">
          {corrections.map((correction, index) => {
            const expanded = activeId === correction.id;
            const ready = isReady(correction);
            const meta = ready
              ? [issueLabel(correction.issue), correction.time || null].filter(Boolean).join(' · ')
              : 'Fill in the details';

            return (
              <li
                key={correction.id}
                className="overflow-hidden rounded-[16px] border border-edge bg-surface"
              >
                <button
                  type="button"
                  onClick={() => setActiveId(expanded ? null : correction.id)}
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
                      {ready ? dayLabel(correction.day) : 'New correction'}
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
                      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 lg:gap-5">
                        <DateField
                          id={`correction-day-${correction.id}`}
                          label="Which day?"
                          value={correction.day}
                          onChange={(day) => patchCorrection(correction.id, { day })}
                        />

                        <div>
                          <label
                            htmlFor={`correction-issue-${correction.id}`}
                            className="text-[14.5px] font-semibold text-ink"
                          >
                            What went wrong?
                          </label>
                          <div className="relative mt-2">
                            <select
                              id={`correction-issue-${correction.id}`}
                              value={correction.issue}
                              onChange={(event) =>
                                patchCorrection(correction.id, {
                                  issue: event.target.value as IssueKey,
                                })
                              }
                              className={cn(fieldClass, 'appearance-none pr-11')}
                            >
                              {ISSUES.map((option) => (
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
                            htmlFor={`correction-time-${correction.id}`}
                            className="text-[14.5px] font-semibold text-ink"
                          >
                            <span className="lg:hidden">What should the time be?</span>
                            <span className="hidden lg:inline">Correct time</span>
                          </label>
                          <input
                            id={`correction-time-${correction.id}`}
                            type="time"
                            value={correction.time}
                            onChange={(event) =>
                              patchCorrection(correction.id, { time: event.target.value })
                            }
                            className={cn(
                              fieldClass,
                              'mt-2',
                              // Native clock glyph, sized to match the custom date field.
                              '[&::-webkit-calendar-picker-indicator]:size-[18px]',
                              '[&::-webkit-calendar-picker-indicator]:cursor-pointer',
                              '[&::-webkit-calendar-picker-indicator]:opacity-70',
                              '[&::-webkit-calendar-picker-indicator]:hover:opacity-100',
                            )}
                          />
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor={`correction-reason-${correction.id}`}
                          className="text-[14.5px] font-semibold text-ink"
                        >
                          Reason
                        </label>
                        <textarea
                          id={`correction-reason-${correction.id}`}
                          rows={2}
                          value={correction.reason}
                          onChange={(event) =>
                            patchCorrection(correction.id, { reason: event.target.value })
                          }
                          placeholder="Briefly explain what happened"
                          className="mt-2 w-full resize-none rounded-[12px] border border-edge bg-surface px-4 py-3 text-[15px] text-ink outline-none transition placeholder:text-muted focus:border-brand focus:ring-4 focus:ring-brand/10"
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() => setPendingRemove(correction.id)}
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
          onClick={addCorrection}
          className="flex h-[54px] w-full items-center justify-center gap-2 rounded-[14px] border-2 border-dashed border-brand/45 text-[15px] font-semibold text-brand transition hover:border-brand/70 hover:bg-brand-tint-soft focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15"
        >
          <PlusIcon className="size-[18px]" />
          Add another correction
        </button>

        <p className="flex items-start gap-2.5 rounded-[12px] bg-brand-tint-soft px-3.5 py-3 text-[13.5px] font-medium leading-snug text-brand-dark lg:items-center lg:px-4 lg:text-[14px]">
          <span aria-hidden className="text-[15px] leading-none">
            ⏰
          </span>
          <span>Corrections are reviewed by your Line Manager</span>
        </p>

        <Approvers steps={['Line Manager']} />
      </form>

      <ConfirmDialog
        open={pendingCorrection !== null}
        title="Remove this correction?"
        description={
          pendingCorrection === null
            ? ''
            : `${pendingCorrection.day ? dayLabel(pendingCorrection.day) : 'No day picked yet'} · ${issueLabel(
                pendingCorrection.issue,
              )}. Anything you typed in this entry is lost.`
        }
        confirmLabel="Remove correction"
        cancelLabel="Keep it"
        onConfirm={() => {
          if (pendingRemove !== null) removeCorrection(pendingRemove);
          setPendingRemove(null);
        }}
        onClose={() => setPendingRemove(null)}
      />
    </RequestDialog>
  );
}
