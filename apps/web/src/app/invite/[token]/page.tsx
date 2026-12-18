import type { Metadata } from 'next';
import { Suspense } from 'react';
import { AcceptInviteView } from '@/features/invite/components/accept-invite-view';

export const metadata: Metadata = { title: 'Accept your invitation' };

export default function AcceptInvitePage({ params }: { params: Promise<{ token: string }> }) {
return (
<Suspense fallback={<p className="text-sm text-muted">Loading invitation…</p>}>
<InviteDetail params={params} />
</Suspense>
);
}

async function InviteDetail({ params }: { params: Promise<{ token: string }> }) {
const { token } = await params;
return <AcceptInviteView token={token} />;
}
