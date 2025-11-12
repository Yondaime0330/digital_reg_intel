import { Metadata } from 'next';
import PublicScorecardView from '@/components/scorecard/public-view';
import PublicLayout from '@/components/PublicLayout';

export const metadata: Metadata = {
  title: 'Compliance Readiness Scorecard - DigitalRegIntel',
  description: 'View compliance readiness scorecard',
};

export default function Page() {
  return (
    <PublicLayout>
      <PublicScorecardView />
    </PublicLayout>
  );
}

