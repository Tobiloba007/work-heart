import type { Metadata } from 'next';
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { EmployeeRecordView } from '@/features/hr/components/employee-record-view';
import { HR_PEOPLE, hrPersonSlug } from '@/features/hr/data';

export const metadata: Metadata = { title: 'Employee record' };

export default function EmployeeDetailPage({ params }: { params: Promise<{ id: string }> }) {
 return (
  <Suspense fallback={<p className="text-sm text-muted">Loading employee record…</p>}>
   <EmployeeDetail params={params} />
  </Suspense>
 );
}

async function EmployeeDetail({ params }: { params: Promise<{ id: string }> }) {
 const { id } = await params;
 const slug = id === 'demo' ? hrPersonSlug(HR_PEOPLE[0].name) : id;
 const person = HR_PEOPLE.find((entry) => hrPersonSlug(entry.name) === slug);

 if (!person) notFound();

 return <EmployeeRecordView name={person.name} />;
}
