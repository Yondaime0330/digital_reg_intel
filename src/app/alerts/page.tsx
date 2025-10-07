import { Metadata } from 'next';
import Alerts from 'components/alerts';
import Layout from 'components/Layout'

export default function Page() {
  return <Layout>
    <Alerts />
  </Layout>
}