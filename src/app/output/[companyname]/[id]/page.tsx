import { Metadata } from 'next';
import PublicScorecardView from '@/components/scorecard/public-view';

export const metadata: Metadata = {
  title: 'Compliance Readiness Scorecard - DigitalRegIntel',
  description: 'View compliance readiness scorecard',
};

export default function Page() {
  return <PublicScorecardView />;
}

