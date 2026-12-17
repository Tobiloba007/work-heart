'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  AssistantIcon,
  BellIcon,
  ChevronRightIcon,
  SearchIcon,
  SendIcon,
} from '@/components/ui/icons';
import { PageContainer } from '@/components/ui/page-container';
import { cn } from '@/lib/utils';
import {
  answerFor,
  buildSeedMessages,
  GOOD_TO_KNOW,
  MOBILE_CHIPS,
  TRY_ASKING,
  type ChatMessage,
} from '../data';

const UNREAD_NOTIFICATIONS = 3;
const THINKING_MS = 850;

export function AssistantView({ firstName }: { firstName: string }) {
  const seed = buildSeedMessages(firstName);
  const [messages, setMessages] = useState<ChatMessage[]>(seed);
  const [draft, setDraft] = useState('');
  const [pending, setPending] = useState<string | null>(null);

  const nextId = useRef(seed.length + 1);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Answer the pending question after a beat, so the typing dots read as work.
  useEffect(() => {
    if (pending === null) return;

    const timer = setTimeout(() => {
      const answer = answerFor(pending);
      setMessages((current) => [
        ...current,
        { id: nextId.current, role: 'assistant', text: answer.text, source: answer.source },
      ]);
      nextId.current += 1;
      setPending(null);
    }, THINKING_MS);

    return () => clearTimeout(timer);
  }, [pending]);

  useEffect(() => {
    const list = scrollRef.current;
    if (!list) return;

    list.scrollTo({ top: list.scrollHeight, behavior: 'smooth' });
  }, [messages, pending]);

  function ask(question: string) {
    const text = question.trim();
    if (text.length === 0 || pending !== null) return;

    setMessages((current) => [...current, { id: nextId.current, role: 'user', text }]);
    nextId.current += 1;
    setDraft('');
    setPending(text);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    ask(draft);
  }

  return (
    <PageContainer>
      <header className="hidden items-center justify-between gap-5 lg:flex">
        <h1 className="text-[35px] font-bold leading-tight tracking-[-0.02em] text-ink">
          WorkHeart AI
        </h1>

        <div className="flex shrink-0 items-center gap-3">
          <div className="relative">
            <SearchIcon className="pointer-events-none absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-muted" />
            <input
              type="search"
              placeholder="Search"
              aria-label="Search"
              className="h-12 w-[320px] rounded-full border border-line bg-surface pl-11 pr-4 text-[15px] text-ink outline-none transition placeholder:text-muted focus:border-brand focus:ring-4 focus:ring-brand/10"
            />
          </div>

          <button
            type="button"
            aria-label={`Notifications, ${UNREAD_NOTIFICATIONS} unread`}
            className="relative grid size-11 shrink-0 place-items-center rounded-xl border border-edge bg-surface text-ink transition hover:bg-page focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15"
          >
            <BellIcon className="size-[19px]" />
            <span className="absolute -right-1.5 -top-1.5 grid size-[22px] place-items-center rounded-full bg-danger-ink text-[11px] font-bold text-white ring-2 ring-page">
              {UNREAD_NOTIFICATIONS}
            </span>
          </button>
        </div>
      </header>

      <div className="lg:mt-6 lg:grid lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start lg:gap-7">
        {/* Below `lg` the chat owns the screen and sits right above the tab bar,
            the way the phone mock shows it; above it, it becomes a card. */}
        <section className="fixed inset-x-0 bottom-[calc(3.8rem+env(safe-area-inset-bottom))] top-0 z-10 flex flex-col bg-surface lg:static lg:z-auto lg:h-[calc(100dvh-9.5rem)] lg:rounded-[18px] lg:border lg:border-edge">
          <header className="flex items-center gap-3 px-5 py-4 lg:border-b lg:border-hairline lg:px-6">
            <span className="grid size-11 shrink-0 place-items-center rounded-[14px] bg-brand-tint text-brand-dark">
              <AssistantIcon className="size-[21px]" />
            </span>

            <div className="min-w-0">
              <p className="truncate text-[17px] font-bold tracking-[-0.01em] text-ink">
                WorkHeart AI
              </p>
              <p className="truncate text-[13.5px] text-muted">Ask about policies, leave and more</p>
            </div>
          </header>

          <div
            ref={scrollRef}
            aria-live="polite"
            className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-5 py-4 lg:px-6 lg:py-5"
          >
            {messages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  'flex animate-fade-up',
                  message.role === 'user' ? 'justify-end' : 'justify-start',
                )}
              >
                <div
                  className={cn(
                    'max-w-[85%] rounded-[14px] px-4 py-3.5 text-[15px] leading-relaxed lg:max-w-[74%]',
                    message.role === 'user'
                      ? 'bg-ink font-semibold text-white'
                      : 'bg-page text-ink',
                  )}
                >
                  <p>{message.text}</p>

                  {message.source ? (
                    <p className="mt-2.5 text-[13px] font-semibold text-brand">
                      Source: {message.source}
                    </p>
                  ) : null}
                </div>
              </div>
            ))}

            {pending !== null ? (
              <div className="flex animate-fade-up justify-start">
                <div
                  role="status"
                  aria-label="WorkHeart AI is typing"
                  className="flex items-center gap-1.5 rounded-[14px] bg-page px-4 py-4"
                >
                  <span className="size-2 animate-dot rounded-full bg-ink/45" />
                  <span className="size-2 animate-dot rounded-full bg-ink/45 [animation-delay:140ms]" />
                  <span className="size-2 animate-dot rounded-full bg-ink/45 [animation-delay:280ms]" />
                </div>
              </div>
            ) : null}
          </div>

          <div className="shrink-0 px-5 pb-4 pt-2 lg:border-t lg:border-hairline lg:px-6 lg:py-4">
            <div className="-mx-1 mb-3 flex gap-2 overflow-x-auto px-1 pb-0.5 lg:hidden">
              {MOBILE_CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => ask(chip)}
                  className="shrink-0 rounded-full border border-brand/40 px-4 py-2 text-[14px] font-semibold text-brand-dark transition hover:border-brand hover:bg-brand-tint-soft focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15"
                >
                  {chip}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="flex items-center gap-3">
              <input
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder="Ask about policies"
                aria-label="Ask about policies"
                className="h-[52px] min-w-0 flex-1 rounded-[12px] border border-edge bg-surface px-4 text-[15px] text-ink outline-none transition placeholder:text-muted focus:border-brand focus:ring-4 focus:ring-brand/10"
              />

              <button
                type="submit"
                disabled={draft.trim().length === 0}
                className="flex h-[52px] shrink-0 items-center gap-2 rounded-[12px] bg-brand px-6 text-[15px] font-semibold text-white transition hover:bg-brand-hover active:scale-[0.99] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/25 disabled:pointer-events-none disabled:opacity-40"
              >
                Send
                <SendIcon className="hidden size-[17px] lg:block" />
              </button>
            </form>
          </div>
        </section>

        <aside className="hidden lg:block lg:space-y-5">
          <div className="animate-fade-up rounded-[18px] border border-edge bg-surface p-5">
            <h2 className="text-[17px] font-bold tracking-[-0.01em] text-ink">Try asking</h2>

            <ul className="mt-4 space-y-2.5">
              {TRY_ASKING.map((question) => (
                <li key={question}>
                  <button
                    type="button"
                    onClick={() => ask(question)}
                    className="flex w-full items-center justify-between gap-3 rounded-[12px] border border-edge bg-surface px-4 py-3.5 text-left text-[14.5px] font-semibold text-ink transition hover:border-brand/40 hover:bg-brand-tint-soft focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15"
                  >
                    {question}
                    <ChevronRightIcon className="size-4 shrink-0 text-muted" />
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="animate-fade-up wh-delay-1 rounded-[18px] bg-brand-tint-soft px-5 py-5">
            <h2 className="text-[15px] font-bold text-brand-dark">Good to know</h2>
            <p className="mt-2 text-[14px] leading-relaxed text-ink/70">{GOOD_TO_KNOW}</p>
          </div>
        </aside>
      </div>
    </PageContainer>
  );
}
