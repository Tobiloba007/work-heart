'use client';

import { useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { FIELD, LABEL, PRIMARY_BUTTON, Select } from './form-controls';

export type PeopleMode = 'csv' | 'manual';

const COLUMNS = ['Full name', 'Work email', 'Role', 'Department', 'Salary', 'Line manager'];

const MANUAL_ROLES = ['Employee', 'Line manager', 'HR', 'Finance officer', 'Executive'];

type Upload = { name: string; rows: number; size: string };

type Person = {
  id: number;
  name: string;
  email: string;
  role: string;
  department: string;
};

function UploadIcon({ className }: { className?: string }) {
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
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <path d="m7.5 8.5 4.5-4.5 4.5 4.5" />
      <path d="M12 4v11" />
    </svg>
  );
}

function PlusIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      className={className}
      aria-hidden
    >
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

function FileIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
      <path d="M14 3v5h5" />
      <path d="M9 13h6M9 17h4" />
    </svg>
  );
}

function DownloadIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d="M12 4v10" />
      <path d="m8 10.5 4 4 4-4" />
      <path d="M5 19h14" />
    </svg>
  );
}

function XIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      className={className}
      aria-hidden
    >
      <path d="m6 6 12 12M18 6 6 18" />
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

function initials(name: string) {
  const letters = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
  return letters || '?';
}

export function StepPeople({
  onNext,
  onCheck,
  onBack,
  notify,
  mode,
  onModeChange,
}: {
  onNext: () => void;
  onCheck: () => void;
  onBack: () => void;
  notify: (message: string) => void;
  mode: PeopleMode;
  onModeChange: (mode: PeopleMode) => void;
}) {
  const [upload, setUpload] = useState<Upload | null>({
    name: 'brightfield-staff.csv',
    rows: 128,
    size: '24 KB',
  });
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const [people, setPeople] = useState<Person[]>([]);
  const [draft, setDraft] = useState({
    name: '',
    email: '',
    role: MANUAL_ROLES[0],
    department: '',
  });

  function takeFile(file: File | undefined) {
    if (!file) return;
    if (!/\.csv$/i.test(file.name)) {
      setError('That file is not a CSV. Choose a .csv file.');
      notify('Only CSV files are supported.');
      return;
    }
    setError(null);
    setUpload({
      name: file.name,
      rows: 0,
      size: `${Math.max(1, Math.round(file.size / 1024))} KB`,
    });
    notify(`${file.name} uploaded.`);
  }

  function addPerson() {
    if (!draft.name.trim() || !draft.email.trim()) {
      notify('Add a full name and a work email first.');
      return;
    }
    setPeople((previous) => [
      ...previous,
      {
        ...draft,
        id: Date.now(),
        name: draft.name.trim(),
        email: draft.email.trim(),
        department: draft.department.trim(),
      },
    ]);
    setDraft({ name: '', email: '', role: MANUAL_ROLES[0], department: '' });
    notify('Person added.');
  }

  return (
    <form
      id="onboard-form"
      className="mt-6 space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (mode === 'csv' && !upload) {
          setError('Upload a CSV before we can check it.');
          notify('Upload a CSV to continue.');
          return;
        }
        if (mode === 'manual' && people.length === 0) {
          notify('Add at least one person to continue.');
          return;
        }
        setError(null);
        if (mode === 'csv') {
          onCheck();
          return;
        }
        onNext();
      }}
    >
      <div className="flex flex-col gap-2.5 sm:flex-row">
        {(
          [
            {
              key: 'csv',
              title: 'Upload a CSV',
              hint: 'Best for many people at once',
              icon: <UploadIcon className="size-[18px]" />,
            },
            {
              key: 'manual',
              title: 'Add one by one',
              hint: 'Type each person in',
              icon: <PlusIcon className="size-[18px]" />,
            },
          ] as const
        ).map((option) => {
          const selected = mode === option.key;
          return (
            <label
              key={option.key}
              className={cn(
                'flex flex-1 cursor-pointer items-center gap-3 rounded-xl border-[1.5px] px-4 py-3.5 transition-all duration-200 ease-out motion-reduce:transition-none',
                selected
                  ? 'border-[#0f7b5f] bg-[#f6fbf9]'
                  : 'border-edge bg-surface hover:border-[#c3d6cc] hover:bg-page',
              )}
            >
              <input
                type="radio"
                name="people-mode"
                checked={selected}
                onChange={() => {
                  onModeChange(option.key);
                  setError(null);
                }}
                className="size-[18px] shrink-0 appearance-none rounded-full border-[1.5px] border-[#c3cbd3] transition-all duration-200 checked:border-[5.5px] checked:border-[#0f7b5f] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/20 motion-reduce:transition-none"
              />
              <span
                className={cn(
                  'grid size-11 shrink-0 place-items-center rounded-[11px] transition-colors duration-200 motion-reduce:transition-none',
                  selected ? 'bg-[#d9ede5] text-[#0f7b5f]' : 'bg-[#eef2f0] text-[#5d7a6d]',
                )}
              >
                {option.icon}
              </span>
              <span className="min-w-0">
                <span className="block text-[13.5px] font-bold text-ink">{option.title}</span>
                <span className="mt-0.5 block text-[11.5px] leading-snug text-muted">
                  {option.hint}
                </span>
              </span>
            </label>
          );
        })}
      </div>

      {mode === 'csv' ? (
        <div className="animate-fade-in space-y-4">
          <div
            onDragOver={(event) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(event) => {
              event.preventDefault();
              setDragging(false);
              takeFile(event.dataTransfer.files?.[0]);
            }}
            className={cn(
              'rounded-xl border border-dashed px-4 py-8 text-center transition-all duration-200 ease-out motion-reduce:transition-none',
              dragging
                ? 'border-[#7c6ac4] bg-[#efeafd] ring-4 ring-[#5b4b9c]/10'
                : 'border-[#cdc5ea] bg-[#f7f5fd]',
            )}
          >
            <span className="mx-auto grid size-[52px] place-items-center rounded-full bg-[#e4dcf8] text-[#5b4b9c] transition-transform duration-200 motion-reduce:transition-none">
              <UploadIcon className="size-[22px]" />
            </span>
            <p className="mt-3 text-[14.5px] font-bold text-ink">Drop your CSV here</p>
            <p className="mt-1 text-[12px] text-muted">
              or{' '}
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="font-semibold text-[#5b4b9c] underline underline-offset-2 transition hover:text-[#463a7c] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#5b4b9c]/20"
              >
                browse files
              </button>{' '}
              · up to 5,000 people
            </p>
            <input
              ref={fileRef}
              type="file"
              accept=".csv,text/csv"
              className="sr-only"
              onChange={(event) => takeFile(event.target.files?.[0])}
            />
          </div>

          {upload ? (
            <div className="animate-fade-up flex items-center gap-3 rounded-xl border border-edge bg-surface px-3.5 py-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-[10px] bg-[#e8f4ef] text-[#0f7b5f]">
                <FileIcon className="size-[19px]" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13.5px] font-bold text-ink">{upload.name}</p>
                <p className="text-[11.5px] leading-relaxed text-muted">
                  {upload.rows ? `${upload.rows} rows · ` : ''}
                  {upload.size} · uploaded just now
                </p>
              </div>
              <span className="shrink-0 rounded-full bg-[#e8f4ef] px-2.5 py-1 text-[11px] font-semibold text-[#0f7b5f]">
                Uploaded
              </span>
              <button
                type="button"
                onClick={() => {
                  setUpload(null);
                  if (fileRef.current) fileRef.current.value = '';
                  notify('File removed.');
                }}
                className="shrink-0 rounded-lg px-1.5 py-1 text-[12.5px] font-semibold text-danger-ink transition hover:bg-[#fdf1f0] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-danger-ink/15 motion-reduce:transition-none"
              >
                Remove
              </button>
            </div>
          ) : null}

          {error ? (
            <p role="alert" className="text-[11.5px] font-medium text-danger-ink">
              {error}
            </p>
          ) : null}

          <div className="rounded-xl border border-edge bg-surface px-3.5 py-3.5">
            <div className="flex items-start justify-between gap-3">
              <p className="text-[13px] font-bold text-ink">Your file should have these columns</p>
              <button
                type="button"
                onClick={() => notify('The CSV template will download shortly.')}
                className="inline-flex shrink-0 items-center gap-1.5 text-[12.5px] font-semibold text-[#0f7b5f] transition hover:text-[#0b5c47] hover:underline focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15 motion-reduce:transition-none"
              >
                <DownloadIcon className="size-[15px]" />
                Download template
              </button>
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {COLUMNS.map((column) => (
                <span
                  key={column}
                  className="rounded-full border border-line bg-page px-2.5 py-1 text-[11.5px] font-medium text-ink"
                >
                  {column}
                </span>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="animate-fade-in space-y-4">
          <div className="rounded-xl border border-edge bg-surface p-3.5">
            <div className="grid gap-3.5 sm:grid-cols-2">
              <label className="block">
                <span className={LABEL}>Full name</span>
                <input
                  className={FIELD}
                  value={draft.name}
                  onChange={(event) => setDraft({ ...draft, name: event.target.value })}
                  placeholder="Amaka Obi"
                />
              </label>
              <label className="block">
                <span className={LABEL}>Work email</span>
                <input
                  type="email"
                  className={FIELD}
                  value={draft.email}
                  onChange={(event) => setDraft({ ...draft, email: event.target.value })}
                  placeholder="amaka@brightfield.com"
                />
              </label>
            </div>
            <div className="mt-3.5 grid gap-3.5 sm:grid-cols-2">
              <label className="block">
                <span className={LABEL}>Role</span>
                <Select
                  value={draft.role}
                  onChange={(event) => setDraft({ ...draft, role: event.target.value })}
                >
                  {MANUAL_ROLES.map((option) => (
                    <option key={option}>{option}</option>
                  ))}
                </Select>
              </label>
              <label className="block">
                <span className={LABEL}>Department</span>
                <input
                  className={FIELD}
                  value={draft.department}
                  onChange={(event) => setDraft({ ...draft, department: event.target.value })}
                  placeholder="Operations"
                />
              </label>
            </div>
            <button
              type="button"
              onClick={addPerson}
              className="mt-3.5 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-edge bg-surface text-[12.5px] font-semibold text-ink transition-all duration-200 ease-out hover:bg-page active:scale-[0.99] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15 motion-reduce:transition-none motion-reduce:active:scale-100"
            >
              <PlusIcon className="size-4" />
              Add person
            </button>
          </div>

          {people.length > 0 ? (
            <ul className="space-y-2">
              {people.map((person) => (
                <li
                  key={person.id}
                  className="animate-fade-up flex items-center gap-3 rounded-xl border border-edge bg-surface px-3.5 py-2.5"
                >
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#e8f4ef] text-[11.5px] font-bold text-[#0f7b5f]">
                    {initials(person.name)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-semibold text-ink">
                      {person.name}
                    </span>
                    <span className="block truncate text-[11.5px] text-muted">
                      {person.role} · {person.email}
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setPeople((previous) => previous.filter((item) => item.id !== person.id))
                    }
                    aria-label={`Remove ${person.name}`}
                    className="shrink-0 rounded-lg p-1.5 text-muted transition hover:bg-page hover:text-danger-ink focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15 motion-reduce:transition-none"
                  >
                    <XIcon className="size-4" />
                  </button>
                </li>
              ))}
            </ul>
          ) : null}

          <p className="text-[11.5px] leading-relaxed text-muted">
            Each person gets an invitation after you finish setup. You can add the rest of the team
            from the dashboard at any time.
          </p>
        </div>
      )}

      <div className="rounded-xl bg-[#eff7f3] px-3.5 py-3">
        <p className="text-[12px] leading-relaxed text-[#2f5a4c]">
          <span className="font-semibold">Salaries are private.</span> Only payroll, HR and
          executives can see them, and they are used only to run payroll.
        </p>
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
          {mode === 'manual' ? 'Continue' : 'Check my file'}
        </button>
      </div>
    </form>
  );
}
