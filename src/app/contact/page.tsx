import { Metadata } from 'next';
import Contact from 'components/contact';
import Layout from 'components/Layout'

export default function Page() {
  return <Layout>
    <Contact />
  </Layout>
}