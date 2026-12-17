'use client';

import { useState } from 'react';
import { Panel } from '@/features/overview/components/panel';
import { cn } from '@/lib/utils';

const CARD =
 'rounded-[20px] border border-edge bg-surface shadow-[0_1px_2px_rgba(16,24,40,0.04),0_2px_6px_rgba(16,24,40,0.05)]';

const WEEKDAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

const LEAVE_BY_DAY: Record<number, number> = {
 2: 4,
 3: 3,
 4: 5,
 5: 6,
 6: 8,
 9: 11,
 10: 9,
 11: 7,
 12: 6,
 16: 12,
 17: 14,
 18: 13,
 19: 12,
 20: 15,
 23: 9,
 24: 8,
 25: 7,
 26: 6,
 27: 10,
 30: 5,
};

const DEPARTMENTS = [
 { name: 'Operations', days: 22 },
 { name: 'Engineering', days: 17 },
 { name: 'Sales', days: 12 },
 { name: 'Design', days: 11 },
 { name: 'Finance', days: 5 },
 { name: 'Marketing', days: 4 },
];

function leaveTone(count: number) {
 if (count >= 12) return 'bg-[#f4b73f] text-[#6f4700]';
 if (count >= 7) return 'bg-[#fbd586] text-[#6f4700]';
 return 'bg-[#fdf0d9] text-[#6f4700]';
}

export function CompanyLeaveCalendar() {
 const [selectedDay, setSelectedDay] = useState<number | null>(9);

 return (
  <Panel className={cn(CARD, 'animate-fade-up px-4 py-4 lg:px-6 lg:py-5')}>
   <div className="flex items-start justify-between gap-3">
    <h2 className="text-[16px] font-bold text-ink lg:text-[17px]">November 2026</h2>
    <p className="pt-0.5 text-right text-[12px] leading-snug text-muted lg:text-[12.5px]">
     People off each day
     <span className="hidden lg:inline"> · 128 employees</span>
    </p>
   </div>

   <div className="mt-4 grid grid-cols-7 gap-1.5 lg:mt-5 lg:gap-2">
    {WEEKDAYS.map((weekday) => (
     <div
      key={weekday}
      className="pb-1 text-center text-[10px] font-semibold tracking-[0.04em] text-muted lg:text-[11px]"
     >
      {weekday}
     </div>
    ))}

    {Array.from({ length: 6 }, (_, index) => (
     <div key={`blank-${index}`} aria-hidden className="h-[54px] lg:h-[72px]" />
    ))}

    {Array.from({ length: 30 }, (_, index) => {
     const day = index + 1;
     const count = LEAVE_BY_DAY[day];
     const closed = day === 13;
     const selected = selectedDay === day;

     if (closed) {
      return (
       <div
        key={day}
        className="flex h-[54px] flex-col items-start justify-between rounded-[12px] px-1.5 py-1.5 lg:h-[72px] lg:rounded-[14px] lg:px-2 lg:py-2"
        style={{
         backgroundImage:
          'repeating-linear-gradient(135deg, #f3f3f1, #f3f3f1 4px, #e7e7e3 4px, #e7e7e3 8px)',
        }}
       >
        <span className="text-[13px] font-semibold text-[#6f4700] lg:text-[15px]">{day}</span>
        <span className="text-[10.5px] font-semibold text-[#6f4700] lg:text-[11px]">Closed</span>
       </div>
      );
     }

     return (
      <button
       key={day}
       type="button"
       aria-pressed={selected}
       aria-label={
        count
         ? `November ${day}, ${count} people off`
         : `November ${day}, no leave recorded`
       }
       onClick={() => setSelectedDay(day)}
       className={cn(
        'flex h-[54px] flex-col items-start justify-between rounded-[12px] px-1.5 py-1.5 text-left transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#b46b12]/20 motion-reduce:transition-none lg:h-[72px] lg:rounded-[14px] lg:px-2 lg:py-2',
        count ? leaveTone(count) : 'text-ink hover:bg-page',
        selected && 'ring-2 ring-[#b46b12] ring-offset-2 ring-offset-surface',
       )}
      >
       <span className="text-[13px] font-semibold lg:text-[15px]">{day}</span>
       {count ? (
        <span className="text-[10.5px] font-semibold leading-none lg:text-[11px]">{count} off</span>
       ) : null}
      </button>
     );
    })}
   </div>

   <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 lg:mt-5">
    {[
     { label: '1 to 6', className: 'bg-[#fdf0d9]' },
     { label: '7 to 11', className: 'bg-[#fbd586]' },
     { label: '12 or more', className: 'bg-[#f4b73f]' },
    ].map((legend) => (
     <span key={legend.label} className="flex items-center gap-1.5 text-[11.5px] text-muted lg:text-[12px]">
      <span className={cn('size-2.5 rounded-[3px]', legend.className)} />
      {legend.label}
     </span>
    ))}
   </div>
  </Panel>
 );
}

export function LeaveByDepartment() {
 return (
  <Panel className={cn(CARD, 'animate-fade-up px-4 py-4 lg:px-5 lg:py-5')}>
   <div className="flex items-center justify-between gap-3">
    <h2 className="text-[16px] font-bold text-ink lg:text-[17px]">Leave by department</h2>
    <span className="hidden text-[12px] text-muted lg:block">This month</span>
   </div>
   <div className="mt-2">
    {DEPARTMENTS.map((department, index) => (
     <div
      key={department.name}
      className={cn('flex items-center gap-3 py-3.5', index > 3 && 'hidden lg:flex')}
     >
      <span className="w-[88px] shrink-0 text-[12.5px] text-muted lg:w-[94px] lg:text-[13px]">
       {department.name}
      </span>
      <div className="h-[7px] min-w-0 flex-1 overflow-hidden rounded-full bg-[#ececea]">
       <div
        className="h-full rounded-full bg-[#dc8b1f] transition-[width] duration-300 ease-out motion-reduce:transition-none"
        style={{ width: `${(department.days / 30) * 100}%` }}
       />
      </div>
      <span className="w-7 shrink-0 text-right text-[12.5px] font-bold text-ink lg:text-[13px]">
       {department.days}d
      </span>
     </div>
    ))}
   </div>
  </Panel>
 );
}
