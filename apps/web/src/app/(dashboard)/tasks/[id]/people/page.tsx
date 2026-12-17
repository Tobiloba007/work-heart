import type { Metadata } from 'next';
import { BackButton } from '@/features/tasks/components/back-button';
import { PeopleList } from '@/features/tasks/components/people-list';

export const metadata: Metadata = { title: 'People on this task' };

export default function TaskPeoplePage() {
  return (
    <div className="mx-auto w-full max-w-[720px] px-5 pb-10 pt-5 sm:px-8 lg:py-9">
      <div className="flex animate-fade-up items-center gap-3">
        <BackButton />
        <h1 className="text-[24px] font-bold tracking-tight text-ink">People on this task</h1>
      </div>

      <PeopleList
 heading
 className="mt-5 animate-fade-up wh-delay-1 rounded-2xl border border-edge bg-surface p-5"
 />
    </div>
  );
}
