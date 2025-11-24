import { Metadata } from 'next';
import ScorecardHistory from 'components/scorecard-history';
import Layout from 'components/Layout';
import RoleGuard from 'components/common/RoleGuard';

export const metadata: Metadata = {
  title: 'Scorecard History - Admin',
  description: 'View all scorecard history for registered and unregistered users',
};

export default function Page() {
  return (
    <Layout>
      <RoleGuard requiredRole="admin">
        <ScorecardHistory />
      </RoleGuard>
    </Layout>
  );
}

