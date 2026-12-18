import type { Metadata } from 'next';
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { PayoutDetailView } from '@/features/payouts/components/payout-detail-view';
import { PAYOUT_CLAIMS, payoutClaimSlug } from '@/features/payouts/data';

export const metadata: Metadata = { title: 'Verify and pay' };

export default function PayoutDetailPage({ params }: { params: Promise<{ id: string }> }) {
return (
<Suspense fallback={<p className="text-sm text-muted">Loading claim…</p>}>
<PayoutDetail params={params} />
</Suspense>
);
}

async function PayoutDetail({ params }: { params: Promise<{ id: string }> }) {
const { id } = await params;
const claim = PAYOUT_CLAIMS.find((entry) => payoutClaimSlug(entry.name) === id);

if (!claim) notFound();

return <PayoutDetailView claim={claim} />;
}
