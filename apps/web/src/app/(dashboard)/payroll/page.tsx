import type { Metadata } from 'next';
import { PayrollView } from '@/features/finance/components/payroll-view';

export const metadata: Metadata = { title: 'Payroll' };

export default function PayrollPage() {
  return <PayrollView />;
}
