'use client';

import type { ReactNode } from 'react';
import { ChevronRightIcon, PaperclipIcon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

export function UploadField({
  label,
  hint,
  fileName,
  onFile,
}: {
  label: ReactNode;
  hint: string;
  fileName: string | null;
  onFile: (name: string | null) => void;
}) {
  return (
    <div>
      <span className="text-[14.5px] font-semibold text-ink">{label}</span>

      <label
        className={cn(
          'mt-2 flex cursor-pointer items-center gap-3 rounded-[12px] border-2 border-dashed border-[#cfc7f5] bg-[#f8f6ff] px-4 py-4 transition',
          'hover:border-[#b3a6ee] hover:bg-[#f4f0ff] focus-within:ring-4 focus-within:ring-[#5b46d6]/10',
          'has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-[#5b46d6]/20',
        )}
      >
        <input
          type="file"
          accept=".pdf,image/*"
          className="sr-only"
          onChange={(event) => onFile(event.target.files?.[0]?.name ?? null)}
        />
        <PaperclipIcon className="size-[19px] shrink-0 text-[#5b46d6]" />
        <span className="min-w-0">
          <span className="block truncate text-[15px] font-semibold text-[#4c3ac4]">
            {fileName ?? 'Upload a file'}
          </span>
          <span className="block text-[13.5px] text-muted">{hint}</span>
        </span>
      </label>
    </div>
  );
}

export function Approvers({ steps }: { steps: string[] }) {
  return (
    <div className="rounded-[12px] bg-[#f5f6f8] px-4 py-3.5">
      <p className="text-[13.5px] text-muted">Who approves this</p>
      <div className="mt-2.5 flex flex-wrap items-center gap-2.5 text-[15px] font-semibold text-ink">
        {steps.map((step, index) => (
          <span key={step} className="flex items-center gap-2.5">
            <span className="grid size-7 place-items-center rounded-full bg-[#dcefe9] text-[13px] font-bold text-brand-dark">
              {index + 1}
            </span>
            {step}
            {index < steps.length - 1 ? (
              <ChevronRightIcon className="size-4 text-muted/70" />
            ) : null}
          </span>
        ))}
      </div>
    </div>
  );
}
