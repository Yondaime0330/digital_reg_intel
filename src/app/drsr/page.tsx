import { Metadata } from 'next';
import Layout from 'components/Layout';
import DRSRList from '@/components/drsr/DRSRList';

export const metadata: Metadata = {
  title: 'DRSR - Digital Regulatory Supervision Records - DigitalReg Intel',
  description: 'View and manage your Digital Regulatory Supervision Records (DRSR)',
};

export default function Page() {
  return (
    <Layout>
      <DRSRList />
    </Layout>
  );
}


