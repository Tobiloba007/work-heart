import type { ReactNode } from 'react';
import { DoodleBackdrop } from '@/components/brand/doodle-backdrop';
import { Logo } from '@/components/brand/logo';
import { LoginBackdrop } from '@/features/auth/components/login-backdrop';
import { TENANT_NAME } from '@/lib/tenant';

const HIGHLIGHTS = [
  {
    title: 'Clock in and out',
    body: 'One tap, from anywhere you work',
    path: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2',
  },
  {
    title: 'Requests and approvals',
    body: 'See exactly who still needs to sign off',
    path: 'M8 4h8v3H8zM6 5H4v16h16V5h-2M8 12h8M8 16h5',
  },
  {
    title: 'Calendar and tasks',
    body: 'Office days, remote days and leave at a glance',
    path: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M8 14h3v3H8z',
  },
];

//

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-surface lg:grid lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden bg-brand-tint px-12 py-10 lg:flex lg:flex-col lg:justify-between">
        <DoodleBackdrop />

        <div className="relative flex items-center gap-3">
          <Logo className="size-11" />
          <span className="text-lg font-semibold tracking-tight text-ink">{TENANT_NAME}</span>
        </div>

        <div className="relative max-w-xl py-10">
          <h2 className="text-[3.75rem] font-bold leading-[1.08] tracking-[-0.02em] text-ink">
            Your workday, all in
            <br />
            one place.
          </h2>
          <p className="mt-4 text-[17px] max-w-lg leading-relaxed">
            Clock in, plan your days, make requests and get answers without chasing anyone.
          </p>

          <ul className="mt-9 space-y-5">
            {HIGHLIGHTS.map(({ title, body, path }) => (
              <li key={title} className="flex items-center gap-4">
                <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-surface shadow-sm">
                  <svg
                    viewBox="0 0 24 24"
                    className="size-6.5 text-brand"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.7}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden
                  >
                    <path d={path} />
                  </svg>
                </span>
                <span className="pt-0.5">
                  <span className="block text-[17px] font-semibold text-ink">{title}</span>
                  <span className="mt-0.5 block text-[15px] text-muted">{body}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-sm text-muted">Powered by WorkHeart</p>
      </aside>

      <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden px-5 py-10 lg:min-h-0 lg:px-12">
        <LoginBackdrop />

        <div className="relative w-full max-w-[26rem]">
          <div className="mb-8 flex flex-col items-center gap-3 lg:hidden">
            <Logo className="size-14" />
            <span className="text-base font-semibold tracking-tight text-ink">{TENANT_NAME}</span>
          </div>

          {children}

          <p className="mt-10 text-center text-xs text-muted lg:hidden">Powered by WorkHeart</p>
        </div>
      </main>
    </div>
  );
}
