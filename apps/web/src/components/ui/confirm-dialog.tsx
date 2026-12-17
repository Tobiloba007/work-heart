'use client';

import { useEffect, useRef, type KeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/lib/utils';

// A guard rendered inside a sheet shares the document with that sheet's own
// Escape handler, so the sheet asks whether one is up before it closes itself.
let openDialogs = 0;

export function hasOpenConfirmDialog(): boolean {
  return openDialogs > 0;
}

/**
 * The guard in front of anything a click could regret: cancelling a request,
 * removing an entry, signing out. Mounted only while open, so nothing lingers
 * in the DOM.
 */
export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = 'Keep it',
  tone = 'danger',
  onConfirm,
  onClose,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  tone?: 'danger' | 'brand';
  onConfirm: () => void;
  onClose: () => void;
}) {
  if (!open) return null;

  return (
    <ConfirmDialogBody
      title={title}
      description={description}
      confirmLabel={confirmLabel}
      cancelLabel={cancelLabel}
      tone={tone}
      onConfirm={onConfirm}
      onClose={onClose}
    />
  );
}

function ConfirmDialogBody({
  title,
  description,
  confirmLabel,
  cancelLabel,
  tone,
  onConfirm,
  onClose,
}: {
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel: string;
  tone: 'danger' | 'brand';
  onConfirm: () => void;
  onClose: () => void;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef(onClose);

  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';

    function onKey(event: globalThis.KeyboardEvent) {
      if (event.key === 'Escape') {
        // Close the guard only — any dialog behind it stays open.
        event.stopPropagation();
        closeRef.current();
      }
    }

    openDialogs += 1;
    document.addEventListener('keydown', onKey, true);
    // The safe option takes focus, so a stray Enter can't confirm.
    const frame = requestAnimationFrame(() => cancelRef.current?.focus());

    return () => {
      openDialogs -= 1;
      document.removeEventListener('keydown', onKey, true);
      document.body.style.overflow = overflow;
      cancelAnimationFrame(frame);
      previous?.focus?.();
    };
  }, []);

  function trapFocus(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== 'Tab') return;

    const focusable = panelRef.current?.querySelectorAll<HTMLElement>(
      'button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])',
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
      className="fixed inset-0 z-[70] flex animate-fade-in items-center justify-center bg-[rgba(17,24,39,0.5)] p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) closeRef.current();
      }}
    >
      <div
        ref={panelRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        aria-describedby="confirm-dialog-description"
        tabIndex={-1}
        onKeyDown={trapFocus}
        className="w-full max-w-[420px] animate-pop rounded-[20px] bg-surface p-5 outline-none shadow-[0_28px_70px_rgba(16,24,40,0.3)] lg:p-6"
      >
        <h2
          id="confirm-dialog-title"
          className="text-[18px] font-bold leading-snug tracking-[-0.01em] text-ink lg:text-[19px]"
        >
          {title}
        </h2>

        <p
          id="confirm-dialog-description"
          className="mt-2 text-[14.5px] leading-relaxed text-text-2"
        >
          {description}
        </p>

        <div className="mt-5 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <button
            ref={cancelRef}
            type="button"
            onClick={onClose}
            className="h-[48px] rounded-[12px] border border-edge bg-surface px-5 text-[15px] font-semibold text-ink transition hover:bg-page focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15 sm:h-[46px]"
          >
            {cancelLabel}
          </button>

          <button
            type="button"
            onClick={onConfirm}
            className={cn(
              'h-[48px] rounded-[12px] px-5 text-[15px] font-semibold text-white transition active:scale-[0.99] focus-visible:outline-none focus-visible:ring-4 sm:h-[46px]',
              tone === 'danger'
                ? 'bg-danger-ink hover:brightness-[0.92] focus-visible:ring-danger-ink/25'
                : 'bg-brand hover:bg-brand-hover focus-visible:ring-brand/25',
            )}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
