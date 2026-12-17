import type { Metadata } from 'next';
import { ModulePlaceholder } from '@/components/ui/card';

export const metadata: Metadata = { title: 'Leave' };

export default function LeavePage() {
  return (
    <ModulePlaceholder
      title="Leave"
      description="Leave balances, requests, approvals and the holiday calendar."
      featurePath="src/features/leave"
    />
  );
}
