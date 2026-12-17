import type { Metadata } from 'next';
import { ModulePlaceholder } from '@/components/ui/card';

export const metadata: Metadata = { title: 'Recruitment' };

export default function RecruitmentPage() {
  return (
    <ModulePlaceholder
      title="Recruitment"
      description="Job openings, candidate pipeline and interview scheduling."
      featurePath="src/features/recruitment"
    />
  );
}
