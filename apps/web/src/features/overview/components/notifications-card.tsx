'use client';

import { useState } from 'react';
import { ChevronDownIcon } from '@/components/ui/icons';
import {
  useMarkNotificationRead,
  useNotifications,
} from '@/features/notifications/hooks/use-notifications';
import { cn } from '@/lib/utils';
import { Panel, PanelHeader, Pill } from './panel';

const relative = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

function timeAgo(iso?: string) {
  if (!iso) return '';
  const diffMs = Date.now() - new Date(iso).getTime();
  const minutes = Math.round(diffMs / 60_000);
  if (minutes < 60) return relative.format(-minutes, 'minute');
  const hours = Math.round(minutes / 60);
  if (hours < 24) return relative.format(-hours, 'hour');
  return relative.format(-Math.round(hours / 24), 'day');
}

export function NotificationsCard({ className }: { className?: string }) {
  const query = useNotifications({ limit: 5 });
  const markRead = useMarkNotificationRead();
  const [openId, setOpenId] = useState<string | null>(null);

  const items = query.data?.items ?? [];
  const unread = items.filter((item) => !item.readAt).length;

  function toggle(id: string, isRead: boolean) {
    setOpenId((current) => (current === id ? null : id));
    if (!isRead) markRead.mutate(id);
  }

  return (
    <Panel className={cn('px-5 pb-2 pt-5 lg:px-8 lg:pb-3 lg:pt-7', className)}>
      <PanelHeader
        title="Notifications"
        action={
          <Pill key={unread} tone={unread > 0 ? 'brand' : 'neutral'} className="animate-pop">
            {unread > 0 ? `${unread} new` : 'All read'}
          </Pill>
        }
      />

      {query.isLoading ? (
        <div className="space-y-4 py-5 motion-safe:animate-pulse" aria-hidden>
          <div className="h-5 w-3/4 rounded bg-[#ececea]" />
          <div className="h-5 w-2/3 rounded bg-[#ececea]" />
        </div>
      ) : items.length === 0 ? (
        <p className="py-8 text-center text-[16px] text-muted">You&apos;re all caught up.</p>
      ) : (
        <ul className="divide-y divide-hairline">
          {items.map((item) => {
            const open = openId === item.id;
            const isRead = Boolean(item.readAt);

            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => toggle(item.id, isRead)}
                  aria-expanded={open}
                  aria-controls={`notification-${item.id}`}
                  className="flex w-full items-start gap-3 py-5 text-left"
                >
                  <span
                    className={cn(
                      'mt-2 size-2 shrink-0 rounded-full transition-colors duration-300',
                      isRead ? 'bg-transparent ring-1 ring-line' : 'bg-brand',
                    )}
                    aria-hidden
                  />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-start justify-between gap-4">
                      <span
                        className={cn(
                          'text-[17px] leading-snug transition-colors duration-300',
                          isRead ? 'font-medium text-ink/80' : 'font-semibold text-ink',
                        )}
                      >
                        {item.title}
                      </span>
                      <span className="shrink-0 text-[14px] text-muted">
                        {timeAgo(item.createdAt)}
                      </span>
                    </span>

                    <span
                      id={`notification-${item.id}`}
                      className={cn(
                        'grid transition-[grid-template-rows,opacity] duration-300 ease-out',
                        open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
                      )}
                    >
                      <span className="overflow-hidden">
                        <span className="block pt-2 text-[16px] leading-relaxed text-muted">
                          {item.body}
                        </span>
                      </span>
                    </span>
                  </span>

                  <ChevronDownIcon
                    className={cn(
                      'mt-0.5 size-[18px] shrink-0 text-muted transition-transform duration-300',
                      open && 'rotate-180',
                    )}
                  />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}
