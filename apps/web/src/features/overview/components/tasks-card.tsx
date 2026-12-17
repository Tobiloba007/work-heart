'use client';

import Link from 'next/link';
import { AvatarStack } from '@/components/ui/avatar';
import { CheckIcon, ChevronRightIcon } from '@/components/ui/icons';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateTask } from '@/features/tasks/api';
import { cn } from '@/lib/utils';
import type { Task } from '@/lib/api-types';
import { Panel, PanelHeader, Pill } from './panel';

const dueFormat = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'short' });

function dueLabel(task: Task) {
  if (!task.dueAt) return 'No due date';
  const due = new Date(task.dueAt);
  const today = new Date();
  const sameDay = due.toDateString() === today.toDateString();
  return sameDay ? 'Due today' : `Due ${dueFormat.format(due)}`;
}

export function TasksCard({ className, tasks = [] }: { className?: string; tasks?: Task[] }) {
  const queryClient = useQueryClient();
  const toggleTask = useMutation({
    mutationFn: ({ id, status }: { id: string; status: 'OPEN' | 'DONE' }) =>
      updateTask(id, { status }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['tasks'] });
      void queryClient.invalidateQueries({ queryKey: ['home'] });
    },
  });

  const open = tasks.filter((task) => task.status !== 'DONE' && task.status !== 'CANCELLED');
  const dueToday = open.filter((task) => dueLabel(task) === 'Due today').length;

  function toggle(task: Task) {
    toggleTask.mutate({ id: task.id, status: task.status === 'DONE' ? 'OPEN' : 'DONE' });
  }

  return (
    <Panel className={cn('px-5 pb-2 pt-5 lg:px-8 lg:pb-3 lg:pt-7', className)}>
      <PanelHeader
        title="My tasks"
        action={
          <Pill key={dueToday} tone={dueToday > 0 ? 'warm' : 'brand'} className="animate-pop">
            {dueToday > 0 ? `${dueToday} due today` : 'All caught up'}
          </Pill>
        }
      />

      {tasks.length === 0 ? (
        <p className="py-8 text-center text-[16px] text-muted">No tasks assigned to you.</p>
      ) : (
        <ul className="divide-y divide-hairline">
          {tasks.map((task) => {
            const done = task.status === 'DONE';
            const names = task.assignees.map((person) =>
              [person.firstName, person.lastName].filter(Boolean).join(' '),
            );
            const shown = names.slice(0, 3);

            return (
              <li key={task.id} className="flex items-center gap-3 py-5">
                <button
                  type="button"
                  onClick={() => toggle(task)}
                  aria-pressed={done}
                  aria-label={done ? `Mark ${task.title} as not done` : `Mark ${task.title} as done`}
                  className={cn(
                    'grid size-6 shrink-0 place-items-center rounded-full border-2 transition-all duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30 focus-visible:ring-offset-2',
                    done
                      ? 'border-brand bg-brand text-white'
                      : 'border-line text-transparent hover:border-brand/40',
                  )}
                >
                  <CheckIcon
                    className={cn(
                      'size-3.5 transition-transform duration-200',
                      done ? 'scale-100' : 'scale-50',
                    )}
                  />
                </button>

                <Link
                  href={`/tasks/${task.id}`}
                  className="group flex min-w-0 flex-1 items-center gap-4 transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30 focus-visible:ring-offset-2"
                >
                  <span className="min-w-0 flex-1">
                    <span
                      className={cn(
                        'block truncate text-[17px] font-semibold leading-snug transition-all duration-300',
                        done ? 'text-muted line-through decoration-muted/50' : 'text-ink',
                      )}
                    >
                      {task.title}
                    </span>
                    <span className="mt-1 block text-[14px] text-muted">
                      {done ? 'Completed' : `${dueLabel(task)} · ${names.length} people`}
                    </span>
                  </span>

                  <AvatarStack names={shown} extra={Math.max(0, names.length - shown.length)} />
                  <ChevronRightIcon className="size-[18px] shrink-0 text-muted transition-transform duration-200 group-hover:translate-x-0.5" />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}
