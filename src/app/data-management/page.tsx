import { Metadata } from 'next';
import DataManagement from 'components/data-management';
import Layout from 'components/Layout'

export default function Page() {
  return <Layout>
    <DataManagement />
  </Layout>
}