import type { Metadata } from 'next';
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { HR_PEOPLE, hrPersonSlug } from '@/features/hr/data';
import { OffboardingView } from '@/features/hr/components/offboarding-view';

export const metadata: Metadata = { title: 'Offboarding' };

export default function OffboardingPage({ params }: { params: Promise<{ id: string }> }) {
 return (
  <Suspense fallback={<p className="text-sm text-muted">Loading offboarding…</p>}>
   <Offboarding params={params} />
  </Suspense>
 );
}

async function Offboarding({ params }: { params: Promise<{ id: string }> }) {
 const { id } = await params;
 const person = HR_PEOPLE.find((entry) => hrPersonSlug(entry.name) === id);

 if (!person) notFound();

 return <OffboardingView name={person.name} />;
}
