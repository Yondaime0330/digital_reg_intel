import { Metadata } from 'next';
import PublicAssessment from 'components/scorecard/public-assessment';

export const metadata: Metadata = {
  title: 'Create Compliance Scorecard - DigitalReg Intel',
  description: 'Create your compliance readiness scorecard without signing up',
};

export default function Page() {
  // Don't use Layout for public pages - it requires authentication
  return (
    <main className="w-full min-h-screen bg-third">
      <PublicAssessment />
    </main>
  );
}

