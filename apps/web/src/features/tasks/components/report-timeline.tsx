import { cn } from '@/lib/utils';
import { RECENT_REPORTS } from '../data';

export function ReportTimeline({ className }: { className?: string }) {
  return (
    <ol className={cn('relative mt-4 space-y-4 pl-4', className)}>
      <span className="absolute bottom-2 left-[3px] top-2 w-px bg-hairline" aria-hidden />

      {RECENT_REPORTS.map((report, index) => (
        <li
 key={report.id}
 className="relative animate-fade-up"
 style={{ animationDelay: `${index * 70}ms` }}
>
          <span
            aria-hidden
            className={cn(
              'absolute -left-4 top-1.5 size-[7px] rounded-full ring-2 ring-surface',
              report.tone === 'brand' ? 'bg-brand' : 'bg-[#5b7cfa]',
            )}
          />
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-[15px] font-semibold text-ink">{report.title}</p>
              <p className="truncate text-[14px] text-muted">by {report.by}</p>
            </div>
            <span className="shrink-0 text-[14px] text-muted">{report.when}</span>
          </div>
        </li>
      ))}
    </ol>
  );
}
