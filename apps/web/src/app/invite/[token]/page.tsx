import type { Metadata } from 'next';
import { AcceptInviteView } from '@/features/invite/components/accept-invite-view';

export const metadata: Metadata = { title: 'Accept your invitation' };

export default async function AcceptInvitePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  return <AcceptInviteView token={token} />;
}
