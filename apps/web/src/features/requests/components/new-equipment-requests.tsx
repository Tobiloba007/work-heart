'use client';

import { useRef, useState, type FormEvent } from 'react';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { ChevronDownIcon, PlusIcon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';
import { Approvers } from './request-fields';
import { RequestDialog } from './request-dialog';

type Urgency = 'normal' | 'urgent';

type Item = {
  id: number;
  name: string;
  reason: string;
  cost: string;
  urgency: Urgency;
};

const URGENCY_OPTIONS: { key: Urgency; label: string }[] = [
  { key: 'normal', label: 'Normal' },
  { key: 'urgent', label: 'Urgent' },
];

// Two items are already filled in, so the sheet opens the way the mock does:
// two summaries and one empty card ready to type into.
const INITIAL_ITEMS: Item[] = [
  { id: 1, name: 'Laptop stand', reason: '', cost: '25000', urgency: 'normal' },
  { id: 2, name: 'Wireless mouse', reason: '', cost: '12000', urgency: 'urgent' },
  { id: 3, name: '', reason: '', cost: '', urgency: 'normal' },
];

const fieldClass =
  'h-[52px] w-full rounded-[12px] border border-edge bg-surface px-4 text-[15px] text-ink outline-none transition placeholder:text-muted focus:border-brand focus:ring-4 focus:ring-brand/10';

function naira(value: number): string {
  return `₦${new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(value)}`;
}

function isReady(item: Item): boolean {
  return item.name.trim().length > 0;
}

export function NewEquipmentRequests({
  open,
  onClose,
  onSubmit,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (summary: { total: number; count: number }) => void;
}) {
  if (!open) return null;
  return <EquipmentForm onClose={onClose} onSubmit={onSubmit} />;
}

function EquipmentForm({
  onClose,
  onSubmit,
}: {
  onClose: () => void;
  onSubmit: (summary: { total: number; count: number }) => void;
}) {
  const [items, setItems] = useState<Item[]>(INITIAL_ITEMS);
  const [activeId, setActiveId] = useState<number | null>(3);
  const [pendingRemove, setPendingRemove] = useState<number | null>(null);
  const nextId = useRef(4);

  const readyItems = items.filter(isReady);
  const total = readyItems.reduce((sum, item) => sum + (Number(item.cost) || 0), 0);
  const pendingItem =
    pendingRemove === null ? null : (items.find((item) => item.id === pendingRemove) ?? null);

  function blankItem(): Item {
    const item: Item = {
      id: nextId.current,
      name: '',
      reason: '',
      cost: '',
      urgency: 'normal',
    };
    nextId.current += 1;
    return item;
  }

  function patchItem(id: number, patch: Partial<Item>) {
    setItems((current) => current.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  }

  function addItem() {
    const item = blankItem();
    setItems((current) => [...current, item]);
    setActiveId(item.id);
  }

  function removeItem(id: number) {
    const remaining = items.filter((item) => item.id !== id);

    if (remaining.length === 0) {
      const item = blankItem();
      setItems([item]);
      setActiveId(item.id);
      return;
    }

    setItems(remaining);
    if (activeId === id) setActiveId(null);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (readyItems.length === 0) return;

    onSubmit({ total, count: readyItems.length });
    onClose();
  }

  const footer = (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <p className="flex items-center justify-between text-[14px] text-muted lg:justify-start lg:gap-1.5">
        <span>
          {readyItems.length} {readyItems.length === 1 ? 'request' : 'requests'} ready
        </span>
        <span aria-hidden className="hidden lg:inline">
          ·
        </span>
        <span className="text-[15px] font-bold text-ink">{naira(total)} estimated</span>
      </p>

      <div className="flex w-full items-center gap-3 lg:w-auto">
        <button
          type="button"
          onClick={onClose}
          className="hidden h-[52px] rounded-[12px] border border-edge bg-surface px-7 text-[15px] font-semibold text-ink transition hover:bg-page focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15 sm:block"
        >
          Cancel
        </button>

        <button
          type="submit"
          form="equipment-requests-form"
          disabled={readyItems.length === 0}
          className="h-[52px] flex-1 rounded-[12px] bg-brand text-[15.5px] font-semibold text-white transition hover:bg-brand-hover active:scale-[0.99] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/25 disabled:pointer-events-none disabled:opacity-40 lg:flex-none lg:px-8"
        >
          Submit requests
        </button>
      </div>
    </div>
  );

  return (
    <RequestDialog
      title="New equipment requests"
      subtitle="Ask for several items at once"
      onClose={onClose}
      footer={footer}
    >
      <form id="equipment-requests-form" onSubmit={handleSubmit} className="space-y-4">
        <ul className="space-y-3">
          {items.map((item, index) => {
            const expanded = activeId === item.id;
            const ready = isReady(item);
            const meta = ready
              ? [
                  item.urgency === 'urgent' ? 'Urgent' : 'Normal',
                  Number(item.cost) > 0 ? naira(Number(item.cost)) : null,
                ]
                  .filter(Boolean)
                  .join(' · ')
              : 'Fill in the details';

            return (
              <li key={item.id} className="overflow-hidden rounded-[16px] border border-edge bg-surface">
                <button
                  type="button"
                  onClick={() => setActiveId(expanded ? null : item.id)}
                  aria-expanded={expanded}
                  className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition hover:bg-page/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand/25"
                >
                  <span
                    className={cn(
                      'grid size-8 shrink-0 place-items-center rounded-full text-[13px] font-bold',
                      expanded ? 'bg-ink text-white' : 'bg-brand-tint text-brand-dark',
                    )}
                  >
                    {index + 1}
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15.5px] font-bold leading-snug text-ink">
                      {ready ? item.name : 'New request'}
                    </span>
                    <span className="mt-0.5 block truncate text-[13.5px] leading-snug text-muted">
                      {meta}
                    </span>
                  </span>

                  <ChevronDownIcon
                    className={cn(
                      'size-4 shrink-0 text-muted transition-transform duration-300',
                      expanded && 'rotate-180',
                    )}
                  />
                </button>

                <div
                  inert={!expanded}
                  className={cn(
                    'grid transition-[grid-template-rows] duration-300 ease-out',
                    expanded ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
                  )}
                >
                  <div className="overflow-hidden">
                    <div className="space-y-4 px-4 pb-4 pt-1">
                      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-5">
                        <div>
                          <label
                            htmlFor={`equipment-name-${item.id}`}
                            className="text-[14.5px] font-semibold text-ink"
                          >
                            What do you need?
                          </label>
                          <input
                            id={`equipment-name-${item.id}`}
                            value={item.name}
                            onChange={(event) => patchItem(item.id, { name: event.target.value })}
                            placeholder="e.g. Laptop stand"
                            className={cn(fieldClass, 'mt-2')}
                          />
                        </div>

                        <div>
                          <label
                            htmlFor={`equipment-cost-${item.id}`}
                            className="text-[14.5px] font-semibold text-ink"
                          >
                            Estimated cost (₦, optional)
                          </label>
                          <input
                            id={`equipment-cost-${item.id}`}
                            inputMode="numeric"
                            value={item.cost}
                            onChange={(event) =>
                              patchItem(item.id, {
                                cost: event.target.value.replace(/[^\d]/g, ''),
                              })
                            }
                            placeholder="e.g. 25000"
                            className={cn(fieldClass, 'mt-2')}
                          />
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor={`equipment-reason-${item.id}`}
                          className="text-[14.5px] font-semibold text-ink"
                        >
                          Why do you need it?
                        </label>
                        <textarea
                          id={`equipment-reason-${item.id}`}
                          rows={2}
                          value={item.reason}
                          onChange={(event) => patchItem(item.id, { reason: event.target.value })}
                          placeholder="Tell us how it helps your work"
                          className="mt-2 w-full resize-none rounded-[12px] border border-edge bg-surface px-4 py-3 text-[15px] text-ink outline-none transition placeholder:text-muted focus:border-brand focus:ring-4 focus:ring-brand/10"
                        />
                      </div>

                      <fieldset>
                        <legend className="text-[14.5px] font-semibold text-ink">
                          How urgent is it?
                        </legend>

                        <div className="mt-2.5 flex items-center gap-7">
                          {URGENCY_OPTIONS.map((option) => (
                            <label
                              key={option.key}
                              className="group flex cursor-pointer items-center gap-2.5 text-[15px] text-ink"
                            >
                              <input
                                type="radio"
                                name={`equipment-urgency-${item.id}`}
                                value={option.key}
                                checked={item.urgency === option.key}
                                onChange={() => patchItem(item.id, { urgency: option.key })}
                                className="peer sr-only"
                              />
                              <span className="grid size-[22px] shrink-0 place-items-center rounded-full border-2 border-[#c9ced8] transition peer-checked:border-brand peer-focus-visible:ring-4 peer-focus-visible:ring-brand/20 group-hover:border-muted peer-checked:[&>span]:scale-100">
                                <span className="size-[10px] scale-0 rounded-full bg-brand transition-transform duration-200" />
                              </span>
                              {option.label}
                            </label>
                          ))}
                        </div>
                      </fieldset>

                      <button
                        type="button"
                        onClick={() => setPendingRemove(item.id)}
                        className="w-fit rounded-[8px] text-[14.5px] font-semibold text-danger-ink transition hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger-line"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        <button
          type="button"
          onClick={addItem}
          className="flex h-[54px] w-full items-center justify-center gap-2 rounded-[14px] border-2 border-dashed border-brand/45 text-[15px] font-semibold text-brand transition hover:border-brand/70 hover:bg-brand-tint-soft focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15"
        >
          <PlusIcon className="size-[18px]" />
          Add another item
        </button>

        <p className="flex items-start gap-2.5 rounded-[12px] bg-brand-tint-soft px-3.5 py-3 text-[13.5px] font-medium leading-snug text-brand-dark lg:items-center lg:px-4 lg:text-[14px]">
          <span aria-hidden className="text-[15px] leading-none">
            📋
          </span>
          <span>Items above the company limit also need executive approval</span>
        </p>

        <Approvers steps={['Line Manager', 'HR']} />
      </form>

      <ConfirmDialog
        open={pendingItem !== null}
        title="Remove this item?"
        description={
          pendingItem === null
            ? ''
            : `${pendingItem.name.trim() || 'This item'} · ₦${(Number(pendingItem.cost) || 0).toLocaleString('en-US')}. Anything you typed in this entry is lost.`
        }
        confirmLabel="Remove item"
        cancelLabel="Keep it"
        onConfirm={() => {
          if (pendingRemove !== null) removeItem(pendingRemove);
          setPendingRemove(null);
        }}
        onClose={() => setPendingRemove(null)}
      />
    </RequestDialog>
  );
}
