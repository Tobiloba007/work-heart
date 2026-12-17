import { Suspense, type ReactNode } from 'react';
import { PageContainer } from '@/components/ui/page-container';
import type { DemoUser } from '@/lib/demo-session';
import { getDemoUser } from '@/lib/demo-user';

/**
 * Reads the demo session inside a Suspense boundary. With Cache Components
 * enabled, request-time reads must stream in rather than block prerendering.
 */
export function DemoUserBoundary({
 children,
 fallback = null,
}: {
 children: (user: DemoUser) => ReactNode;
 fallback?: ReactNode;
}) {
  return (
    <Suspense fallback={fallback}>
      <DemoUserContent>{children}</DemoUserContent>
    </Suspense>
  );
}

async function DemoUserContent({ children }: { children: (user: DemoUser) => ReactNode }) {
  const user = await getDemoUser();
  return <>{children(user)}</>;
}

export function DemoUserFallback() {
  return (
    <PageContainer>
      <div className="motion-safe:animate-pulse" aria-hidden>
        <div className="h-9 w-40 rounded-lg bg-[#ececea] lg:h-10 lg:w-52" />
        <div className="mt-6 h-11 rounded-xl bg-[#ececea] lg:mt-7 lg:max-w-[420px]" />
        <div className="mt-4 h-[280px] rounded-[20px] bg-[#ececea] lg:mt-6" />
      </div>
      <span className="sr-only">Loading…</span>
    </PageContainer>
  );
}
