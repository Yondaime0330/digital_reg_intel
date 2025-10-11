import { Metadata } from 'next';
import UserMangement from 'components/UserManagement';
import Layout from 'components/Layout'

export default function Page() {
  return <Layout>
    <UserMangement />
  </Layout>
}