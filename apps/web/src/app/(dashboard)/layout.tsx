import { Suspense, type ReactNode } from 'react';
import { Sidebar } from '@/components/layout/sidebar';
import { TabBar } from '@/components/layout/tab-bar';
import { SessionProvider } from '@/features/auth/components/session-provider';

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <SessionProvider>
      <div className="min-h-dvh bg-surface lg:flex lg:bg-page">
        <Suspense fallback={null}>
          <Sidebar />
        </Suspense>
        <main className="min-w-0 flex-1 pb-24 lg:pb-0">{children}</main>
        <Suspense fallback={null}>
          <TabBar />
        </Suspense>
      </div>
    </SessionProvider>
  );
}
