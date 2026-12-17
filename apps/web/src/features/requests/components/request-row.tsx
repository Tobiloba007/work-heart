'use client';

import type { ComponentType } from 'react';
import { BoxIcon, CalendarIcon, ChevronDownIcon, ClockIcon, RequestsIcon } from '@/components/ui/icons';
import { Pill } from '@/components/ui/pill';
import { cn } from '@/lib/utils';
import {
  REQUEST_KINDS,
  STATUS_PILLS,
  type RequestItem,
  type RequestKind,
} from '../data';
import { toRequestSteps } from '../map';
import { useRequest } from '../hooks/use-requests';
import { RequestTimeline } from './request-timeline';

const ICONS: Record<RequestKind, ComponentType<{ className?: string }>> = {
  leave: CalendarIcon,
  expense: RequestsIcon,
  equipment: BoxIcon,
  attendance: ClockIcon,
};

export function RequestRow({
  request,
  open,
  onToggle,
  onAction,
}: {
  request: RequestItem;
  open: boolean;
  onToggle: () => void;
  onAction?: () => void;
}) {
  const kind = REQUEST_KINDS[request.kind];
  const pill = STATUS_PILLS[request.status];
  const Icon = ICONS[request.kind];

  // The list endpoint omits the approval chain, so the timeline loads on expand.
  const detail = useRequest(open ? request.id : '');
  const steps = detail.data ? toRequestSteps(detail.data) : request.steps;

  return (
    <li className="border-b border-hairline last:border-0">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex w-full items-center gap-3.5 px-4 py-4 text-left transition hover:bg-page/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand/25 lg:px-6 lg:py-5"
      >
        <span
          className={cn('grid size-10 shrink-0 place-items-center rounded-[12px] lg:size-11', kind.chip)}
        >
          <Icon className="size-5" />
        </span>

        <span className="min-w-0 flex-1">
          <span className="block text-[15px] font-bold leading-snug text-ink lg:text-[17px]">
            {request.title}
          </span>
          <span className="mt-0.5 block text-[13px] leading-snug text-muted lg:text-[14px]">
            {request.meta}
          </span>
        </span>

        <Pill tone={pill.tone} className="shrink-0 px-3 py-1 text-[12.5px] lg:px-3.5 lg:text-[13px]">
          {pill.label}
        </Pill>

        <ChevronDownIcon
          className={cn(
            'size-4 shrink-0 text-muted transition-transform duration-300',
            open && 'rotate-180',
          )}
        />
      </button>

      <div
        inert={!open}
        className={cn(
          'grid transition-[grid-template-rows] duration-300 ease-out',
          open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
        )}
      >
        <div className="overflow-hidden">
          <div className="pb-5 pl-[4.4rem] pr-4 lg:pb-6 lg:pl-[5.15rem] lg:pr-6">
            {detail.isLoading ? (
              <div className="space-y-3 motion-safe:animate-pulse" aria-hidden>
                <div className="h-4 w-2/3 rounded bg-[#ececea]" />
                <div className="h-4 w-1/2 rounded bg-[#ececea]" />
              </div>
            ) : steps.length > 0 ? (
              <RequestTimeline steps={steps} />
            ) : (
              <p className="text-[13px] text-muted">No approval steps recorded yet.</p>
            )}

            {request.note ? (
              <p className="mt-3.5 rounded-[12px] bg-[#f4f5f7] px-4 py-3 text-[13px] leading-relaxed text-text-2">
                {request.note}
              </p>
            ) : null}

            {request.action ? (
              <button
                type="button"
                onClick={onAction}
                className={cn(
                  'mt-4 rounded-full px-5 py-2.5 text-[14px] font-semibold transition focus-visible:outline-none focus-visible:ring-4',
                  request.action.tone === 'danger'
                    ? 'border border-danger-line text-danger-ink hover:bg-danger focus-visible:ring-danger/20'
                    : 'border border-brand/30 text-brand hover:bg-brand-tint focus-visible:ring-brand/20',
                )}
              >
                {request.action.label}
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </li>
  );
}
