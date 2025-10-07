import { Metadata } from 'next';
import Search from 'components/search';
import Layout from 'components/Layout'

export default function Page() {
  return <Layout>
    <Search />
  </Layout>
}