import { Pill } from '@/components/ui/pill';
import { cn } from '@/lib/utils';
import { COMING_UP } from '../data';

export function ComingUp({ className }: { className?: string }) {
  return (
    <section className={className}>
      <h2 className="text-[19px] font-bold tracking-[-0.01em] text-ink lg:text-[21px]">
        Coming up
      </h2>

      <ul className="mt-3.5 space-y-2.5 lg:space-y-3">
        {COMING_UP.map((event, index) => (
          <li
            key={event.id}
            style={{ animationDelay: `${index * 70}ms` }}
            className={cn(
              'animate-fade-up rounded-[14px] border border-edge bg-surface p-3 lg:rounded-[16px] lg:p-3.5',
              'transition duration-200 hover:border-line hover:shadow-[0_6px_18px_rgba(16,24,40,0.05)]',
            )}
          >
            <div className="flex items-center gap-3.5">
              <span className="flex w-[54px] shrink-0 flex-col items-center gap-0.5 rounded-[12px] bg-[#f3f4f6] py-1.5">
                <span className="text-[10px] font-semibold uppercase tracking-[0.04em] text-muted">
                  {event.weekday}
                </span>
                <span className="text-[19px] font-bold leading-none text-ink">{event.day}</span>
              </span>

              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-semibold leading-snug text-ink">
                  {event.title}
                </span>
                <span className="mt-0.5 block text-[13px] leading-snug text-muted">
                  {event.meta}
                </span>
              </span>

              <Pill tone={event.tone} className="shrink-0 px-3 py-1 text-[13px]">
                {event.pill}
              </Pill>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
