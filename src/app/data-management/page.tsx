import { Metadata } from 'next';
import DataManagement from 'components/data-management';
import Layout from 'components/Layout';
import RoleGuard from 'components/common/RoleGuard';

export default function Page() {
  return (
    <Layout>
      <RoleGuard requiredRole="admin">
        <DataManagement />
      </RoleGuard>
    </Layout>
  );
}