import type { Metadata } from 'next';
import { ModulePlaceholder } from '@/components/ui/card';

export const metadata: Metadata = { title: 'Settings' };

export default function SettingsPage() {
  return (
    <ModulePlaceholder
      title="Settings"
      description="Departments, designations, leave policies, roles and permissions."
      featurePath="src/features/settings"
    />
  );
}
