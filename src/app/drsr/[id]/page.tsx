import { Metadata } from 'next';
import { Suspense } from 'react';
import Layout from 'components/Layout';
import DRSRView from '@/components/drsr/DRSRView';
import Loader from '@/components/ui/Loader';

export const metadata: Metadata = {
  title: 'View DRSR - Digital Regulatory Supervision Record - DigitalReg Intel',
  description: 'View your Digital Regulatory Supervision Record (DRSR) details',
};

export default function Page({
  params,
}: {
  params: { id: string };
}) {
  return (
    <Layout>
      <Suspense fallback={
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader />
        </div>
      }>
        <DRSRView drsrId={params.id} />
      </Suspense>
    </Layout>
  );
}

