import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ReviewRequestView } from '@/features/requests/components/review-request-view';

export const metadata: Metadata = { title: 'Review request' };

export default function ReviewRequestPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Loading request…</p>}>
      <ReviewRequest params={params} />
    </Suspense>
  );
}

async function ReviewRequest({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ReviewRequestView id={id} />;
}
