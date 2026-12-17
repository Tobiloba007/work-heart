'use client';

import { useState } from 'react';
import { Logo } from '@/components/brand/logo';
import { LABEL, PRIMARY_BUTTON } from './form-controls';
import { WORKSPACE_DOMAIN } from './step-workspace';

const BASE_EMPLOYEES = 98;
const BASE_MANAGERS = 14;

const GROUPS = [
  {
    key: 'hr',
    label: 'HR',
    count: 3,
    people: 'Ngozi Adeyemi and 2 others',
    can: 'Can see employee records, leave and notices',
  },
  {
    key: 'finance',
    label: 'Finance and payroll',
    count: 4,
    people: 'Funmi Adebayo and 3 others',
    can: 'Can see payroll, payslips and expense payouts',
  },
  {
    key: 'executives',
    label: 'Executives',
    count: 3,
    people: 'Chidi Okeke and 2 others',
    can: 'Can see company-wide reports and large approvals',
  },
] as const;

const SCHEDULES = ['Send now', 'Schedule for Mon 16 Nov, 08:00'];

function ChevronLeft({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d="m15 6-6 6 6 6" />
    </svg>
  );
}

export function StepInvite({ onSend, onBack }: { onSend: () => void; onBack: () => void }) {
  const [confirmed, setConfirmed] = useState<Record<string, boolean>>({
    hr: true,
    finance: true,
    executives: true,
  });
  const [schedule, setSchedule] = useState(SCHEDULES[0]);
  const [remind, setRemind] = useState(true);

  const demoted = GROUPS.filter((group) => !confirmed[group.key]).reduce(
    (total, group) => total + group.count,
    0,
  );
  const elevated = GROUPS.filter((group) => confirmed[group.key]).reduce(
    (total, group) => total + group.count,
    0,
  );
  const employees = BASE_EMPLOYEES + demoted;
  const total =
    BASE_EMPLOYEES + BASE_MANAGERS + GROUPS.reduce((sum, group) => sum + group.count, 0);

  const rows = [
    { label: 'Employees', note: null, count: employees },
    { label: 'Line managers', note: 'Found from the Line manager column', count: BASE_MANAGERS },
    ...GROUPS.map((group) => ({
      label: group.label,
      note: 'Needs your confirmation below',
      count: confirmed[group.key] ? group.count : 0,
    })),
  ].filter((row) => row.count > 0);

  return (
    <form
      id="onboard-form"
      className="mt-6 space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        onSend();
      }}
    >
      <div className="rounded-xl border border-edge bg-surface px-3.5 py-3.5">
        <p className="text-[13px] font-bold text-ink">Who will be invited</p>
        <ul className="mt-2.5 divide-y divide-line">
          {rows.map((row) => (
            <li key={row.label} className="flex items-start justify-between gap-3 py-2">
              <span className="min-w-0">
                <span className="block text-[12.5px] font-medium leading-snug text-ink">
                  {row.label}
                </span>
                {row.note ? (
                  <span className="mt-0.5 block text-[11px] leading-snug text-muted">
                    {row.note}
                  </span>
                ) : null}
              </span>
              <span
                key={row.count}
                className="animate-pop shrink-0 text-[13px] font-bold leading-snug tabular-nums text-ink"
              >
                {row.count}
              </span>
            </li>
          ))}
        </ul>
        <div className="flex items-center justify-between gap-3 border-t border-[#cdd4db] pt-2.5">
          <span className="text-[12.5px] font-bold text-ink">Total</span>
          <span className="text-[12.5px] font-bold tabular-nums text-ink">{total} invites</span>
        </div>
        <p className="mt-2 text-[11px] leading-relaxed text-muted">
          Everyone starts as an Employee. The Super Admin role can&apos;t be set from a file.
        </p>
      </div>

      <div className="rounded-xl border border-[#f0e3bd] bg-[#fdf8ea] px-3.5 py-3.5">
        <p className="text-[13px] font-bold text-[#8a5a06]">
          Confirm elevated access ({elevated} {elevated === 1 ? 'person' : 'people'})
        </p>
        <p className="mt-1 text-[11.5px] leading-relaxed text-[#6b6350]">
          {elevated > 0
            ? 'These roles can see sensitive information, so a file can’t grant them on its own. Untick anyone who should be a regular Employee.'
            : 'No one will have elevated access. Everyone in the file starts as an Employee.'}
        </p>
        <ul className="mt-2.5 space-y-3">
          {GROUPS.map((group) => (
            <li key={group.key} className="flex items-start gap-2.5">
              <input
                type="checkbox"
                checked={confirmed[group.key]}
                onChange={() =>
                  setConfirmed((previous) => ({ ...previous, [group.key]: !previous[group.key] }))
                }
                aria-label={`Confirm ${group.label} access`}
                className="mt-0.5 size-4 shrink-0 rounded accent-[#0f7b5f] transition-opacity duration-200 motion-reduce:transition-none"
              />
              <span className="min-w-0">
                <span className="block text-[12.5px] font-bold leading-snug text-ink">
                  {group.label} · {group.count} people
                </span>
                <span className="mt-0.5 block text-[11px] leading-snug text-muted">
                  {group.people}
                </span>
                <span className="mt-0.5 block text-[11px] leading-snug text-muted">
                  {group.can}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-xl bg-[#f1f3f5] px-3.5 py-2.5">
        <p className="text-[10.5px] font-medium uppercase tracking-[0.06em] text-muted">Subject</p>
        <p className="mt-0.5 text-[12.5px] font-bold leading-snug text-ink">
          Tayo invited you to join Brightfield on WorkHeart
        </p>
      </div>

      <div className="rounded-xl border border-edge bg-surface px-3.5 py-3.5">
        <div className="flex items-center gap-2">
          <Logo className="size-7 rounded-[8px]" />
          <span className="text-[13.5px] font-bold tracking-[-0.01em] text-ink">WorkHeart</span>
        </div>
        <p className="mt-3 text-[12px] text-ink">Hi Adaeze,</p>
        <p className="mt-1.5 text-[12px] leading-relaxed text-muted">
          <span className="font-semibold text-ink">Tayo Adeleke</span> has added you to the
          Brightfield Logistics workspace. Clock in, make requests and see your payslips in one
          place.
        </p>
        <div className="mt-3">
          <span className="inline-flex h-9 items-center rounded-lg bg-brand px-3.5 text-[12.5px] font-semibold text-white">
            Join the workspace
          </span>
        </div>
        <p className="mt-2.5 text-[10.5px] leading-relaxed text-muted">
          Your link works for 7 days. Your workspace address: brightfield.{WORKSPACE_DOMAIN}
        </p>
      </div>

      <label className="block">
        <span className={LABEL}>Add a personal message (optional)</span>
        <textarea
          rows={2}
          defaultValue="Welcome to the new system. Please join before Monday."
          className="min-h-[66px] w-full resize-y rounded-xl border border-edge bg-surface px-3.5 py-2.5 text-[13px] leading-relaxed text-ink outline-none transition placeholder:text-[#9aa3af] focus:border-brand focus:ring-4 focus:ring-brand/10 motion-reduce:transition-none"
        />
      </label>

      <fieldset>
        <legend className={LABEL}>When should invites go out?</legend>
        <div className="mt-2 space-y-2">
          {SCHEDULES.map((option) => (
            <label key={option} className="flex cursor-pointer items-center gap-2.5">
              <input
                type="radio"
                name="invite-schedule"
                checked={schedule === option}
                onChange={() => setSchedule(option)}
                className="size-[18px] shrink-0 appearance-none rounded-full border-[1.5px] border-[#c3cbd3] transition-all duration-200 checked:border-[5.5px] checked:border-[#0f7b5f] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/20 motion-reduce:transition-none"
              />
              <span className="text-[12.5px] text-ink">{option}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="space-y-2.5 pt-1">
        <label className="flex cursor-pointer items-start gap-2.5">
          <input
            type="checkbox"
            checked={remind}
            onChange={() => setRemind((previous) => !previous)}
            className="mt-0.5 size-4 shrink-0 rounded accent-[#0f7b5f]"
          />
          <span className="text-[12px] leading-relaxed text-ink">
            Remind people who haven&apos;t joined after 3 days
          </span>
        </label>
        <label className="flex items-start gap-2.5">
          <input
            type="checkbox"
            defaultChecked
            disabled
            className="mt-0.5 size-4 shrink-0 rounded accent-[#0f7b5f] opacity-70"
          />
          <span className="text-[12px] leading-relaxed text-[#6b7280]">
            Two-step verification is required for line managers, HR, finance, executives and admins{' '}
            <span className="ml-1 rounded-full bg-page px-1.5 py-0.5 text-[10px] font-semibold text-muted">
              Required
            </span>
          </span>
        </label>
      </div>

      <div className="hidden items-center justify-between gap-4 pt-2 lg:flex">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1 text-[13px] font-semibold text-muted transition hover:text-ink focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15"
        >
          <ChevronLeft className="size-4" />
          Back
        </button>
        <button type="submit" className={PRIMARY_BUTTON}>
          Send {total} invites
        </button>
      </div>
    </form>
  );
}
