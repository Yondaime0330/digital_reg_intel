import { Metadata } from 'next';
import StreamingReport from 'components/scorecard/streaming-report';
import Layout from 'components/Layout';

export const metadata: Metadata = {
  title: 'Compliance Scorecard Report',
  description: 'View your compliance readiness scorecard report',
};

export default function Page() {
  return (
    <Layout>
      <StreamingReport />
    </Layout>
  );
}
