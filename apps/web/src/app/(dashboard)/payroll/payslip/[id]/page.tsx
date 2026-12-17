import type { Metadata } from 'next';
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { PayslipView } from '@/features/finance/components/payslip-view';
import { PAYROLL_EMPLOYEES, payrollEmployeeSlug } from '@/features/finance/payroll-data';

export const metadata: Metadata = { title: 'Payslip' };

export default function PayslipPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Loading payslip…</p>}>
      <PayslipDetail params={params} />
    </Suspense>
  );
}

async function PayslipDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const employee =
    PAYROLL_EMPLOYEES.find((entry) => payrollEmployeeSlug(entry.name) === id) ??
    PAYROLL_EMPLOYEES[0];

  if (!employee) notFound();

  return <PayslipView employee={employee} />;
}
