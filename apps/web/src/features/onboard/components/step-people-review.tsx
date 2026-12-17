'use client';

import { cn } from '@/lib/utils';
import { PRIMARY_BUTTON, StatusDot } from './form-controls';

export const TOTAL_ROWS = 128;

export const FIX_ROWS = [
  { row: 14, name: 'Tunde Bello', issue: 'Invalid email: tunde.bello@brightfield' },
  { row: 33, name: 'Femi Adeyemi', issue: 'Line manager not found: “Ibrahim Moosa”' },
  { row: 47, name: 'Amina Yusuf', issue: 'Duplicate email, also on row 12' },
  { row: 61, name: 'Kunle Ajayi', issue: 'Department is empty' },
  { row: 88, name: 'Halima Bello', issue: 'Salary is not a number: “N/A”' },
  { row: 102, name: 'Rita Obi', issue: 'Role not recognised: “Designer”' },
];

const COLUMN_MAP = [
  { source: 'Name', target: 'Full name' },
  { source: 'Email', target: 'Work email' },
  { source: 'Job title', target: 'Role' },
  { source: 'Team', target: 'Department' },
  { source: 'Monthly pay', target: 'Salary' },
  { source: 'Reports to', target: 'Line manager' },
];

const TARGETS = [
  'Full name',
  'Work email',
  'Role',
  'Department',
  'Salary',
  'Line manager',
  'Ignore column',
];

type Tone = 'mint' | 'slate' | 'sand' | 'rose' | 'sky';

const TONES: Record<Tone, string> = {
  mint: 'bg-[#dcefe7] text-[#0f7b5f]',
  slate: 'bg-[#dde6f2] text-[#3a5a86]',
  sand: 'bg-[#f6e8cf] text-[#94682a]',
  rose: 'bg-[#f8e0e8] text-[#9c3457]',
  sky: 'bg-[#dbe6f6] text-[#34558f]',
};

const PREVIEW: {
  initials: string;
  name: string;
  email: string;
  role: string;
  department: string;
  manager: string;
  tone: Tone;
}[] = [
  {
    initials: 'AN',
    name: 'Adaeze Nwosu',
    email: 'adaeze.nwosu@brightfield.com',
    role: 'Operations Manager',
    department: 'Operations',
    manager: 'Ibrahim Moosa',
    tone: 'mint',
  },
  {
    initials: 'CE',
    name: 'Chiamaka Eze',
    email: 'chiamaka.eze@brightfield.com',
    role: 'Sales Executive',
    department: 'Sales',
    manager: 'Obinna Uche',
    tone: 'slate',
  },
  {
    initials: 'DA',
    name: 'Dayo Alade',
    email: 'dayo.alade@brightfield.com',
    role: 'Software Engineer',
    department: 'Engineering',
    manager: 'Funke Adebayo',
    tone: 'sand',
  },
  {
    initials: 'IN',
    name: 'Ifeoma Nnamdi',
    email: 'ifeoma.nnamdi@brightfield.com',
    role: 'Graphic Designer',
    department: 'Design',
    manager: 'Emeka Obi',
    tone: 'rose',
  },
  {
    initials: 'HG',
    name: 'Hauwa Garba',
    email: 'hauwa.garba@brightfield.com',
    role: 'Operations Coordinator',
    department: 'Operations',
    manager: 'Zainab Bello',
    tone: 'sky',
  },
];

function ChevronRight({ className }: { className?: string }) {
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
      <path d="m9 6 6 6-6 6" />
    </svg>
  );
}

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

function ChevronDown({ className }: { className?: string }) {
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
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function Stat({
  label,
  value,
  unit,
  tone,
}: {
  label: string;
  value: number;
  unit: string;
  tone: 'ok' | 'bad' | 'plain';
}) {
  return (
    <div
      className={cn(
        'rounded-xl border px-3 py-3 transition-colors duration-300 motion-reduce:transition-none',
        tone === 'ok' && 'border-[#cfe6da] bg-[#eef8f3]',
        tone === 'bad' && 'border-[#f6d5d0] bg-[#fdf3f1]',
        tone === 'plain' && 'border-edge bg-page',
      )}
    >
      <p className="text-[11px] font-medium leading-tight text-muted">{label}</p>
      <p
        key={value}
        className={cn(
          'animate-pop mt-1 text-[22px] font-bold leading-none tabular-nums',
          tone === 'ok' && 'text-[#0f7b5f]',
          tone === 'bad' && 'text-[#b3261e]',
          tone === 'plain' && 'text-ink',
        )}
      >
        {value}
      </p>
      <p className="mt-1 text-[11px] leading-none text-muted">{unit}</p>
    </div>
  );
}

export function StepPeopleReview({
  onNext,
  onBack,
  notify,
  fixedRows,
  onFix,
}: {
  onNext: () => void;
  onBack: () => void;
  notify: (message: string) => void;
  fixedRows: number[];
  onFix: (row: number) => void;
}) {
  const open = FIX_ROWS.filter((row) => !fixedRows.includes(row.row));
  const remaining = open.length;
  const ready = TOTAL_ROWS - remaining;

  return (
    <form
      id="onboard-form"
      className="mt-6 space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        onNext();
      }}
    >
      <div className="grid grid-cols-3 gap-2.5">
        <Stat label="Ready to invite" value={ready} unit="people" tone="ok" />
        <Stat label="Need fixing" value={remaining} unit="rows" tone={remaining ? 'bad' : 'ok'} />
        <Stat label="Total in file" value={TOTAL_ROWS} unit="rows" tone="plain" />
      </div>

      <div className="rounded-xl border border-edge bg-surface px-3.5 py-3.5">
        <p className="text-[13px] font-bold text-ink">Match your columns</p>
        <p className="mt-1 text-[11.5px] leading-relaxed text-muted">
          We matched all 6 automatically. Change any that look wrong.
        </p>

        <ul className="mt-2 divide-y divide-line">
          {COLUMN_MAP.map((column) => (
            <li key={column.source} className="flex items-center gap-2 py-2">
              <span className="w-[86px] shrink-0 text-[11.5px] leading-snug text-muted sm:w-[120px] sm:text-[12px]">
                Your column <span className="font-bold text-ink">{column.source}</span>
              </span>
              <ChevronRight className="size-3.5 shrink-0 text-[#9aa3af]" />
              <span className="relative min-w-0 flex-1">
                <select
                  defaultValue={column.target}
                  onChange={() => notify(`${column.source} column mapping updated.`)}
                  aria-label={`Map ${column.source} to a WorkHeart column`}
                  className="h-9 w-full appearance-none rounded-lg border border-edge bg-surface pl-2.5 pr-8 text-[12.5px] text-ink outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/10 motion-reduce:transition-none"
                >
                  {TARGETS.map((target) => (
                    <option key={target}>{target}</option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted" />
              </span>
              <StatusDot tone="ok" />
            </li>
          ))}
        </ul>
      </div>

      <div
        className={cn(
          'rounded-xl border px-3.5 py-3.5 transition-colors duration-300 motion-reduce:transition-none',
          remaining ? 'border-[#f3c9c3] bg-[#fdf4f2]' : 'border-[#cfe6da] bg-[#f2faf6]',
        )}
      >
        <div className="flex items-center justify-between gap-2">
          <p
            className={cn(
              'text-[13px] font-bold',
              remaining ? 'text-[#b3261e]' : 'text-[#0f7b5f]',
            )}
          >
            {remaining
              ? `${remaining} ${remaining === 1 ? 'row' : 'rows'} need fixing`
              : 'Every row looks good'}
          </p>
          <button
            type="button"
            onClick={() => notify('The error report will download as a CSV.')}
            className="shrink-0 rounded-lg border border-[#e3cdc9] bg-surface px-2.5 py-1.5 text-[11px] font-semibold text-ink transition hover:bg-page focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15 motion-reduce:transition-none"
          >
            Download error report (no salary values)
          </button>
        </div>

        {remaining ? (
          <ul className="mt-1 divide-y divide-[#f4ddd9]">
            {open.map((row) => (
              <li key={row.row} className="animate-fade-in flex items-start gap-3 py-2.5">
                <span className="w-[46px] shrink-0 pt-0.5 text-[11px] leading-none text-muted">
                  Row {row.row}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[12.5px] font-bold leading-snug text-ink">
                    {row.name}
                  </span>
                  <span className="mt-0.5 block text-[11.5px] leading-snug text-[#b3261e]">
                    {row.issue}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onFix(row.row);
                    notify(`Row ${row.row} fixed — ${row.name} will be invited.`);
                  }}
                  className="shrink-0 rounded-md px-2 py-1 text-[12px] font-semibold text-ink transition hover:bg-white/80 hover:underline focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15 motion-reduce:transition-none"
                >
                  Fix
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-[11.5px] leading-relaxed text-[#2f5a4c]">
            All {FIX_ROWS.length} rows were fixed. Everyone in the file can be invited.
          </p>
        )}

        <p className="mt-1 text-[11.5px] leading-relaxed text-[#8a5f59]">
          {remaining
            ? 'You can fix these now, or skip them and add those people later.'
            : 'You can still remove anyone from the dashboard after they are invited.'}
        </p>
      </div>

      <div className="rounded-xl border border-edge bg-surface px-3.5 py-3.5">
        <p className="text-[13px] font-bold text-ink">
          <span className="sm:hidden">Preview</span>
          <span className="hidden sm:inline">Preview of the first 5 rows</span>
        </p>

        <ul className="mt-3 space-y-3 sm:hidden">
          {PREVIEW.map((person) => (
            <li key={person.email} className="flex items-center gap-2.5">
              <span
                className={cn(
                  'grid size-[30px] shrink-0 place-items-center rounded-full text-[10px] font-bold',
                  TONES[person.tone],
                )}
              >
                {person.initials}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[12.5px] font-semibold text-ink">
                  {person.name}
                </span>
                <span className="block truncate text-[11px] text-muted">
                  {person.role} · {person.department}
                </span>
              </span>
              <span className="shrink-0 text-[12px] tracking-[0.15em] text-muted">••••••</span>
            </li>
          ))}
        </ul>

        <div className="mt-2 hidden overflow-x-auto sm:block">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="text-[11px] text-muted">
                <th className="pb-2 font-medium">Name</th>
                <th className="pb-2 font-medium">Work email</th>
                <th className="pb-2 font-medium">Role</th>
                <th className="pb-2 font-medium">Department</th>
                <th className="pb-2 font-medium">Salary</th>
                <th className="pb-2 font-medium">Line manager</th>
              </tr>
            </thead>
            <tbody>
              {PREVIEW.map((person) => (
                <tr key={person.email} className="border-t border-line">
                  <td className="py-2.5 pr-3">
                    <span className="flex items-center gap-2">
                      <span
                        className={cn(
                          'grid size-6 shrink-0 place-items-center rounded-full text-[9.5px] font-bold',
                          TONES[person.tone],
                        )}
                      >
                        {person.initials}
                      </span>
                      <span className="whitespace-nowrap text-[12px] font-semibold text-ink">
                        {person.name}
                      </span>
                    </span>
                  </td>
                  <td className="py-2.5 pr-3 text-[11.5px] text-muted">{person.email}</td>
                  <td className="py-2.5 pr-3 text-[12px] text-ink">{person.role}</td>
                  <td className="py-2.5 pr-3 text-[12px] text-ink">{person.department}</td>
                  <td className="py-2.5 pr-3 text-[12px] tracking-[0.15em] text-muted">••••••</td>
                  <td className="py-2.5 text-[12px] text-ink">{person.manager}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="mt-2 text-[11px] text-muted">Salaries stay hidden in this preview.</p>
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
          Continue with {ready} people
        </button>
      </div>
    </form>
  );
}
