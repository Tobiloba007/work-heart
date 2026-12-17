'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Avatar } from '@/components/ui/avatar';
import { CheckIcon, ChevronLeftIcon } from '@/components/ui/icons';
import { PageContainer } from '@/components/ui/page-container';
import { Panel } from '@/features/overview/components/panel';
import { cn } from '@/lib/utils';
import { PENDING_REQUESTS, REVIEW_DETAILS } from '../manager-data';

const CARD =
  'mx-0 rounded-[20px] border border-edge bg-surface shadow-[0_1px_2px_rgba(16,24,40,0.04),0_2px_6px_rgba(16,24,40,0.05)]';

const BACK =
  'grid size-11 shrink-0 place-items-center rounded-xl border border-edge bg-surface text-ink transition hover:bg-page active:scale-[0.96] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15';

const STEPS = [
  { label: 'You · Line Manager', when: 'Waiting for your decision', state: 'current' as const },
  { label: 'HR Manager', when: 'Next', state: 'next' as const },
];

function ApprovalTimeline() {
  return (
    <ol className="relative mt-1 space-y-4">
      <span aria-hidden className="absolute bottom-2.5 left-[6.5px] top-2.5 w-px bg-[#e4e6e4]" />
      {STEPS.map((step) => (
        <li key={step.label} className="relative pl-7">
          <span
            aria-hidden
            className={cn(
              'absolute left-0 top-0.5 size-[15px] rounded-full',
              step.state === 'current'
                ? 'border-[3px] border-[#f0a12b] bg-surface'
                : 'border-2 border-[#d5d8d6] bg-surface',
            )}
          />
          <p className="text-[15.5px] font-semibold leading-snug text-ink">{step.label}</p>
          <p className="mt-0.5 text-[14px] leading-snug text-muted">{step.when}</p>
        </li>
      ))}
    </ol>
  );
}

export function ReviewRequestView({ id }: { id: string }) {
  const router = useRouter();
  const [comment, setComment] = useState('');
  const [error, setError] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const request = PENDING_REQUESTS.find((item) => item.id === id);
  const detail = REVIEW_DETAILS[id];

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  if (!request || !detail) {
    return (
      <PageContainer>
        <div className="flex items-center gap-3">
          <Link href="/requests" aria-label="Back to requests" className={BACK}>
            <ChevronLeftIcon className="size-[18px]" />
          </Link>
          <h1 className="text-[24px] font-bold text-ink">Review request</h1>
        </div>
        <Panel className={cn(CARD, 'mt-5 px-5 py-10 text-center')}>
          <p className="text-[16px] font-semibold text-ink">This request has already been handled</p>
          <p className="mt-1 text-[14.5px] text-muted">
            Nothing left to decide — it is no longer waiting for you.
          </p>
          <Link
            href="/requests"
            className="mt-4 inline-flex h-11 items-center rounded-xl bg-brand px-5 text-[15px] font-semibold text-white transition-colors hover:bg-brand-hover"
          >
            Back to requests
          </Link>
        </Panel>
      </PageContainer>
    );
  }

  const firstName = (request?.name ?? '').split(' ')[0];

  function decide(decision: 'approved' | 'rejected') {
    if (saving) return;
    if (decision === 'rejected' && comment.trim() === '') {
      setError(true);
      return;
    }
    setError(false);
    setSaving(true);
    const what = (request?.title ?? '').toLowerCase();
    setToast(
      decision === 'approved'
        ? `${firstName}'s ${what} approved. It goes to HR next.`
        : `${firstName}'s ${what} rejected.`,
    );
    setTimeout(() => router.push('/requests'), 1100);
  }

  const commentField = (
    <div>
      <label htmlFor="comment" className="block text-[15px] font-semibold text-ink">
        Comment <span className="font-normal text-muted">(required to reject)</span>
      </label>
      <textarea
        id="comment"
        value={comment}
        onChange={(event) => {
          setComment(event.target.value);
          if (error && event.target.value.trim() !== '') setError(false);
        }}
        rows={4}
        placeholder={detail.commentHint}
        aria-invalid={error}
        aria-describedby={error ? 'comment-error' : undefined}
        className={cn(
          'mt-2 w-full resize-none rounded-xl border bg-surface px-3.5 py-3 text-[15px] leading-relaxed text-ink placeholder:text-muted focus:outline-none focus:ring-4',
          error
            ? 'border-[#e5b4b0] focus:ring-[#b42318]/15'
            : 'border-edge focus:ring-brand/15',
        )}
      />
      {error ? (
        <p id="comment-error" role="alert" className="mt-1.5 text-[13.5px] font-medium text-[#b42318]">
          Add a note so {firstName} knows why.
        </p>
      ) : null}
    </div>
  );

  const decisionButtons = (
    <div className="grid grid-cols-2 gap-3">
      <button
        type="button"
        onClick={() => decide('rejected')}
        disabled={saving}
        className="inline-flex h-12 items-center justify-center rounded-xl border border-[#f3c1bd] bg-surface text-[16px] font-semibold text-[#b42318] transition-all duration-200 ease-out hover:bg-[#fdf3f2] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#b42318]/15 disabled:opacity-60"
      >
        Reject
      </button>
      <button
        type="button"
        onClick={() => decide('approved')}
        disabled={saving}
        className="inline-flex h-12 items-center justify-center rounded-xl bg-brand text-[16px] font-semibold text-white transition-all duration-200 ease-out hover:bg-brand-hover active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/20 disabled:opacity-60"
      >
        Approve
      </button>
    </div>
  );

  return (
    <PageContainer>
      <div className="flex items-center gap-3">
        <Link href="/requests" aria-label="Back to requests" className={BACK}>
          <ChevronLeftIcon className="size-[18px]" />
        </Link>
        <h1 className="text-[24px] font-bold tracking-[-0.01em] text-ink lg:hidden">Review request</h1>
        <nav aria-label="Breadcrumb" className="hidden items-center gap-2 text-[15px] lg:flex">
          <Link href="/requests" className="text-muted transition-colors hover:text-ink">
            Requests
          </Link>
          <span aria-hidden className="text-muted">
            /
          </span>
          <span className="font-semibold text-ink">Review request</span>
        </nav>
      </div>

      <div className="mt-5 pb-28 lg:mt-7 lg:grid lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start lg:gap-6 lg:pb-0">
        <div className="space-y-4 lg:space-y-6">
          <Panel className={cn(CARD, 'px-4 py-4 lg:px-6 lg:py-6')}>
            <div className="flex items-start gap-3.5">
              <Avatar name={request.name} size="lg" />
              <div className="min-w-0 flex-1">
                <p className="text-[18px] font-semibold text-ink">{request.name}</p>
                <p className="mt-0.5 text-[14.5px] leading-snug text-muted">
                  {detail.role} · <span className="hidden lg:inline">Design team · </span>
                  {request.submitted.toLowerCase()}
                </p>
              </div>
              <span className="inline-flex h-7 shrink-0 items-center rounded-full bg-[#e7f4ee] px-3 text-[13.5px] font-semibold text-[#0f7b5f]">
                {request.title}
              </span>
            </div>

            <dl className="mt-4 divide-y divide-hairline border-t border-hairline">
              {detail.rows.map((row) => (
                <div key={row.label} className="flex items-baseline justify-between gap-4 py-3">
                  <dt className="text-[15px] text-muted">{row.label}</dt>
                  <dd className="min-w-0 max-w-[62%] break-words text-right text-[15.5px] font-semibold text-ink">
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>
          </Panel>

          {detail.team ? (
            <Panel className={cn(CARD, 'px-4 py-4 lg:px-6 lg:py-6')}>
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-[18px] font-bold text-ink">Team impact</h2>
                <span className="inline-flex h-7 shrink-0 items-center rounded-full bg-[#fdf1e0] px-3 text-[13.5px] font-semibold text-[#a15c00]">
                  {detail.team.pill}
                </span>
              </div>
              <p className="mt-2 text-[15px] text-muted">{detail.team.note}</p>

              <ul className="mt-1 divide-y divide-hairline border-t border-hairline">
                {detail.team.people.map((person) => (
                  <li key={person.name} className="flex items-center gap-3.5 py-3.5">
                    <Avatar name={person.name} size="md" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[16px] font-semibold text-ink">{person.name}</p>
                      <p className="mt-0.5 text-[14px] text-muted">{person.detail}</p>
                    </div>
                    <span className="hidden h-7 shrink-0 items-center rounded-full bg-[#e7f4ee] px-3 text-[13.5px] font-semibold text-[#0f7b5f] lg:inline-flex">
                      Approved
                    </span>
                  </li>
                ))}
              </ul>

              <p className="mt-3 text-[14.5px] leading-relaxed text-muted">{detail.team.availability}</p>
            </Panel>
          ) : null}

          <section className="lg:hidden">
            <h2 className="text-[18px] font-bold text-ink">Approval progress</h2>
            <div className="mt-3">
              <ApprovalTimeline />
            </div>
            <div className="mt-6">{commentField}</div>
          </section>
        </div>

        <aside className="hidden lg:block">
          <Panel className={cn(CARD, 'px-6 py-6')}>
            <h2 className="text-[18px] font-bold text-ink">Your decision</h2>
            <div className="mt-4">
              <ApprovalTimeline />
            </div>
            <div className="mt-6">{commentField}</div>
            <div className="mt-4">{decisionButtons}</div>
          </Panel>
        </aside>
      </div>

      {/* Mobile decision bar */}
      <div className="fixed inset-x-0 bottom-16 z-40 border-t border-hairline bg-surface px-5 py-3 lg:hidden">
        {decisionButtons}
      </div>

      {toast ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-40 left-1/2 z-50 flex w-max max-w-[calc(100vw-2.5rem)] -translate-x-1/2 animate-fade-up items-center gap-2 rounded-xl bg-ink px-4 py-2.5 text-center text-[14px] font-medium text-white shadow-lg lg:bottom-8"
        >
          <CheckIcon className="size-4 shrink-0" />
          {toast}
        </div>
      ) : null}
    </PageContainer>
  );
}
