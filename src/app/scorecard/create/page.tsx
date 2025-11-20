import { Metadata } from 'next';
import { Suspense } from 'react';
import PublicAssessment from 'components/scorecard/public-assessment';
import Loader from '@/components/ui/Loader';

export const metadata: Metadata = {
  title: 'Create Compliance Scorecard - DigitalReg Intel',
  description: 'Create your compliance readiness scorecard without signing up',
};

export default function Page() {
  // Don't use Layout for public pages - it requires authentication
  return (
    <main className="w-full min-h-screen bg-third">
      <Suspense fallback={
        <div className="flex items-center justify-center min-h-screen">
          <Loader />
        </div>
      }>
        <PublicAssessment />
      </Suspense>
    </main>
  );
}

