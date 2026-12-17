'use client';

import { useSession } from '@/features/auth/components/session-provider';
import { ProfileView } from '@/features/profile/components/profile-view';

export default function ProfilePage() {
  const { me, isLoading } = useSession();

  if (isLoading) {
    return (
      <div className="px-4 py-6 motion-safe:animate-pulse lg:px-8" aria-hidden>
        <div className="h-9 w-40 rounded-lg bg-[#ececea]" />
        <div className="mt-6 h-[280px] rounded-[20px] bg-[#ececea]" />
      </div>
    );
  }

  if (!me) return null;

  return <ProfileView user={me.user} />;
}
