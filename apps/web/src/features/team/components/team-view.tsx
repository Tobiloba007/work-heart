'use client';

import { useEffect, useState } from 'react';
import { Avatar } from '@/components/ui/avatar';
import { ChevronRightIcon, PlusIcon } from '@/components/ui/icons';
import { PageContainer } from '@/components/ui/page-container';
import { Panel } from '@/features/overview/components/panel';
import { cn } from '@/lib/utils';
import { NewTaskSheet } from './new-task-sheet';
import { TeamCalendar } from './team-calendar';
import {
  REPORT_LABEL,
  STATUS_DOT,
  TEAM,
  TEAM_STATUS_LABEL,
  type ReportStatus,
} from '../data';

const REPORT_STYLE: Record<ReportStatus, string> = {
  on_time: 'bg-[#e7f4ee] text-[#0f7b5f]',
  due_today: 'bg-[#fdf3e4] text-[#a15c00]',
  late: 'bg-[#fde8e8] text-[#b42318]',
  on_leave: 'bg-[#eeeeec] text-[#5b6663]',
};

function StatusPill({ report }: { report: ReportStatus }) {
  return (
    <span
      className={cn(
        'inline-flex h-7 items-center rounded-full px-3 text-[13.5px] font-semibold',
        REPORT_STYLE[report],
      )}
    >
      {REPORT_LABEL[report]}
    </span>
  );
}

const TABLE_COLUMNS =
  'lg:grid-cols-[minmax(0,1.5fr)_210px_100px_150px_120px_24px]';

export function TeamView() {
  const [tab, setTab] = useState<'people' | 'calendar'>('people');
  const [taskOpen, setTaskOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const { members } = TEAM;
  const counts = {
    office: members.filter((member) => member.status === 'office').length,
    remote: members.filter((member) => member.status === 'remote').length,
    leave: members.filter((member) => member.status === 'leave').length,
    overdue: members.filter((member) => member.report === 'late').length,
  };

  const stats: { value: number; short: string; long: string; style: string; desktopOnly?: boolean }[] =
    [
      {
        value: counts.office,
        short: 'Office',
        long: 'In the office',
        style: 'bg-[#e7f4ee] text-[#14584b]',
      },
      {
        value: counts.remote,
        short: 'Remote',
        long: 'Remote',
        style: 'bg-[#e9e9fb] text-[#3b45a3]',
      },
      {
        value: counts.leave,
        short: 'Leave',
        long: 'On leave',
        style: 'bg-[#fdf1e0] text-[#9a5b16]',
      },
      {
        value: counts.overdue,
        short: 'Overdue',
        long: 'Reports overdue',
        style: 'bg-[#fde8e8] text-[#b42318]',
        desktopOnly: true,
      },
    ];

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <PageContainer>
      <header className="flex items-start justify-between gap-4">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h1 className="text-[30px] font-bold leading-tight tracking-[-0.02em] text-ink sm:text-[32px] lg:text-[35px]">
            Team
          </h1>
          <p className="hidden text-[15px] text-muted lg:block">
            {TEAM.name} · {members.length} people
          </p>
        </div>

        <button
          type="button"
          onClick={() => setTaskOpen(true)}
          className="inline-flex h-11 shrink-0 items-center gap-2 rounded-xl bg-brand px-4 text-[15px] font-semibold text-white transition-all duration-200 ease-out hover:bg-brand-hover active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/20 lg:h-12 lg:px-5 lg:text-[16px]"
        >
          <PlusIcon className="size-[18px]" />
          New task
        </button>
      </header>

      {/* Segmented control: People / Calendar */}
      <div
        role="tablist"
        aria-label="Team view"
        className="mt-6 flex rounded-[14px] bg-[#f0f0ed] p-1 lg:mt-7 lg:max-w-[360px]"
      >
        {(['people', 'calendar'] as const).map((value) => {
          const active = tab === value;
          return (
            <button
              key={value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(value)}
              className={cn(
                'flex-1 rounded-xl py-3 text-[16px] font-semibold transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15',
                active
                  ? 'bg-surface text-ink shadow-[0_1px_2px_rgba(16,24,40,0.08)]'
                  : 'text-muted hover:text-ink',
              )}
            >
              {value === 'people' ? 'People' : 'Calendar'}
            </button>
          );
        })}
      </div>

      {tab === 'people' ? (
        <>
          <div className="mt-5 grid grid-cols-3 gap-3 lg:grid-cols-4 lg:gap-4">
            {stats.map((stat) => (
              <div
                key={stat.long}
                className={cn(
                  'rounded-[16px] px-4 py-4 lg:px-5 lg:py-5',
                  stat.style,
                  stat.desktopOnly && 'hidden lg:block',
                )}
              >
                <p className="text-[27px] font-bold leading-none lg:text-[30px]">{stat.value}</p>
                <p className="mt-2 text-[14px] font-medium leading-tight">
                  <span className="lg:hidden">{stat.short}</span>
                  <span className="hidden lg:inline">{stat.long}</span>
                </p>
              </div>
            ))}
          </div>

          <Panel
            className={cn(
              'mx-0 mt-4 overflow-hidden rounded-[20px] border border-edge bg-surface shadow-[0_1px_2px_rgba(16,24,40,0.04),0_2px_6px_rgba(16,24,40,0.05)] lg:mt-5',
            )}
          >
            {/* Desktop table header; hidden on mobile and tablet. */}
            <div className="px-5 lg:px-8">
              <div
                className={cn(
                  'hidden items-center gap-6 border-b border-hairline py-3.5 text-[14px] font-medium text-muted lg:grid',
                  TABLE_COLUMNS,
                )}
              >
                <span>Person</span>
                <span>Today</span>
                <span>Tasks</span>
                <span>Reports</span>
                <span>Leave left</span>
                <span />
              </div>
            </div>

            <ul className="divide-y divide-hairline px-5 lg:px-8">
              {members.map((member) => (
                <li key={member.name} className="py-4 lg:py-[18px]">
                  <div className={cn('flex items-center gap-3.5 lg:grid lg:gap-6', TABLE_COLUMNS)}>
                    <div className="flex min-w-0 flex-1 items-center gap-3.5">
                      <span className="relative shrink-0">
                        <Avatar name={member.name} size="lg" />
                        <span
                          className={cn(
                            'absolute -bottom-0.5 -right-0.5 size-3 rounded-full ring-2 ring-surface',
                            STATUS_DOT[member.status],
                          )}
                          aria-hidden
                        />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[17px] font-semibold text-ink lg:text-[18px]">
                          {member.name}
                        </p>
                        <p className="mt-0.5 text-[14.5px] text-muted lg:hidden">
                          {TEAM_STATUS_LABEL[member.status]}
                        </p>
                        <p className="mt-0.5 hidden text-[14.5px] text-muted lg:block">
                          {member.role}
                        </p>
                      </div>
                    </div>

                    <p className="hidden text-[15.5px] text-ink/80 lg:block">
                      {member.awayNote ?? TEAM_STATUS_LABEL[member.status]}
                    </p>
                    <p className="hidden text-[15.5px] font-semibold text-ink lg:block">
                      {member.tasks}
                    </p>
                    <div className="hidden lg:block">
                      <StatusPill report={member.report} />
                    </div>
                    <p className="hidden text-[15.5px] text-ink/80 lg:block">{member.leaveLeft}</p>
                    <ChevronRightIcon className="hidden size-[18px] text-muted lg:block" />

                    {/* Mobile right-hand side: report state, then workload. */}
                    <div className="ml-auto flex shrink-0 flex-col items-end gap-1.5 lg:hidden">
                      <StatusPill report={member.report} />
                      <span className="text-[13.5px] text-muted">
                        {member.tasks} {member.tasks === 1 ? 'task' : 'tasks'}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </Panel>
        </>
      ) : (
        <TeamCalendar />
      )}

      <NewTaskSheet
        open={taskOpen}
        onClose={() => setTaskOpen(false)}
        onCreated={(count) => {
          setTaskOpen(false);
          setToast(`Task created for ${count} ${count === 1 ? 'person' : 'people'}.`);
        }}
      />

      {toast ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-24 left-1/2 z-50 w-max max-w-[calc(100vw-2.5rem)] -translate-x-1/2 animate-fade-up rounded-xl bg-ink px-4 py-2.5 text-center text-[14px] font-medium text-white shadow-lg lg:bottom-8"
        >
          {toast}
        </div>
      ) : null}
    </PageContainer>
  );
}
