'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Avatar } from '@/components/ui/avatar';
import { BellIcon, ChevronLeftIcon, SearchIcon } from '@/components/ui/icons';
import { PageContainer } from '@/components/ui/page-container';
import { Panel } from '@/features/overview/components/panel';
import { HR_PEOPLE, hrPersonSlug } from '@/features/hr/data';
import { cn } from '@/lib/utils';

const CARD =
 'mx-0 rounded-[20px] border border-edge bg-surface shadow-[0_1px_2px_rgba(16,24,40,0.04),0_2px_6px_rgba(16,24,40,0.05)]';

const ROW = 'flex items-start justify-between gap-4 py-3.5';
const KEY = 'text-[14px] text-muted lg:text-[14.5px]';
const VALUE = 'text-right text-[14px] font-semibold text-ink lg:text-[14.5px]';

const BUTTON =
 'inline-flex h-11 flex-1 items-center justify-center rounded-xl border border-edge bg-surface px-4 text-[14px] font-semibold text-brand transition-all duration-200 ease-out hover:bg-brand-tint-soft active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15 lg:h-10 lg:flex-none';

function CardTitle({ children }: { children: React.ReactNode }) {
 return <h2 className="text-[16px] font-bold text-ink lg:text-[17px]">{children}</h2>;
}

function DetailRow({ label, value, className }: { label: string; value: string; className?: string }) {
 return (
  <div className={cn(ROW, className)}>
   <span className={KEY}>{label}</span>
   <span className={VALUE}>{value}</span>
  </div>
 );
}

function DocumentRow({
 title,
 detail,
 status,
 tone,
 className,
}: {
 title: string;
 detail: string;
 status: string;
 tone: 'green' | 'amber';
 className?: string;
}) {
 return (
  <div className={cn('flex items-start justify-between gap-3 py-3.5', className)}>
   <div className="min-w-0">
    <p className="text-[14px] font-semibold text-ink lg:text-[14.5px]">{title}</p>
    <p className="mt-0.5 text-[12.5px] leading-snug text-muted lg:text-[13px]">{detail}</p>
   </div>
   <span
    className={cn(
     'inline-flex h-6 shrink-0 items-center rounded-full px-2.5 text-[11.5px] font-semibold',
     tone === 'green' ? 'bg-[#e7f4ee] text-[#0f7b5f]' : 'bg-[#fdf1e0] text-[#8a5a12]',
    )}
   >
    {status}
   </span>
  </div>
 );
}

export function EmployeeRecordView({ name }: { name: string }) {
 const person = HR_PEOPLE.find((entry) => entry.name === name) ?? HR_PEOPLE[0];
 const router = useRouter();
 const [toast, setToast] = useState<string | null>(null);

 useEffect(() => {
  if (!toast) return;
  const timer = setTimeout(() => setToast(null), 3000);
  return () => clearTimeout(timer);
 }, [toast]);

 const firstName = person.name.split(' ')[0];
 const employeeId = person.name === 'Ada Okafor' ? 'BL-0142' : `BL-${String(142 + HR_PEOPLE.indexOf(person)).padStart(4, '0')}`;
 const email = `${person.name.toLowerCase().replace(/\s+/g, '.')}@brightfield.example`;

 return (
  <PageContainer>
   <header className="flex items-center gap-3 lg:mt-0">
    <Link
     href="/employees"
     aria-label="Back to people"
     className="grid size-12 shrink-0 place-items-center rounded-[14px] border border-edge bg-surface text-ink transition hover:bg-page focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15 lg:size-11"
    >
     <ChevronLeftIcon className="size-[20px]" />
    </Link>
    <div className="min-w-0">
     <div className="hidden items-center gap-2 text-[14px] text-muted lg:flex">
      <span>People</span>
      <span>/</span>
      <span className="font-semibold text-ink">Employee record</span>
     </div>
     <h1 className="text-[24px] font-bold leading-tight tracking-[-0.02em] text-ink lg:hidden">
      Employee record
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

   <Panel className={cn(CARD, 'mt-5 animate-fade-up px-4 py-4 lg:mt-6 lg:px-6 lg:py-5')}>
    <div className="flex items-start gap-3 lg:gap-4">
     <Avatar name={person.name} size="lg" className={cn(person.avatarTint, 'size-14 shrink-0 lg:size-16')} />
     <div className="min-w-0 flex-1">
      <div className="flex flex-wrap items-center gap-2">
       <h2 className="text-[19px] font-bold leading-tight text-ink lg:text-[24px]">{person.name}</h2>
       <span className="inline-flex h-6 items-center rounded-full bg-[#e7f4ee] px-2.5 text-[11.5px] font-semibold text-[#0f7b5f]">
        Active
       </span>
      </div>
      <p className="mt-1 text-[13px] leading-snug text-muted lg:text-[14px]">
       <span className="font-semibold text-ink">{person.role}</span> · {person.department} · {employeeId}
      </p>
      <p className="mt-0.5 hidden text-[13px] text-muted lg:block">{email}</p>
     </div>
     <div className="hidden shrink-0 items-center gap-2.5 lg:flex">
      <button
       type="button"
       onClick={() => setToast('Editing details lands with the API.')}
       className={BUTTON}
      >
       Edit details
      </button>
      <button
       type="button"
       onClick={() => setToast(`Reset email sent to ${firstName}.`)}
       className={BUTTON}
      >
       Send reset email
      </button>
     </div>
    </div>
    <div className="mt-4 flex gap-2.5 lg:hidden">
     <button
      type="button"
      onClick={() => setToast('Editing details lands with the API.')}
      className={BUTTON}
     >
      Edit details
     </button>
     <button
      type="button"
      onClick={() => setToast(`Reset email sent to ${firstName}.`)}
      className={BUTTON}
     >
      Send reset email
     </button>
    </div>
   </Panel>

   <div className="mt-5 lg:mt-6 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)] lg:items-start lg:gap-5">
    <div className="contents lg:block lg:space-y-5">
     <Panel className={cn(CARD, 'animate-fade-up px-4 py-4 lg:px-5 lg:py-5')}>
      <CardTitle>Job details</CardTitle>
      <div className="mt-2 divide-y divide-hairline">
       <DetailRow label="Department" value={person.department} />
       <DetailRow label="Line manager" value={person.manager} />
       <DetailRow label="Employment type" value="Permanent" />
       <DetailRow label="Joined" value={person.date} />
       <DetailRow label="Location" value="Lagos office" className="hidden lg:flex" />
      </div>
     </Panel>

     <Panel className={cn(CARD, 'max-lg:mt-5 animate-fade-up px-4 py-4 lg:px-5 lg:py-5')}>
      <CardTitle>Leave balance</CardTitle>
      <div className="mt-2 divide-y divide-hairline">
       <DetailRow label="Annual leave" value="12 of 20 days left" />
       <DetailRow label="Sick leave" value="10 of 10 days left" />
       <DetailRow label="Next leave" value="16 to 20 Nov · approved" className="hidden lg:flex" />
      </div>
     </Panel>
    </div>

    <div className="contents lg:block">
     <Panel className={cn(CARD, 'max-lg:mt-5 animate-fade-up px-4 py-4 lg:px-5 lg:py-5')}>
      <div className="flex items-center justify-between gap-3">
       <CardTitle>Documents</CardTitle>
       <button
        type="button"
        onClick={() => setToast('Document upload lands with the API.')}
        className="inline-flex h-8 items-center rounded-lg border border-edge px-3 text-[12.5px] font-semibold text-brand transition hover:bg-brand-tint-soft focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15"
       >
        Upload
       </button>
      </div>
      <div className="mt-2 divide-y divide-hairline">
       <DocumentRow
        title="Employment contract"
        detail={`PDF · signed ${person.date}`}
        status="Signed"
        tone="green"
       />
       <DocumentRow
        title="Offer letter"
        detail="PDF · 2 Mar 2023"
        status="Signed"
        tone="green"
        className="hidden lg:flex"
       />
       <DocumentRow title="Government ID" detail="Photo · 14 Mar 2023" status="Verified" tone="green" />
       <DocumentRow title="Tax details form" detail="PDF · needs update" status="Update needed" tone="amber" />
      </div>
     </Panel>
    </div>

    <div className="contents lg:block lg:space-y-5">
     <Panel className={cn(CARD, 'max-lg:mt-5 animate-fade-up px-4 py-4 lg:px-5 lg:py-5')}>
      <CardTitle>Access level</CardTitle>
      <p className="mt-2 text-[14px] font-semibold text-ink lg:text-[14.5px]">Employee</p>
      <p className="mt-1 text-[12.5px] leading-relaxed text-muted lg:text-[13px]">
       Can clock in, make requests and view their own payslips. HR can assign Employee and Line manager access. Higher access is granted by a Super Admin.
      </p>
      <button
       type="button"
       onClick={() => setToast('Access change requested.')}
       className="mt-3.5 h-10 w-full rounded-[10px] border border-edge bg-surface text-[13.5px] font-semibold text-brand transition hover:bg-brand-tint-soft focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15"
      >
       Request access change
      </button>
     </Panel>

     <Panel className={cn(CARD, 'hidden animate-fade-up px-5 py-5 lg:block')}>
      <CardTitle>Offboarding</CardTitle>
      <p className="mt-2 text-[13px] leading-relaxed text-muted">
       Start the exit checklist when someone leaves. Access is removed on their last day.
      </p>
      <button
       type="button"
       onClick={() => router.push(`/employees/${hrPersonSlug(person.name)}/offboarding`)}
       className="mt-3.5 h-10 w-full rounded-[10px] border border-[#f3c1bd] bg-surface text-[13.5px] font-semibold text-[#b42318] transition hover:bg-[#fdf3f2] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#b42318]/15"
      >
       Offboard employee
      </button>
     </Panel>

     <button
      type="button"
      onClick={() => router.push(`/employees/${hrPersonSlug(person.name)}/offboarding`)}
      className="mt-5 h-11 w-full rounded-[11px] border border-[#f3c1bd] bg-surface text-[14px] font-semibold text-[#b42318] transition hover:bg-[#fdf3f2] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#b42318]/15 lg:hidden"
     >
      Offboard employee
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
