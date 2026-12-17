import type { Metadata } from 'next';
import { OnboardView } from '@/features/onboard/components/onboard-view';

export const metadata: Metadata = { title: 'Create your account' };

export default function OnboardPage() {
  return <OnboardView />;
}
