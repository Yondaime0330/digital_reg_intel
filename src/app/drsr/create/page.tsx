import { Metadata } from 'next';
import { Suspense } from 'react';
import Layout from 'components/Layout';
import DRSRForm from '@/components/drsr/DRSRForm';
import Loader from '@/components/ui/Loader';

export const metadata: Metadata = {
  title: 'Create DRSR - Digital Regulatory Supervision Record - DigitalReg Intel',
  description: 'Create your Digital Regulatory Supervision Record (DRSR) — Supervisory Intake',
};

export default function Page() {
  return (
    <Layout>
      <Suspense fallback={
        <div className="flex items-center justify-center min-h-screen">
          <Loader />
        </div>
      }>
        <DRSRForm />
      </Suspense>
    </Layout>
  );
}


