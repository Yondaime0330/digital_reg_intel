import { Metadata } from 'next';
import Notifications from 'components/notifications';
import Layout from 'components/Layout'

export default function Page() {
  return  <Layout>
    <Notifications />
    </Layout>
}