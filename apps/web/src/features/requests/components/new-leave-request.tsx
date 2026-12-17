'use client';

import { useState, type FormEvent } from 'react';
import { ChevronDownIcon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';
import {
  LEAVE_BALANCE,
  LEAVE_TYPES,
  countWorkingDays,
  type LeaveTypeKey,
} from '../data';
import { DateField } from './date-field';
import { Approvers, UploadField } from './request-fields';
import { RequestDialog } from './request-dialog';

// 16–20 Nov 2026 is the approved leave already on the Requests screen.
const DEFAULT_FROM = '2026-11-16';
const DEFAULT_TO = '2026-11-20';

const fieldClass =
  'h-[52px] w-full rounded-[12px] border border-edge bg-surface px-4 text-[15px] text-ink outline-none transition placeholder:text-muted focus:border-brand focus:ring-4 focus:ring-brand/10';

function plural(count: number, word: string) {
  return `${count} ${word}${count === 1 ? '' : 's'}`;
}

export function NewLeaveRequest({
  open,
  onClose,
  onSubmit,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (summary: { days: number; type: LeaveTypeKey }) => void;
}) {
  if (!open) return null;
  return <LeaveForm onClose={onClose} onSubmit={onSubmit} />;
}

function LeaveForm({
  onClose,
  onSubmit,
}: {
  onClose: () => void;
  onSubmit: (summary: { days: number; type: LeaveTypeKey }) => void;
}) {
  const [type, setType] = useState<LeaveTypeKey>('annual');
  const [from, setFrom] = useState(DEFAULT_FROM);
  const [to, setTo] = useState(DEFAULT_TO);
  const [reason, setReason] = useState('');
  const [fileName, setFileName] = useState<string | null>(null);

  const days = countWorkingDays(from, to);
  const remaining = Math.max(0, LEAVE_BALANCE.left - days);
  const reversed = Boolean(from && to) && to < from;
  const blocked = reversed || days === 0;

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (blocked) return;

    onSubmit({ days, type });
    onClose();
  }

  const footer = (
    <div className="flex items-center justify-between gap-4">
      <p className="hidden text-[14.5px] text-text-2 lg:block">{plural(days, 'working day')}</p>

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
          form="leave-request-form"
          disabled={blocked}
          className="h-[52px] flex-1 rounded-[12px] bg-brand text-[15.5px] font-semibold text-white transition hover:bg-brand-hover active:scale-[0.99] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/25 disabled:pointer-events-none disabled:opacity-40 lg:flex-none lg:px-8"
        >
          Submit request
        </button>
      </div>
    </div>
  );

  return (
    <RequestDialog
      title="New leave request"
      subtitle="Plan time off and see who approves it"
      onClose={onClose}
      footer={footer}
    >
      <form id="leave-request-form" onSubmit={handleSubmit} className="space-y-5">
        {/* One row on desktop (type / from / to). On a phone the dates sit in
            a 130px column each, which clips, so everything stacks below `sm`. */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)] lg:gap-5">
          <div className="sm:col-span-2 lg:col-span-1">
            <label htmlFor="leave-type" className="text-[14.5px] font-semibold text-ink">
              Leave type
            </label>
            <div className="relative mt-2">
              <select
                id="leave-type"
                value={type}
                onChange={(event) => setType(event.target.value as LeaveTypeKey)}
                className={cn(fieldClass, 'appearance-none pr-11')}
              >
                {LEAVE_TYPES.map((option) => (
                  <option key={option.key} value={option.key}>
                    {option.key === 'annual'
                      ? `${option.label} (${LEAVE_BALANCE.left} days left)`
                      : option.label}
                  </option>
                ))}
              </select>
              <ChevronDownIcon className="pointer-events-none absolute right-4 top-1/2 size-[18px] -translate-y-1/2 text-muted" />
            </div>
          </div>

          <DateField
            id="leave-from"
            label="From"
            value={from}
            other={to}
            onChange={setFrom}
          />

          <DateField
            id="leave-to"
            label="To"
            value={to}
            other={from}
            align="end"
            onChange={setTo}
          />
        </div>

        {reversed ? (
          <p
            role="alert"
            className="rounded-[12px] border border-danger-line bg-danger/60 px-4 py-3 text-[14px] font-medium text-danger-ink"
          >
            The end date can&apos;t be before the start date.
          </p>
        ) : (
          <p
            aria-live="polite"
            className="flex items-center gap-2 rounded-[12px] bg-brand-tint-soft px-4 py-3.5 text-[14.5px] text-brand-dark"
          >
            <span aria-hidden>🌴</span>
            <span>
              <strong className="font-semibold">{plural(days, 'working day')}</strong>
              {' · '}
              {days > 0
                ? `you'll have ${plural(remaining, 'day')} left`
                : 'pick at least one weekday'}
            </span>
          </p>
        )}

        <div>
          <label htmlFor="leave-reason" className="text-[14.5px] font-semibold text-ink">
            Reason <span className="font-medium text-muted">(optional)</span>
          </label>
          <textarea
            id="leave-reason"
            rows={4}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            placeholder="Anything your manager should know"
            className="mt-2 w-full resize-none rounded-[12px] border border-edge bg-surface px-4 py-3 text-[15px] text-ink outline-none transition placeholder:text-muted focus:border-brand focus:ring-4 focus:ring-brand/10"
          />
        </div>

        <UploadField
          label={
            <>
              Medical note <span className="font-medium text-muted">(needed for sick leave)</span>
            </>
          }
          hint="PDF or photo · up to 10 MB"
          fileName={fileName}
          onFile={setFileName}
        />

        <Approvers steps={['Line Manager', 'HR']} />
      </form>
    </RequestDialog>
  );
}

