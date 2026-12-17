import type { Metadata } from 'next';
import { ModulePlaceholder } from '@/components/ui/card';

export const metadata: Metadata = { title: 'Documents' };

export default function DocumentsPage() {
  return (
    <ModulePlaceholder
      title="Documents"
      description="Offer letters, contracts, ID proofs and company policies."
      featurePath="src/features/documents"
    />
  );
}
