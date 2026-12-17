'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Logo } from '@/components/brand/logo';
import { Avatar } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { useSession } from '@/features/auth/components/session-provider';
import { navFor } from './nav';

// Desktop rail. PRD §5.2 owns the per-role item list; the API returns it.
export function Sidebar() {
  const pathname = usePathname();
  const { me } = useSession();
  const NAV = navFor(me?.nav, me?.roles);
  const tenantName = me?.tenant.name ?? 'WorkHeart';
  const user = me?.user;

  return (
    <aside className="sticky top-0 hidden h-dvh w-[76px] shrink-0 flex-col border-r border-edge bg-surface px-3 py-5 lg:flex xl:w-[248px] xl:px-4">
      <Link
        href="/overview"
        aria-label={`${tenantName} home`}
        className="flex items-center justify-center gap-2.5 py-1 xl:justify-start xl:px-1.5"
      >
        <Logo className="size-10 shrink-0" />
        <span className="hidden text-[15px] font-semibold tracking-tight text-ink xl:block">
          {tenantName}
        </span>
      </Link>

      <nav className="mt-8 flex-1">
        <ul className="space-y-1">
          {NAV.map(({ href, label, Icon, dot }) => {
            const active = pathname === href || pathname.startsWith(`${href}/`);

            return (
              <li key={href} className="relative">
                <Link
                  href={href}
                  aria-current={active ? 'page' : undefined}
                  aria-label={label}
                  className={cn(
                    'group relative flex items-center justify-center gap-3 rounded-xl p-3 text-[15px] transition-all duration-200 active:scale-[0.99] xl:justify-start xl:px-3 xl:py-2.5',
                    active
                      ? 'bg-brand-tint font-semibold text-brand'
                      : 'text-ink/75 hover:bg-page hover:text-ink',
                  )}
                >
                  <span className="relative shrink-0">
                    <Icon
                      className={cn(
                        'size-[19px] transition-transform duration-200 group-hover:scale-110',
                        active ? 'text-brand' : 'text-muted',
                      )}
                    />
                    {dot ? (
                      <span
                        aria-hidden
                        className="absolute -right-0.5 -top-0.5 size-2 rounded-full bg-brand ring-2 ring-surface xl:hidden"
                      />
                    ) : null}
                  </span>

                  <span className="hidden flex-1 xl:block">{label}</span>

                  {dot ? (
                    <span
                      aria-hidden
                      className="hidden size-2 rounded-full bg-brand xl:block"
                    />
                  ) : null}

                  <span
                    aria-hidden
                    className="pointer-events-none absolute left-[calc(100%+12px)] top-1/2 z-30 -translate-y-1/2 whitespace-nowrap rounded-[10px] bg-ink px-2.5 py-1.5 text-[12.5px] font-semibold text-white opacity-0 shadow-[0_8px_24px_rgba(16,24,40,0.24)] transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 xl:hidden"
                  >
                    {label}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="rounded-2xl border border-line p-1.5 xl:px-3 xl:py-2.5">
        <div className="flex items-center justify-center gap-2.5 xl:justify-start">
          <Avatar name={user ? `${user.firstName} ${user.lastName}` : 'You'} size="md" />
          <div className="hidden min-w-0 leading-tight xl:block">
            <p className="truncate text-sm font-semibold text-ink">
              {user ? `${user.firstName} ${user.lastName}` : 'Loading…'}
            </p>
            <p className="truncate text-xs text-muted">{user?.jobTitle ?? ''}</p>
          </div>
        </div>
      </div>

      <p className="mt-4 hidden px-1.5 text-xs text-muted xl:block">Powered by WorkHeart</p>
    </aside>
  );
}
