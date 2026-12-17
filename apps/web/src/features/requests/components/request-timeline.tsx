import { CheckIcon, CloseIcon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';
import type { RequestStep, StepState } from '../data';

const MARKER = 'relative z-10 grid size-[22px] shrink-0 place-items-center rounded-full';

function Marker({ state }: { state: StepState }) {
  if (state === 'done') {
    return (
      <span className={cn(MARKER, 'bg-brand text-white')}>
        <CheckIcon className="size-3.5" />
      </span>
    );
  }

  if (state === 'rejected') {
    return (
      <span className={cn(MARKER, 'bg-danger-ink text-white')}>
        <CloseIcon className="size-3" />
      </span>
    );
  }

  if (state === 'current') {
    return (
      <span className={cn(MARKER, 'border-2 border-[#c2760a] bg-surface')}>
        <span className="size-2 rounded-full bg-[#c2760a]" />
      </span>
    );
  }

  return <span className={cn(MARKER, 'border-2 border-line bg-surface')} />;
}

export function RequestTimeline({ steps }: { steps: RequestStep[] }) {
  return (
    <ol>
      {steps.map((step, index) => (
        <li key={`${step.title}-${index}`} className="relative flex gap-3.5 pb-4 last:pb-0">
          {index < steps.length - 1 ? (
            <span aria-hidden className="absolute bottom-0 left-[10.5px] top-6 w-px bg-hairline" />
          ) : null}

          <Marker state={step.state} />

          <div className="min-w-0 pt-0.5">
            <p className="text-[14px] font-semibold leading-snug text-ink">{step.title}</p>
            <p className="mt-0.5 text-[13px] leading-snug text-muted">{step.meta}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
