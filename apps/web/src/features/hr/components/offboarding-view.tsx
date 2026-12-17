'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Avatar } from '@/components/ui/avatar';
import { BellIcon, CheckIcon, ChevronLeftIcon, SearchIcon } from '@/components/ui/icons';
import { PageContainer } from '@/components/ui/page-container';
import { Panel } from '@/features/overview/components/panel';
import { HR_PEOPLE, hrPersonSlug } from '@/features/hr/data';
import { cn } from '@/lib/utils';

const CARD =
 'rounded-[20px] border border-edge bg-surface shadow-[0_1px_2px_rgba(16,24,40,0.04),0_2px_6px_rgba(16,24,40,0.05)]';

const CHECKLIST = [
 { id: 'exit-interview', title: 'Exit interview', detail: 'Booked for Mon 30 Nov with HR', done: true },
 {
  id: 'knowledge-handover',
  title: 'Knowledge handover',
  detail: 'Handover notes shared with Emeka Nwosu',
  done: true,
 },
 { id: 'equipment', title: 'Return company equipment', detail: 'Laptop and ID badge', done: false },
 {
  id: 'final-pay',
  title: 'Final pay calculated',
  detail: 'Includes 7 unused leave days',
  done: false,
 },
 { id: 'tasks', title: 'Remove from tasks and reports', detail: 'Reassign 0 open tasks', done: false },
 {
  id: 'access',
  title: 'Remove access',
  detail: 'Happens automatically on the last day',
  done: false,
 },
];

function SummaryRow({ label, value, className }: { label: string; value: string; className?: string }) {
 return (
  <div className={cn('flex items-start justify-between gap-4 py-3.5', className)}>
   <span className="text-[14px] text-muted lg:text-[14.5px]">{label}</span>
   <span className="text-right text-[14px] font-semibold text-ink lg:text-[14.5px]">{value}</span>
  </div>
 );
}

export function OffboardingView({ name }: { name: string }) {
 const person = HR_PEOPLE.find((entry) => entry.name === name) ?? HR_PEOPLE[0];
 const slug = hrPersonSlug(person.name);
 const [items, setItems] = useState(CHECKLIST);
 const [toast, setToast] = useState<string | null>(null);
 const doneCount = items.filter((item) => item.done).length;
 const lastDay = 'Fri 4 Dec 2026';

 useEffect(() => {
  if (!toast) return;
  const timer = setTimeout(() => setToast(null), 3000);
  return () => clearTimeout(timer);
 }, [toast]);

 function toggleItem(id: string) {
  setItems((current) =>
   current.map((item) => (item.id === id ? { ...item, done: !item.done } : item)),
  );
 }

 return (
  <PageContainer>
   <header className="flex items-center gap-3 lg:mt-0">
    <Link
     href={`/employees/${slug}`}
     aria-label="Back to employee record"
     className="grid size-12 shrink-0 place-items-center rounded-[14px] border border-edge bg-surface text-ink transition hover:bg-page focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15 lg:size-11"
    >
     <ChevronLeftIcon className="size-[20px]" />
    </Link>
    <div className="min-w-0">
     <div className="hidden items-center gap-2 text-[14px] text-muted lg:flex">
      <span>People</span>
      <span>/</span>
      <span className="font-bold text-ink">Offboarding</span>
     </div>
     <h1 className="text-[24px] font-bold leading-tight tracking-[-0.02em] text-ink lg:hidden">
      Offboarding
     </h1>
    </div>
    <div className="ml-auto hidden shrink-0 items-center gap-3 lg:flex">
     <div className="relative">
      <SearchIcon className="pointer-events-none absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-muted" />
      <input
       type="search"
       aria-label="Search"
       placeholder="Search"
       className="h-11 w-[220px] rounded-full border border-line bg-surface pl-11 pr-4 text-[14px] text-ink outline-none transition placeholder:text-muted focus:border-brand focus:ring-4 focus:ring-brand/10"
      />
     </div>
     <Link
      href="/notices"
      aria-label="Notifications, 3 unread"
      className="relative grid size-11 place-items-center rounded-full border border-edge bg-surface text-ink transition hover:bg-page focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15"
     >
      <BellIcon className="size-[18px]" />
      <span className="absolute -right-1 -top-1 grid size-[20px] place-items-center rounded-full bg-danger-ink text-[11px] font-bold text-white ring-2 ring-page">
       3
      </span>
     </Link>
    </div>
   </header>

   <div className="mt-5 flex items-center gap-3 lg:hidden">
    <Avatar
     name={person.name}
     size="lg"
     className="size-12 shrink-0 bg-[#f9e1e7] text-[#a83250]"
    />
    <div className="min-w-0">
     <p className="text-[17px] font-bold leading-tight text-ink">{person.name}</p>
     <p className="mt-0.5 text-[13px] leading-snug text-muted">
      {person.role} · last day {lastDay}
     </p>
    </div>
   </div>

   <div className="mt-5 grid items-start gap-5 lg:mt-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(320px,0.75fr)] lg:gap-6">
    <Panel className={cn(CARD, 'animate-fade-up px-4 py-4 lg:px-6 lg:py-5')}>
     <div className="flex items-center justify-between gap-4">
      <h2 className="text-[16px] font-bold text-ink lg:text-[17px]">Exit checklist</h2>
      <span className="shrink-0 text-[13px] font-medium text-muted lg:text-[14px]">
       {doneCount} of {items.length} done
      </span>
     </div>
     <div
      role="progressbar"
      aria-label="Exit checklist progress"
      aria-valuemin={0}
      aria-valuemax={items.length}
      aria-valuenow={doneCount}
      className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#e8eaf0]"
     >
      <div
       className="h-full rounded-full bg-[#0f7b5f] transition-[width] duration-300 ease-out motion-reduce:transition-none"
       style={{ width: `${(doneCount / items.length) * 100}%` }}
      />
     </div>
     <div className="mt-2 divide-y divide-hairline">
      {items.map((item) => (
       <button
        key={item.id}
        type="button"
        aria-pressed={item.done}
        onClick={() => toggleItem(item.id)}
        className="flex w-full items-start gap-3 py-3.5 text-left transition-colors duration-200 hover:bg-page/50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-brand/15"
       >
        <span
         aria-hidden
         className={cn(
          'mt-0.5 grid size-[21px] shrink-0 place-items-center rounded-full border transition-colors duration-200 motion-reduce:transition-none',
          item.done
           ? 'border-[#0f7b5f] bg-[#0f7b5f] text-white'
           : 'border-[#ccd1db] bg-surface text-transparent',
         )}
        >
         <CheckIcon className="size-[13px]" />
        </span>
        <span className="min-w-0 flex-1">
         <span className="block text-[14px] font-bold text-ink lg:text-[15px]">{item.title}</span>
         <span className="mt-0.5 block text-[12.5px] leading-snug text-muted lg:text-[13px]">
          {item.detail}
         </span>
        </span>
        <span
         className={cn(
          'inline-flex h-6 shrink-0 items-center rounded-full px-2.5 text-[11.5px] font-semibold',
          item.done ? 'bg-[#e7f4ee] text-[#0f7b5f]' : 'bg-[#eef0f4] text-[#667085]',
         )}
        >
         {item.done ? 'Done' : 'To do'}
        </span>
       </button>
      ))}
     </div>
    </Panel>

    <Panel className={cn(CARD, 'animate-fade-up px-4 py-4 lg:px-5 lg:py-5')}>
     <h2 className="text-[16px] font-bold text-ink lg:text-[17px]">Summary</h2>
     <div className="hidden items-center gap-3 border-b border-hairline pb-4 pt-3 lg:flex">
      <Avatar
       name={person.name}
       size="lg"
       className="size-11 shrink-0 bg-[#f9e1e7] text-[#a83250]"
      />
      <div className="min-w-0">
       <p className="truncate text-[15px] font-bold text-ink">{person.name}</p>
       <p className="mt-0.5 truncate text-[13px] text-muted">
        {person.role} · {person.department} team
       </p>
      </div>
     </div>
     <div className="mt-2 divide-y divide-hairline">
      <SummaryRow label="Last day" value={lastDay} className="hidden lg:flex" />
      <SummaryRow label="Reason" value="Resignation" />
      <SummaryRow label="Unused leave" value="7 days" />
      <SummaryRow label="Final pay" value="Calculated on 4 Dec" />
     </div>
     <button
      type="button"
      onClick={() => setToast(`Offboarding confirmed for ${person.name}.`)}
      className="mt-3.5 hidden h-11 w-full rounded-[10px] bg-[#a83232] text-[14px] font-bold text-white transition-colors duration-200 hover:bg-[#902929] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#a83232]/20 motion-reduce:transition-none lg:block"
     >
      Confirm offboarding
     </button>
     <Link
      href={`/employees/${slug}`}
      className="mt-3 hidden text-center text-[13.5px] font-semibold text-muted transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15 lg:block"
     >
      Cancel
     </Link>
    </Panel>
   </div>

   <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface px-5 py-4 lg:hidden">
    <div className="mx-auto flex max-w-[520px] gap-3">
     <Link
      href={`/employees/${slug}`}
      className="grid h-12 flex-1 place-items-center rounded-xl border border-edge bg-surface text-[14px] font-semibold text-ink transition-colors hover:bg-page focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15"
     >
      Cancel
     </Link>
     <button
      type="button"
      onClick={() => setToast(`Offboarding confirmed for ${person.name}.`)}
      className="grid h-12 flex-[1.2] place-items-center rounded-xl bg-[#a83232] text-[14px] font-bold text-white transition-colors hover:bg-[#902929] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#a83232]/20"
     >
      Confirm
     </button>
    </div>
   </div>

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
