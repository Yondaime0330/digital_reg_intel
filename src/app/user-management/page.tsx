import { Metadata } from 'next';
import UserMangement from 'components/UserManagement';
import Layout from 'components/Layout';
import RoleGuard from 'components/common/RoleGuard';

export default function Page() {
  return (
    <Layout>
      <RoleGuard requiredRole="admin">
        <UserMangement />
      </RoleGuard>
    </Layout>
  );
}