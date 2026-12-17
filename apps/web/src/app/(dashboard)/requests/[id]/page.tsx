'use client';

import { Suspense } from 'react';
import { useParams } from 'next/navigation';
import { ReviewRequestView } from '@/features/requests/components/review-request-view';

export default function ReviewRequestPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Loading request…</p>}>
      <ReviewRequest />
    </Suspense>
  );
}

function ReviewRequest() {
  const params = useParams<{ id: string }>();
  return <ReviewRequestView id={params.id} />;
}
