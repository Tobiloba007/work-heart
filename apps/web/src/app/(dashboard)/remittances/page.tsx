import type { Metadata } from 'next';
import { RemittancesView } from '@/features/remittances/components/remittances-view';

export const metadata: Metadata = { title: 'Remittances' };

export default function RemittancesPage() {
  return <RemittancesView />;
}
