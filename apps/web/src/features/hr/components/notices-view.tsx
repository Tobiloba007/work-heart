'use client';

import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';
import { BellIcon, ChevronDownIcon, SearchIcon } from '@/components/ui/icons';
import { PageContainer } from '@/components/ui/page-container';
import { Panel } from '@/features/overview/components/panel';
import {
  useEndNotice,
  useManagedNotices,
  usePostNotice,
  useRemindNotice,
} from '@/features/notices/hooks/use-notices';
import { DateField } from '@/features/requests/components/date-field';
import type { Notice } from '@/lib/api-types';
import { cn } from '@/lib/utils';

const CARD =
  'rounded-[20px] border border-edge bg-surface shadow-[0_1px_2px_rgba(16,24,40,0.04),0_2px_6px_rgba(16,24,40,0.05)]';

const INPUT =
  'w-full rounded-xl border border-edge bg-surface text-[15px] text-ink outline-none transition placeholder:text-muted focus:border-brand focus:ring-4 focus:ring-brand/10 motion-reduce:transition-none';

const PRIMARY_BUTTON =
  'inline-flex h-11 items-center justify-center rounded-xl bg-brand px-5 text-[14.5px] font-semibold text-white transition-all duration-200 ease-out hover:bg-brand-hover active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/20 disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none motion-reduce:active:scale-100';

const SECONDARY_BUTTON =
  'inline-flex h-11 items-center justify-center rounded-xl border border-edge bg-surface px-4 text-[14.5px] font-semibold text-ink transition-all duration-200 ease-out hover:bg-page active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15 disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none motion-reduce:active:scale-100';

const MONTHS_SHORT = [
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

function formatWindow(iso?: string | null) {
  if (!iso) return undefined;
  const [year, month, day] = iso.slice(0, 10).split('-').map(Number);
  if (!year || !month || !day) return undefined;
  return `until ${day} ${MONTHS_SHORT[month - 1]}`;
}

function audienceFor(notice: Notice) {
  return notice.audienceDepartmentId ? 'Department · in the app' : 'Everyone · in the app';
}

export function NoticesView() {
  const managed = useManagedNotices();
  const postNotice = usePostNotice();
  const endNotice = useEndNotice();
  const remindNotice = useRemindNotice();

  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [audience, setAudience] = useState('Everyone');
  const [showUntil, setShowUntil] = useState(() => new Date().toISOString().slice(0, 10));
  const [confirmRead, setConfirmRead] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

  const notices = managed.data ?? [];

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  function post(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanTitle = title.trim();
    const cleanBody = body.trim();
    if (!cleanTitle || !cleanBody) return;

    postNotice.mutate(
      {
        title: cleanTitle,
        body: cleanBody,
        requiresAck: confirmRead,
        showUntil: showUntil || undefined,
        status: 'LIVE',
      },
      {
        onSuccess: () => {
          setTitle('');
          setBody('');
          setToast(confirmRead ? 'Notice posted. Read confirmations are on.' : 'Notice posted.');
        },
        onError: () => setToast('Could not post that notice. Try again.'),
      },
    );
  }

  function remind(notice: Notice) {
    const unread = Math.max(0, (notice.audienceCount ?? 0) - (notice.readCount ?? 0));
    remindNotice.mutate(notice.id, {
      onSuccess: () => setToast(`Reminder sent to ${unread} people.`),
      onError: () => setToast('Could not send that reminder. Try again.'),
    });
  }

  function end(notice: Notice) {
    endNotice.mutate(notice.id, {
      onSuccess: () => setToast('Notice ended.'),
      onError: () => setToast('Could not end that notice. Try again.'),
    });
  }

  return (
    <PageContainer>
      <header className="flex items-center gap-3 lg:mt-0">
        <h1 className="text-[26px] font-bold leading-tight tracking-[-0.02em] text-ink sm:text-[31px] lg:text-[35px]">
          Notices
        </h1>

        <div className="ml-auto hidden shrink-0 items-center gap-3 lg:flex">
          <div className="relative">
            <SearchIcon className="pointer-events-none absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-muted" />
            <input
              type="search"
              aria-label="Search"
              placeholder="Search"
              className="h-11 w-[220px] rounded-full border border-line bg-surface pl-11 pr-4 text-[14px] text-ink outline-none transition placeholder:text-muted focus:border-brand focus:ring-4 focus:ring-brand/10 motion-reduce:transition-none"
            />
          </div>
          <Link
            href="/notices"
            aria-label="Notifications"
            className="relative grid size-11 place-items-center rounded-full border border-edge bg-surface text-ink transition hover:bg-page focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15 motion-reduce:transition-none"
          >
            <BellIcon className="size-[18px]" />
          </Link>
        </div>
      </header>

      <div className="mt-5 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start lg:gap-6">
        <Panel
          className={cn(
            CARD,
            'animate-fade-up px-4 py-4 max-lg:border-0 max-lg:px-0 max-lg:shadow-none lg:px-5 lg:py-5',
          )}
        >
          <form onSubmit={post}>
            <h2 className="text-[16px] font-bold text-ink lg:text-[17px]">Post a notice</h2>

            <div className="mt-4">
              <label htmlFor="notice-title" className="text-[14px] font-semibold text-ink">
                Title
              </label>
              <input
                id="notice-title"
                required
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="e.g. Office closed on Friday"
                className={cn(INPUT, 'mt-2 h-12 px-4')}
              />
            </div>

            <div className="mt-4">
              <label htmlFor="notice-message" className="text-[14px] font-semibold text-ink">
                Message
              </label>
              <textarea
                id="notice-message"
                required
                rows={4}
                value={body}
                onChange={(event) => setBody(event.target.value)}
                placeholder="What do people need to know?"
                className={cn(INPUT, 'mt-2 min-h-[96px] resize-none px-4 py-3')}
              />
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="min-w-0">
                <label htmlFor="notice-audience" className="text-[14px] font-semibold text-ink">
                  Send to
                </label>
                <div className="relative mt-2">
                  <select
                    id="notice-audience"
                    value={audience}
                    onChange={(event) => setAudience(event.target.value)}
                    className={cn(INPUT, 'h-[52px] appearance-none pl-4 pr-9 font-medium')}
                  >
                    <option>Everyone</option>
                    <option>Finance</option>
                    <option>Design</option>
                    <option>Engineering</option>
                    <option>Sales</option>
                  </select>
                  <ChevronDownIcon className="pointer-events-none absolute right-3 top-1/2 size-[18px] -translate-y-1/2 text-muted" />
                </div>
              </div>

              <DateField
                id="notice-show-until"
                label="Show until"
                value={showUntil}
                onChange={setShowUntil}
                align="end"
              />
            </div>

            <label className="mt-4 flex cursor-pointer items-start gap-2.5 text-[13.5px] font-medium text-ink">
              <input
                type="checkbox"
                checked={confirmRead}
                onChange={(event) => setConfirmRead(event.target.checked)}
                className="mt-0.5 size-[18px] shrink-0 rounded-[5px] border-edge accent-brand"
              />
              <span>Ask people to confirm they have read it</span>
            </label>

            <p className="mt-3 text-[12.5px] leading-relaxed text-muted">
              Notices are shown to signed-in people only.
            </p>

            <div className="mt-4 flex gap-2.5">
              <button
                type="button"
                onClick={() => setToast('Draft saved.')}
                className={cn(SECONDARY_BUTTON, 'hidden flex-1 lg:inline-flex')}
              >
                Save draft
              </button>
              <button
                type="submit"
                disabled={postNotice.isPending}
                className={cn(PRIMARY_BUTTON, 'w-full lg:flex-1')}
              >
                {postNotice.isPending ? 'Posting…' : 'Post notice'}
              </button>
            </div>
          </form>
        </Panel>

        <Panel className={cn(CARD, 'mt-5 animate-fade-up px-4 py-4 lg:mt-0 lg:px-5 lg:py-5')}>
          <h2 className="text-[16px] font-bold text-ink lg:text-[17px]">Posted notices</h2>

          {managed.isLoading ? (
            <div className="mt-3 space-y-4 motion-safe:animate-pulse" aria-hidden>
              <div className="h-5 w-2/3 rounded bg-[#ececea]" />
              <div className="h-4 w-1/2 rounded bg-[#ececea]" />
            </div>
          ) : notices.length === 0 ? (
            <p className="mt-3 py-6 text-center text-[14px] text-muted">
              No notices posted yet.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-hairline">
              {notices.map((notice) => {
                const total = notice.audienceCount ?? 0;
                const read = notice.readCount ?? 0;
                const unread = Math.max(0, total - read);
                const live = notice.status === 'LIVE';

                return (
                  <li
                    key={notice.id}
                    className={cn('py-4 first:pt-0 last:pb-0', !live && 'hidden lg:block')}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="text-[14.5px] font-semibold leading-snug text-ink lg:text-[15px]">
                          {notice.title}
                        </h3>
                        <p className="mt-1 text-[12.5px] leading-snug text-muted">
                          {audienceFor(notice)}
                          {formatWindow(notice.showUntil)
                            ? ` · ${formatWindow(notice.showUntil)}`
                            : null}
                        </p>
                      </div>
                      <span
                        className={cn(
                          'inline-flex h-6 shrink-0 items-center rounded-full px-2.5 text-[11.5px] font-semibold',
                          live ? 'bg-[#e7f4ee] text-[#0f7b5f]' : 'bg-[#f0f0ed] text-muted',
                        )}
                      >
                        {live ? 'Live' : 'Ended'}
                      </span>
                    </div>

                    <div className="mt-3 flex items-center gap-2.5">
                      <div className="h-[7px] min-w-0 flex-1 overflow-hidden rounded-full bg-[#ececea]">
                        <div
                          className={cn(
                            'h-full rounded-full transition-[width] duration-300 ease-out motion-reduce:transition-none',
                            live ? 'bg-[#d4861f]' : 'bg-brand',
                          )}
                          style={{ width: `${total > 0 ? (read / total) * 100 : 0}%` }}
                        />
                      </div>
                      <span className="w-[76px] shrink-0 text-right text-[12px] font-semibold text-ink">
                        <span className="lg:hidden">
                          {read} of {total}
                        </span>
                        <span className="hidden lg:inline">
                          {read} of {total} read
                        </span>
                      </span>
                    </div>

                    {live && unread > 0 ? (
                      <div className="mt-3 flex gap-2">
                        <button
                          type="button"
                          onClick={() => remind(notice)}
                          disabled={remindNotice.isPending}
                          className={cn(
                            SECONDARY_BUTTON,
                            'h-10 w-full text-[13px] text-brand lg:h-9 lg:w-auto lg:px-3.5',
                          )}
                        >
                          Remind {unread} people
                        </button>
                        <button
                          type="button"
                          onClick={() => end(notice)}
                          disabled={endNotice.isPending}
                          className={cn(
                            SECONDARY_BUTTON,
                            'h-10 w-full text-[13px] text-ink lg:h-9 lg:w-auto lg:px-3.5',
                          )}
                        >
                          End notice
                        </button>
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>
      </div>

      {toast ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-24 left-1/2 z-50 w-max max-w-[calc(100vw-2.5rem)] -translate-x-1/2 animate-fade-up rounded-xl bg-ink px-4 py-2.5 text-center text-[14px] font-medium text-white shadow-lg motion-reduce:animate-none lg:bottom-8"
        >
          {toast}
        </div>
      ) : null}
    </PageContainer>
  );
}
