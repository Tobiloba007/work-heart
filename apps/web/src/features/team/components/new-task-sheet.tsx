'use client';

import { useEffect, useRef, useState } from 'react';
import { Avatar } from '@/components/ui/avatar';
import {
  CheckIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ClockIcon,
  CloseIcon,
  SearchIcon,
} from '@/components/ui/icons';
import { DateField } from '@/features/requests/components/date-field';
import { cn } from '@/lib/utils';
import { COMPANY_PEOPLE, TEAM, TEAM_STATUS_LABEL, type TeamMember } from '../data';

const DEFAULT_SELECTED = ['Ada Okafor', 'Tolu Adeniyi', 'Rita Obi'];
const REPORTS = ['Daily', 'Weekly', 'Monthly'] as const;

function loadTone(member: TeamMember) {
  if (member.tasks >= 4) return { color: 'bg-[#cc3a30]', label: 'Busy' };
  if (member.tasks >= 2) return { color: 'bg-[#4b9b8d]', label: 'Normal' };
  return { color: 'bg-[#8cc3b3]', label: 'Light' };
}

function Workload({ member }: { member: TeamMember }) {
  const tone = loadTone(member);

  return (
    <div className="flex flex-col items-end gap-1">
      <span className="flex items-center gap-1">
        {Array.from({ length: 5 }, (_, index) => (
          <span
            key={index}
            className={cn(
              'h-1.5 w-3 rounded-full',
              index < member.tasks ? tone.color : 'bg-[#e6e6e2]',
            )}
          />
        ))}
      </span>
      <span className="text-[12.5px] text-muted">
        {member.tasks} open · {tone.label}
      </span>
    </div>
  );
}

function Checkbox({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={onChange}
      className="inline-flex items-center gap-2 text-[14.5px] font-medium text-ink focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15"
    >
      <span
        className={cn(
          'grid size-5 place-items-center rounded-[5px] border transition-colors duration-150',
          checked ? 'border-brand bg-brand text-white' : 'border-line bg-surface text-transparent',
        )}
      >
        <CheckIcon className="size-3.5" />
      </span>
      {label}
    </button>
  );
}

export function NewTaskSheet({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated: (count: number) => void;
}) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [selected, setSelected] = useState<string[]>(DEFAULT_SELECTED);
  const [lead, setLead] = useState<string | null>(DEFAULT_SELECTED[0] ?? null);
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<'team' | 'everyone'>('team');
  const [dueDate, setDueDate] = useState('2026-11-13');
  const [dueTime, setDueTime] = useState('17:00');
  const [priority, setPriority] = useState('Medium');
  const [reports, setReports] = useState<string[]>(['Daily', 'Weekly']);

  // Keep the latest onClose without re-running the reset effect on every parent
  // render (the parent passes a new function each time).
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  // Fresh form each time the sheet opens, and lock the page behind it.
  useEffect(() => {
    if (!open) return;

    setName('');
    setDescription('');
    setSelected(DEFAULT_SELECTED);
    setLead(DEFAULT_SELECTED[0] ?? null);
    setQuery('');
    setTab('team');
    setDueDate('2026-11-13');
    setDueTime('17:00');
    setPriority('Medium');
    setReports(['Daily', 'Weekly']);

    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCloseRef.current();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  if (!open) return null;

  const needle = query.trim().toLowerCase();
  const matches = (text: string) => needle === '' || text.toLowerCase().includes(needle);

  const visibleMembers = TEAM.members.filter(
    (member) => matches(member.name) || matches(member.role),
  );
  const visiblePeople = COMPANY_PEOPLE.filter(
    (person) => matches(person.name) || matches(person.role) || matches(person.team),
  );

  function toggleMember(memberName: string) {
    setSelected((current) => {
      if (current.includes(memberName)) {
        const next = current.filter((value) => value !== memberName);
        if (lead === memberName) setLead(next[0] ?? null);
        return next;
      }
      if (!lead) setLead(memberName);
      return [...current, memberName];
    });
  }

  const inputClass =
    'h-12 w-full rounded-xl border border-line bg-surface px-4 text-[15px] text-ink outline-none transition placeholder:text-muted focus:border-brand focus:ring-4 focus:ring-brand/10';

  return (
    <div
      className="fixed inset-0 z-50 lg:flex lg:items-center lg:justify-center"
      role="dialog"
      aria-modal="true"
      aria-label="New task"
    >
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="absolute inset-0 hidden cursor-default bg-ink/40 backdrop-blur-[1px] lg:block"
        tabIndex={-1}
      />

      <div className="relative flex h-full flex-col overflow-hidden bg-surface lg:h-[min(calc(100vh-4rem),980px)] lg:w-full lg:max-w-[960px] lg:rounded-[28px] lg:shadow-2xl">
        <header className="flex items-start justify-between gap-3 px-5 pb-1 pt-5 lg:px-8 lg:pt-7">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              aria-label="Back"
              className="grid size-10 shrink-0 place-items-center rounded-xl border border-edge bg-surface text-ink transition hover:bg-page focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15 lg:hidden"
            >
              <ChevronLeftIcon className="size-[18px]" />
            </button>
            <div>
              <h2 className="text-[22px] font-bold tracking-[-0.01em] text-ink lg:text-[26px]">
                New task
              </h2>
              <p className="mt-0.5 hidden text-[15px] text-muted lg:block">
                Give your team something to work on
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="hidden size-10 shrink-0 place-items-center rounded-full border border-edge bg-surface text-ink transition hover:bg-page focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15 lg:grid"
          >
            <CloseIcon className="size-[18px]" />
          </button>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-6 pt-3 lg:px-8">
          <label htmlFor="task-name" className="block text-[14.5px] font-semibold text-ink">
            Task name
          </label>
          <input
            id="task-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="e.g. Submit weekly report"
            className={cn(inputClass, 'mt-1.5')}
          />

          <label htmlFor="task-description" className="mt-4 block text-[14.5px] font-semibold text-ink">
            Description
          </label>
          <textarea
            id="task-description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="What needs to be done?"
            className={cn(
              inputClass,
              'mt-1.5 h-[92px] resize-none py-3 leading-relaxed',
            )}
          />

          <div className="mt-4 flex items-center justify-between gap-3">
            <span className="text-[14.5px] font-semibold text-ink">Assign to</span>
            {selected.length > 0 ? (
              <span className="flex items-center gap-2 text-[13.5px] text-muted">
                {selected.length} selected
                <button
                  type="button"
                  onClick={() => {
                    setSelected([]);
                    setLead(null);
                  }}
                  className="rounded font-semibold text-brand transition hover:text-brand-hover focus-visible:outline-none focus-visible:underline"
                >
                  Clear
                </button>
              </span>
            ) : null}
          </div>

          {selected.length > 0 ? (
            <ul className="mt-2 flex flex-wrap gap-2">
              {selected.map((memberName) => (
                <li
                  key={memberName}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#d6e9e0] bg-[#eef7f2] py-1 pl-1 pr-2"
                >
                  <Avatar name={memberName} size="xs" />
                  <span className="text-[13.5px] font-semibold text-ink">
                    {memberName.split(' ')[0]}
                    {lead === memberName ? (
                      <span className="font-medium text-muted"> · Lead</span>
                    ) : null}
                  </span>
                  <button
                    type="button"
                    aria-label={`Remove ${memberName}`}
                    onClick={() => toggleMember(memberName)}
                    className="grid size-5 place-items-center rounded-full text-muted transition hover:bg-surface hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30"
                  >
                    <CloseIcon className="size-3" />
                  </button>
                </li>
              ))}
            </ul>
          ) : null}

          <p className="mt-3 rounded-xl bg-[#e9f4ee] px-3.5 py-2.5 text-[13.5px] leading-snug text-[#1f5c4d]">
            Suggested: Femi Adeyemi has the lightest workload this week.
          </p>

          <div className="relative mt-3">
            <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 size-[18px] -translate-y-1/2 text-muted" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by name or team"
              aria-label="Search by name or team"
              className={cn(inputClass, 'pl-10')}
            />
          </div>

          <div className="mt-3 flex rounded-[14px] bg-[#f0f0ed] p-1">
            {(
              [
                { key: 'team', label: 'My team', count: TEAM.members.length },
                { key: 'everyone', label: 'Everyone', count: 128 },
              ] as const
            ).map((option) => {
              const active = tab === option.key;
              return (
                <button
                  key={option.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setTab(option.key)}
                  className={cn(
                    'flex flex-1 items-center justify-center gap-2 rounded-xl py-2.5 text-[15px] font-semibold transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15',
                    active
                      ? 'bg-surface text-ink shadow-[0_1px_2px_rgba(16,24,40,0.08)]'
                      : 'text-muted hover:text-ink',
                  )}
                >
                  {option.label}
                  <span
                    className={cn(
                      'rounded-full bg-[#e4e4e0] px-2 py-0.5 text-[12px] font-semibold',
                      active ? 'text-muted' : 'text-muted/80',
                    )}
                  >
                    {option.count}
                  </span>
                </button>
              );
            })}
          </div>

          {tab === 'team' ? (
            <div className="mt-4 flex items-center justify-between gap-3 text-[13.5px]">
              <span className="text-muted">Sorted by availability</span>
              <button
                type="button"
                onClick={() => setSelected(TEAM.members.map((member) => member.name))}
                className="rounded font-semibold text-brand transition hover:text-brand-hover focus-visible:outline-none focus-visible:underline"
              >
                Select all
              </button>
            </div>
          ) : (
            <p className="mt-3 text-[13.5px] leading-snug text-muted">
              People from other teams - you can see names, roles and teams only. Workload and
              availability are shown for your own team.
            </p>
          )}

          {tab === 'everyone' ? (
            visiblePeople.length === 0 ? (
              <p className="py-8 text-center text-[15px] text-muted">No one matches that search.</p>
            ) : (
              <ul className="mt-2 divide-y divide-hairline">
                {visiblePeople.map((person) => (
                  <li key={person.name} className="flex items-center gap-3 py-2.5">
                    <Avatar name={person.name} size="lg" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[15.5px] font-semibold text-ink">{person.name}</p>
                      <p className="mt-0.5 truncate text-[13px] text-muted">
                        {person.role} · {person.team}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-[#f0f0ed] px-3 py-1 text-[12.5px] font-semibold text-[#5b6663]">
                      {person.team}
                    </span>
                  </li>
                ))}
              </ul>
            )
          ) : (
            <ul className="mt-1 divide-y divide-hairline">
              {visibleMembers.map((member) => {
                const isSelected = selected.includes(member.name);
                const isOnLeave = member.status === 'leave';

                return (
                  <li key={member.name}>
                    <div
                      role="button"
                      tabIndex={0}
                      aria-pressed={isSelected}
                      onClick={() => toggleMember(member.name)}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault();
                          toggleMember(member.name);
                        }
                      }}
                      className="flex w-full cursor-pointer items-center gap-3 py-2.5 text-left transition hover:bg-page/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand/20"
                    >
                      <span className="relative shrink-0">
                        <Avatar name={member.name} size="lg" />
                        <span
                          className={cn(
                            'absolute -bottom-0.5 -right-0.5 size-3 rounded-full ring-2 ring-surface',
                            member.status === 'office'
                              ? 'bg-[#12b76a]'
                              : member.status === 'remote'
                                ? 'bg-[#2e90fa]'
                                : 'bg-[#f79009]',
                          )}
                          aria-hidden
                        />
                      </span>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[15.5px] font-semibold text-ink">
                          {member.name}
                          {member.tasks >= 5 ? (
                            <span className="ml-2 rounded-full bg-[#fde8e8] px-2 py-0.5 align-middle text-[11.5px] font-semibold text-[#b42318]">
                              Busy week
                            </span>
                          ) : null}
                        </p>
                        <p className="mt-0.5 truncate text-[13px] text-muted">
                          {member.role} ·{' '}
                          {isOnLeave ? (
                            <span className="text-[#a15c00]">On leave · back Thu 12 Nov</span>
                          ) : (
                            TEAM_STATUS_LABEL[member.status]
                          )}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-3">
                        {isSelected && lead === member.name ? (
                          <span className="hidden rounded-full bg-[#e7f4ee] px-2 py-0.5 text-[12px] font-semibold text-[#0f7b5f] lg:inline">
                            Lead
                          </span>
                        ) : null}
                        {isSelected && lead !== member.name ? (
                          <button
                            type="button"
                            onClick={(event) => {
                              event.stopPropagation();
                              setLead(member.name);
                            }}
                            className="hidden rounded text-[13px] font-semibold text-brand transition hover:text-brand-hover focus-visible:outline-none focus-visible:underline lg:inline"
                          >
                            Make lead
                          </button>
                        ) : null}
                        <Workload member={member} />
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          <div className="mt-5 grid grid-cols-2 gap-3">
            <div>
              <DateField
                id="due-date"
                label="Due date"
                value={dueDate}
                onChange={setDueDate}
              />
            </div>

            <div>
              <label htmlFor="due-time" className="block text-[14px] font-semibold text-ink">
                Due time
              </label>
              <div className="relative mt-1.5">
                <input
                  id="due-time"
                  type="time"
                  value={dueTime}
                  onChange={(event) => setDueTime(event.target.value)}
                  className={cn(inputClass, 'appearance-none pr-10')}
                />
                <ClockIcon className="pointer-events-none absolute right-3.5 top-1/2 size-[18px] -translate-y-1/2 text-muted" />
              </div>
            </div>
          </div>

          <label htmlFor="priority" className="mt-4 block text-[14px] font-semibold text-ink">
            Priority
          </label>
          <div className="relative mt-1.5">
            <select
              id="priority"
              value={priority}
              onChange={(event) => setPriority(event.target.value)}
              className={cn(inputClass, 'appearance-none pr-10')}
            >
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
            </select>
            <ChevronDownIcon className="pointer-events-none absolute right-3.5 top-1/2 size-[18px] -translate-y-1/2 text-muted" />
          </div>

          <p className="mt-4 text-[14px] font-semibold text-ink">Reports people must send</p>
          <div className="mt-2 flex items-center gap-6">
            {REPORTS.map((report) => (
              <Checkbox
                key={report}
                label={report}
                checked={reports.includes(report)}
                onChange={() =>
                  setReports((current) =>
                    current.includes(report)
                      ? current.filter((value) => value !== report)
                      : [...current, report],
                  )
                }
              />
            ))}
          </div>
        </div>

        <footer className="flex items-center gap-3 border-t border-hairline bg-surface px-5 py-4 lg:justify-end lg:px-8">
          <p className="mr-auto hidden text-[14px] text-muted lg:block">
            {selected.length} {selected.length === 1 ? 'person' : 'people'} selected
          </p>

          <button
            type="button"
            onClick={onClose}
            className="h-12 flex-1 rounded-xl border border-line bg-surface px-6 text-[15px] font-semibold text-ink transition-all duration-200 ease-out hover:bg-page active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15 lg:flex-none lg:px-7"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onCreated(selected.length)}
            className="h-12 flex-1 rounded-xl bg-brand px-6 text-[15px] font-semibold text-white transition-all duration-200 ease-out hover:bg-brand-hover active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/20 lg:flex-none lg:px-7"
          >
            Create task
          </button>
        </footer>
      </div>
    </div>
  );
}
