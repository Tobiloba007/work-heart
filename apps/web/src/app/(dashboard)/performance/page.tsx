import type { Metadata } from 'next';
import { ModulePlaceholder } from '@/components/ui/card';

export const metadata: Metadata = { title: 'Performance' };

export default function PerformancePage() {
  return (
    <ModulePlaceholder
      title="Performance"
      description="Goals, review cycles, self-assessments and manager feedback."
      featurePath="src/features/performance"
    />
  );
}
