'use client';

import { useEffect, useState } from 'react';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { BellIcon, CheckIcon, PlusIcon, SearchIcon } from '@/components/ui/icons';
import { PageContainer } from '@/components/ui/page-container';
import { cn } from '@/lib/utils';
import type { RequestGroup, RequestItem, RequestKind } from '../data';
import { useCancelRequest, useRequests, useResubmitRequest } from '../hooks/use-requests';
import { toRequestItem } from '../map';
import { LeaveBalance } from './leave-balance';
import { NewClockInFixes } from './new-clock-in-fixes';
import { NewEquipmentRequests } from './new-equipment-requests';
import { NewExpenseClaims } from './new-expense-claims';
import { NewLeaveRequest } from './new-leave-request';
import { NewRequestOptions } from './new-request-options';
import { RequestRow } from './request-row';

const TABS: { key: RequestGroup | 'all'; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'leave', label: 'Leave' },
  { key: 'expense', label: 'Expense' },
  { key: 'other', label: 'Other' },
];

export function RequestsView() {
  const [tab, setTab] = useState<RequestGroup | 'all'>('all');
  const [openId, setOpenId] = useState<string | null>(null);
  const [newOpen, setNewOpen] = useState(false);
  const [leaveOpen, setLeaveOpen] = useState(false);
  const [expenseOpen, setExpenseOpen] = useState(false);
  const [equipmentOpen, setEquipmentOpen] = useState(false);
  const [clockInOpen, setClockInOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<RequestItem | null>(null);

  const query = useRequests({ limit: 50 });
  const cancel = useCancelRequest();
  const resubmit = useResubmitRequest();

  const requests = (query.data?.items ?? []).map(toRequestItem);
  const visible = tab === 'all' ? requests : requests.filter((request) => request.group === tab);

  function countFor(group: RequestGroup | 'all'): number {
    return group === 'all'
      ? requests.length
      : requests.filter((request) => request.group === group).length;
  }

  useEffect(() => {
    if (notice === null) return;
    const timer = setTimeout(() => setNotice(null), 4200);
    return () => clearTimeout(timer);
  }, [notice]);

  function startRequest(kind: RequestKind) {
    setNewOpen(false);
    if (kind === 'leave') setLeaveOpen(true);
    if (kind === 'expense') setExpenseOpen(true);
    if (kind === 'equipment') setEquipmentOpen(true);
    if (kind === 'attendance') setClockInOpen(true);
  }

  function confirmAction() {
    if (pendingAction === null) return;

    const { id, title } = pendingAction;
    const isResubmit = pendingAction.action?.tone === 'brand';
    const onError = () => setNotice('Could not update that request. Try again.');

    if (isResubmit) {
      resubmit.mutate(
        { id },
        { onSuccess: () => setNotice(`${title} sent again · back with your Line Manager`), onError },
      );
    } else {
      cancel.mutate(
        id,
        {
          onSuccess: () => {
            setOpenId((current) => (current === id ? null : current));
            setNotice(`${title} cancelled`);
          },
          onError,
        },
      );
    }

    setPendingAction(null);
  }

  return (
    <>
      <PageContainer>
        <header className="flex items-center justify-between gap-3 lg:gap-5">
          <h1 className="truncate text-[26px] font-bold leading-tight tracking-[-0.02em] text-ink sm:text-[31px] lg:text-[35px]">
            Requests
          </h1>

          <div className="hidden shrink-0 items-center gap-3 lg:flex">
            <div className="relative">
              <SearchIcon className="pointer-events-none absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-muted" />
              <input
                type="search"
                placeholder="Search"
                aria-label="Search"
                className="h-12 w-[320px] rounded-full border border-line bg-surface pl-11 pr-4 text-[15px] text-ink outline-none transition placeholder:text-muted focus:border-brand focus:ring-4 focus:ring-brand/10"
              />
            </div>
            <button
              type="button"
              aria-label="Notifications"
              className="relative grid size-12 shrink-0 place-items-center rounded-full border border-edge bg-surface text-ink transition hover:bg-page focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15"
            >
              <BellIcon className="size-[19px]" />
            </button>
          </div>
        </header>

        <div className="mt-4 lg:hidden">
          <button
            type="button"
            onClick={() => setNewOpen((current) => !current)}
            aria-expanded={newOpen}
            className="flex h-14 w-full items-center justify-center gap-2 rounded-[16px] bg-brand text-[16px] font-semibold text-white transition hover:bg-brand-hover active:scale-[0.99] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/25"
          >
            <PlusIcon
              className={cn('size-5 transition-transform duration-300', newOpen && 'rotate-45')}
            />
            New request
          </button>

          <div
            inert={!newOpen}
            className={cn(
              'grid transition-[grid-template-rows] duration-300 ease-out',
              newOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
            )}
          >
            <div className="overflow-hidden">
              <NewRequestOptions className="pt-4" onSelect={startRequest} />
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-5 lg:mt-6 lg:grid lg:grid-cols-[minmax(0,1fr)_404px] lg:items-start lg:gap-7">
          <section className="animate-fade-up wh-delay-1 lg:rounded-[18px] lg:border lg:border-edge lg:bg-surface">
            <h2 className="pb-3 text-[17px] font-bold tracking-[-0.01em] text-ink lg:hidden">
              My requests
            </h2>

            <div className="flex gap-5 overflow-x-auto border-b border-hairline lg:gap-9 lg:overflow-visible lg:px-6 lg:pt-5">
              {TABS.map(({ key, label }) => {
                const active = tab === key;

                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setTab(key)}
                    className={cn(
                      'relative -mb-px shrink-0 whitespace-nowrap pb-3 pt-1 text-[14px] transition-colors lg:text-[15px]',
                      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30',
                      active ? 'font-semibold text-ink' : 'text-muted hover:text-ink',
                    )}
                  >
                    {label} <span className={active ? 'text-ink/60' : 'text-muted/80'}>{countFor(key)}</span>
                    <span
                      aria-hidden
                      className={cn(
                        'absolute inset-x-0 bottom-0 h-[2.5px] rounded-full bg-brand transition-all duration-300',
                        active ? 'scale-x-100 opacity-100' : 'scale-x-50 opacity-0',
                      )}
                    />
                  </button>
                );
              })}
            </div>

            {query.isLoading ? (
              <div className="space-y-4 px-4 py-5 motion-safe:animate-pulse lg:px-6" aria-hidden>
                <div className="h-12 rounded-xl bg-[#ececea]" />
                <div className="h-12 rounded-xl bg-[#ececea]" />
                <div className="h-12 rounded-xl bg-[#ececea]" />
              </div>
            ) : visible.length === 0 ? (
              <p className="px-4 py-10 text-center text-[15px] text-muted lg:px-6">
                No requests here yet. Start one with the button above.
              </p>
            ) : (
              <ul>
                {visible.map((request) => (
                  <RequestRow
                    key={request.id}
                    request={request}
                    open={openId === request.id}
                    onToggle={() =>
                      setOpenId((current) => (current === request.id ? null : request.id))
                    }
                    onAction={request.action ? () => setPendingAction(request) : undefined}
                  />
                ))}
              </ul>
            )}
          </section>

          <div className="hidden animate-fade-up wh-delay-2 lg:block lg:space-y-5">
            <NewRequestOptions
              className="rounded-[18px] border border-edge bg-surface p-5"
              onSelect={startRequest}
            />
            <LeaveBalance />
          </div>
        </div>
      </PageContainer>

      {notice !== null ? (
        <div
          role="status"
          className="fixed inset-x-4 bottom-24 z-40 mx-auto flex max-w-sm animate-fade-up items-center gap-3 rounded-[14px] bg-ink px-4 py-3.5 text-[14px] font-medium leading-snug text-white shadow-[0_12px_32px_rgba(16,24,40,0.28)] lg:inset-x-auto lg:bottom-8 lg:right-8 lg:mx-0"
        >
          <span className="grid size-6 shrink-0 place-items-center rounded-full bg-brand">
            <CheckIcon className="size-3.5" />
          </span>
          <span>{notice}</span>
        </div>
      ) : null}

      <NewLeaveRequest
        open={leaveOpen}
        onClose={() => setLeaveOpen(false)}
        onSubmit={({ days }) =>
          setNotice(
            `Leave request sent · ${days} working ${days === 1 ? 'day' : 'days'} with your Line Manager`,
          )
        }
      />

      <NewExpenseClaims
        open={expenseOpen}
        onClose={() => setExpenseOpen(false)}
        onSubmit={({ total, count }) =>
          setNotice(
            `Expense claims sent · ₦${total.toLocaleString('en-US')} across ${count} ${
              count === 1 ? 'claim' : 'claims'
            }`,
          )
        }
      />

      <NewEquipmentRequests
        open={equipmentOpen}
        onClose={() => setEquipmentOpen(false)}
        onSubmit={({ total, count }) =>
          setNotice(
            `Equipment requests sent · ${count} ${
              count === 1 ? 'item' : 'items'
            }, ₦${total.toLocaleString('en-US')} estimated`,
          )
        }
      />

      <NewClockInFixes
        open={clockInOpen}
        onClose={() => setClockInOpen(false)}
        onSubmit={({ count }) =>
          setNotice(
            `Clock-in corrections sent · ${count} ${
              count === 1 ? 'day' : 'days'
            } with your Line Manager`,
          )
        }
      />

      <ConfirmDialog
        open={pendingAction !== null}
        tone={pendingAction?.action?.tone === 'brand' ? 'brand' : 'danger'}
        title={
          pendingAction?.action?.tone === 'brand' ? 'Send this request again?' : 'Cancel this request?'
        }
        description={
          pendingAction === null
            ? ''
            : pendingAction.action?.tone === 'brand'
              ? `${pendingAction.title} · ${pendingAction.meta}. It goes back to your Line Manager for approval.`
              : `${pendingAction.title} · ${pendingAction.meta}. Cancelling can't be undone — you'd have to start a new request.`
        }
        confirmLabel={pendingAction?.action?.label ?? 'Cancel request'}
        cancelLabel={pendingAction?.action?.tone === 'brand' ? 'Not now' : 'Keep it'}
        onConfirm={confirmAction}
        onClose={() => setPendingAction(null)}
      />
    </>
  );
}
