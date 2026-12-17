'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useSession } from '@/features/auth/components/session-provider';
import { navFor } from './nav';

// Bottom tabs below the 768px breakpoint (PRD §10.2).
export function TabBar() {
  const pathname = usePathname();
  const { me } = useSession();
  const TABS = navFor(me?.nav, me?.roles).filter((entry) => !entry.desktopOnly);

  if (TABS.length === 0) return null;

  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-edge bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
      <ul className="mx-auto flex max-w-lg">
        {TABS.map(({ href, label, Icon, dot, badge }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);

          return (
            <li key={href} className="relative flex-1">
              <span
                aria-hidden
                className={cn(
                  'absolute left-1/2 top-0 h-0.5 w-7 -translate-x-1/2 rounded-full bg-brand transition-all duration-300',
                  active ? 'scale-x-100 opacity-100' : 'scale-x-50 opacity-0',
                )}
              />
              <Link
                href={href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition-colors duration-200 active:scale-95',
                  active ? 'text-brand' : 'text-muted',
                )}
              >
                <span className="relative">
                  <Icon
                    className={cn(
                      'size-[22px] transition-transform duration-200',
                      active && 'scale-110',
                    )}
                  />
                  {badge ? (
                    <span
                      className="absolute -right-2 -top-1.5 grid h-[18px] min-w-[18px] animate-pop place-items-center rounded-full bg-danger-ink px-1 text-[10px] font-bold leading-none text-white ring-2 ring-surface"
                      aria-label={`${badge} waiting`}
                    >
                      {badge}
                    </span>
                  ) : dot ? (
                    <span className="absolute -right-0.5 -top-0.5 size-2 rounded-full bg-brand ring-2 ring-surface" />
                  ) : null}
                </span>
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
