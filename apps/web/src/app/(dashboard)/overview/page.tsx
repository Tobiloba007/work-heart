'use client';

import { Logo } from '@/components/brand/logo';
import { BellIcon, SearchIcon } from '@/components/ui/icons';
import { PageContainer } from '@/components/ui/page-container';
import { useSession } from '@/features/auth/components/session-provider';
import { ApprovalsCard } from '@/features/overview/components/approvals-card';
import { BirthdayCard } from '@/features/overview/components/birthday-card';
import { ClockCard } from '@/features/overview/components/clock-card';
import { NoticeBanner } from '@/features/overview/components/notice-banner';
import { NotificationsCard } from '@/features/overview/components/notifications-card';
import { ProfileProgress } from '@/features/overview/components/profile-progress';
import { TasksCard } from '@/features/overview/components/tasks-card';
import { TeamTodayCard } from '@/features/overview/components/team-today-card';
import { WeekCard } from '@/features/overview/components/week-card';
import { useHome } from '@/features/overview/hooks/use-home';
import { HrHomeView } from '@/features/hr/components/hr-home-view';

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function NotificationBell({ unread }: { unread: number }) {
  return (
    <button
      type="button"
      aria-label={unread > 0 ? `Notifications, ${unread} unread` : 'Notifications'}
      className="relative grid size-11 shrink-0 place-items-center rounded-xl border border-edge bg-surface text-ink transition hover:bg-page focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15"
    >
      <BellIcon className="size-[19px]" />
      {unread > 0 ? (
        <span className="absolute -right-1.5 -top-1.5 grid size-[22px] place-items-center rounded-full bg-danger-ink text-[11px] font-bold text-white ring-2 ring-page">
          {unread}
        </span>
      ) : null}
    </button>
  );
}

function OverviewSkeleton() {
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

export default function OverviewPage() {
  const { me, isLoading } = useSession();
  const home = useHome();

  if (isLoading) return <OverviewSkeleton />;
  if (!me) return null;

  const { user, tenant, roles, completeness } = me;
  const cards = home.data?.cards;
  const isLineManager = roles.includes('line_manager');
  const unread = cards?.notifications.unread ?? 0;

  if (roles.includes('hr_manager')) {
    return <HrHomeView firstName={user.firstName} cards={cards} />;
  }

  return (
    <PageContainer>
      <div className="flex items-center justify-between gap-3 lg:hidden">
        <div className="flex min-w-0 items-center gap-2.5">
          <Logo className="size-9" />
          <span className="truncate text-[15px] font-semibold tracking-tight text-ink">
            {tenant.name}
          </span>
        </div>
        <NotificationBell unread={unread} />
      </div>

      <header className="mt-4 flex items-start justify-between gap-4 lg:mt-0">
        <div className="min-w-0">
          <h1 className="text-[26px] font-bold leading-tight tracking-[-0.02em] text-ink sm:text-[31px] lg:text-[35px]">
            {greeting()}, {user.firstName}
          </h1>
          <p className="mt-1 text-sm text-muted lg:hidden">
            {user.jobTitle ?? 'Team member'}
          </p>
        </div>

        <div className="hidden shrink-0 items-center gap-3 lg:flex">
          <div className="relative">
            <SearchIcon className="pointer-events-none absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-muted" />
            <input
              type="search"
              placeholder="Search"
              aria-label="Search"
              className="h-12 w-[320px] rounded-full border border-line bg-surface pl-11 pr-4 text-[15px] text-ink outline-none transition placeholder:text-muted focus:border-brand focus:ring-4 focus:ring-brand/10"
            />
          </div>
          <NotificationBell unread={unread} />
        </div>
      </header>

      <NoticeBanner className="mt-4 animate-fade-up lg:mt-5" notices={cards?.notices} />

      {isLineManager ? (
        /*
         * Manager home. Mobile order: approvals, team, clock, profile, alerts,
         * birthday (tasks and the week are desktop-only). Desktop splits into
         * the working queue on the left and the team/sidebar cards on the right.
         */
        <div className="mt-5 flex flex-col gap-5 lg:mt-6 lg:grid lg:grid-cols-[minmax(0,1fr)_404px] lg:items-start lg:gap-7">
          <div className="contents lg:block lg:space-y-7">
            <ApprovalsCard className="order-1 animate-fade-up" items={cards?.approvals?.items} />
            <ClockCard
              className="order-3 max-lg:mt-5 animate-fade-up wh-delay-2"
              events={cards?.clock.events}
              clockedIn={cards?.clock.clockedIn}
              streak={cards?.clock.streak}
            />
            <TasksCard
              className="order-7 hidden animate-fade-up wh-delay-4 lg:block"
              tasks={cards?.tasks}
            />
          </div>

          <div className="contents lg:block lg:space-y-6">
            <TeamTodayCard
              className="order-2 max-lg:mt-5 animate-fade-up wh-delay-1"
              members={cards?.team?.members}
              onLeave={cards?.team?.onLeave}
            />
            <WeekCard className="order-2 hidden animate-fade-up wh-delay-2 lg:block" />
            <ProfileProgress
              className="order-4 max-lg:mt-5 animate-fade-up wh-delay-3 lg:hidden"
              completeness={completeness}
            />
            <NotificationsCard className="order-5 max-lg:mt-5 animate-fade-up wh-delay-3" />
            <BirthdayCard
              className="order-6 max-lg:mt-5 animate-fade-up wh-delay-4"
              celebrations={cards?.celebrations}
            />
          </div>
        </div>
      ) : (
        <div className="mt-5 flex flex-col gap-5 lg:mt-6 lg:grid lg:grid-cols-[minmax(0,1fr)_404px] lg:items-start lg:gap-7">
          <div className="contents lg:block lg:space-y-7">
            <ClockCard
              className="order-1 animate-fade-up wh-delay-1"
              events={cards?.clock.events}
              clockedIn={cards?.clock.clockedIn}
              streak={cards?.clock.streak}
            />
            <TasksCard className="order-5 max-lg:mt-5 animate-fade-up wh-delay-4" tasks={cards?.tasks} />
            <NotificationsCard className="order-3 max-lg:mt-5 animate-fade-up wh-delay-3" />
          </div>

          <div className="contents lg:block lg:space-y-6">
            <WeekCard className="order-2 hidden animate-fade-up wh-delay-2 lg:block" />
            <ProfileProgress
              className="order-2 max-lg:mt-5 animate-fade-up wh-delay-2"
              completeness={completeness}
            />
            <BirthdayCard
              className="order-4 max-lg:mt-5 animate-fade-up wh-delay-3"
              celebrations={cards?.celebrations}
            />
          </div>
        </div>
      )}
    </PageContainer>
  );
}
