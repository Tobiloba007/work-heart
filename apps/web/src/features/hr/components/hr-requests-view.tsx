'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Avatar } from '@/components/ui/avatar';
import { PageContainer } from '@/components/ui/page-container';
import { Panel } from '@/features/overview/components/panel';
import { HR_APPROVALS, type ApprovalKind, type HrApproval } from '@/features/hr/data';
import { cn } from '@/lib/utils';

const KIND_LABEL: Record<ApprovalKind, string> = {
 leave: 'Leave',
 expense: 'Expense',
 equipment: 'Equipment',
 clock: 'Clock',
};

const BUTTON =
 'inline-flex h-11 w-full items-center justify-center rounded-[11px] px-4 text-[14.5px] font-medium transition-all duration-200 ease-out active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 lg:h-10 lg:w-auto';

export function HrRequestsView() {
 const [items, setItems] = useState(HR_APPROVALS);
 const [saving, setSaving] = useState(false);
 const [toast, setToast] = useState<string | null>(null);

 useEffect(() => {
  if (!toast) return;
  const timer = setTimeout(() => setToast(null), 3500);
  return () => clearTimeout(timer);
 }, [toast]);

 function decide(approval: HrApproval, decision: 'approved' | 'rejected') {
  if (saving) return;
  setSaving(true);
  setItems((current) => current.filter((item) => item.id !== approval.id));
  setToast(`${approval.name.split(' ')[0]}'s ${approval.title.toLowerCase()} ${decision}.`);
  setTimeout(() => setSaving(false), 400);
 }

 return (
  <PageContainer>
   <header className="flex items-start justify-between gap-4">
    <div className="min-w-0">
     <h1 className="text-[30px] font-bold leading-tight tracking-[-0.02em] text-ink sm:text-[33px] lg:text-[35px]">
      Requests
     </h1>
     <p className="mt-1 hidden text-[15px] text-muted lg:block">
      Review requests that need HR approval.
     </p>
    </div>
    <Link
     href="/overview"
     className="inline-flex h-11 shrink-0 items-center rounded-full border border-edge bg-surface px-5 text-[14.5px] font-medium text-brand transition hover:bg-brand-tint-soft focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15 lg:h-12"
    >
     Home
    </Link>
   </header>

   <Panel className="mt-5 animate-fade-up overflow-hidden px-4 py-4 lg:px-6 lg:py-5">
    <div className="flex items-center justify-between gap-3">
     <h2 className="text-[17px] font-semibold text-ink lg:text-[19px]">Waiting for you</h2>
     <span className="inline-flex h-7 shrink-0 items-center rounded-full bg-[#fdf1e0] px-3 text-[12.5px] font-medium text-[#a15c00]">
      {items.length} waiting
     </span>
    </div>

    {items.length === 0 ? (
     <p className="py-10 text-center text-[15px] text-muted">You&apos;re all caught up.</p>
    ) : (
     <ul className="mt-2 divide-y divide-hairline">
      {items.map((approval) => (
       <li key={approval.id} className="py-4">
        <div className="flex items-start gap-3">
         <Avatar name={approval.name} size="lg" className={approval.avatarTint} />
         <div className="min-w-0 flex-1">
          <p className="text-[15px] leading-snug text-ink lg:text-[16px]">
           <span className="font-semibold">{approval.name}</span>
           <span className="text-muted"> · {approval.title}</span>
          </p>
          <p className="mt-1 text-[13.5px] leading-snug text-ink lg:text-[14px]">
           {approval.detail}
          </p>
          <p className="mt-0.5 text-[12.5px] leading-snug text-muted">{approval.meta}</p>
         </div>
         <span className="hidden shrink-0 rounded-full bg-page px-3 py-1 text-[12px] text-muted sm:inline-flex">
          {KIND_LABEL[approval.kind]}
         </span>
        </div>
        <span
         className={cn(
          'mt-3 inline-flex min-h-7 items-center rounded-full px-3 py-1 text-[12.5px] font-medium',
          approval.policyTone === 'green'
           ? 'bg-[#e7f4ee] text-[#0f7b5f]'
           : 'bg-[#fdf1e0] text-[#8a5a12]',
         )}
        >
         {approval.policy}
        </span>
        <div className="mt-3 grid grid-cols-2 gap-2.5 lg:flex lg:justify-end">
         <button
          type="button"
          disabled={saving}
          onClick={() => decide(approval, 'rejected')}
          className={cn(
           BUTTON,
           'border border-[#f3c1bd] bg-surface text-[#b42318] hover:bg-[#fdf3f2] focus-visible:ring-[#b42318]/15 lg:w-[92px]',
          )}
         >
          Reject
         </button>
         <button
          type="button"
          disabled={saving}
          onClick={() => decide(approval, 'approved')}
          className={cn(
           BUTTON,
           'bg-brand text-white hover:bg-brand-hover focus-visible:ring-brand/20 lg:w-[104px]',
          )}
         >
          Approve
         </button>
        </div>
       </li>
      ))}
     </ul>
    )}
   </Panel>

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
