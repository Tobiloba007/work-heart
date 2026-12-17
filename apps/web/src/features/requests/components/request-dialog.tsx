'use client';

import { useEffect, useRef, type KeyboardEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { hasOpenConfirmDialog } from '@/components/ui/confirm-dialog';
import { ChevronRightIcon, CloseIcon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

/**
 * The shared chrome for every request sheet: full page below `lg`, centred
 * 820px dialog above it. Only mounted while open, so the caller's form state
 * resets naturally on close.
 */
export function RequestDialog({
  title,
  subtitle,
  footer,
  onClose,
  children,
}: {
  title: string;
  subtitle?: string;
  footer: ReactNode;
  onClose: () => void;
  children: ReactNode;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);

  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';

    function onKey(event: globalThis.KeyboardEvent) {
      // A confirmation on top of us owns Escape first — it closes alone.
      if (event.key === 'Escape' && !hasOpenConfirmDialog()) closeRef.current();
    }

    document.addEventListener('keydown', onKey);
    const frame = requestAnimationFrame(() => panelRef.current?.focus());

    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      cancelAnimationFrame(frame);
      previous?.focus?.();
    };
  }, []);

  // Keeps Tab inside the dialog — the page behind it is still in the DOM.
  function trapFocus(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== 'Tab') return;

    const focusable = panelRef.current?.querySelectorAll<HTMLElement>(
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    );

    if (!focusable || focusable.length === 0) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex animate-fade-in bg-[rgba(17,24,39,0.45)] lg:items-center lg:justify-center lg:p-8"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) closeRef.current();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="request-dialog-title"
        tabIndex={-1}
        onKeyDown={trapFocus}
        className={cn(
          'flex h-full w-full animate-fade-up flex-col overflow-hidden bg-surface outline-none',
          // `overflow-hidden` clips the white footer to the radius — without it
          // the footer paints square corners over the rounded card.
          'lg:h-auto lg:max-h-[calc(100dvh-4rem)] lg:w-[820px] lg:max-w-full lg:rounded-[24px]',
          'lg:shadow-[0_28px_70px_rgba(16,24,40,0.22)]',
        )}
      >
        <div className="flex items-start gap-3 px-5 pt-5 lg:items-center lg:gap-4 lg:px-8 lg:pt-7">
          <button
            type="button"
            onClick={() => closeRef.current()}
            aria-label="Back"
            className="grid size-11 shrink-0 place-items-center rounded-[12px] border border-edge bg-surface text-ink transition hover:bg-page focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15 lg:hidden"
          >
            <ChevronRightIcon className="size-[19px] rotate-180" />
          </button>

          <div className="min-w-0 flex-1">
            <h2
              id="request-dialog-title"
              className="text-[23px] font-bold leading-tight tracking-[-0.02em] text-ink lg:text-[27px]"
            >
              {title}
            </h2>
            {subtitle ? (
              <p className="mt-1 hidden text-[14.5px] text-muted lg:block">{subtitle}</p>
            ) : null}
          </div>

          <button
            type="button"
            onClick={() => closeRef.current()}
            aria-label="Close"
            className="hidden size-12 shrink-0 place-items-center rounded-full border border-edge bg-surface text-ink transition hover:bg-page focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15 lg:grid"
          >
            <CloseIcon className="size-[19px]" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-6 lg:px-8 lg:py-7">
          {children}
        </div>

        <div className="shrink-0 border-t border-hairline bg-surface px-5 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))] lg:px-8 lg:py-5">
          {footer}
        </div>
      </div>
    </div>,
    document.body,
  );
}
