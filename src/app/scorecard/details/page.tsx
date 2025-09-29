import { Metadata } from 'next';
import Details from 'components/scorecard/details';
import Layout from 'components/Layout'


export default function Page() {
    return <Layout>
        <Details />
    </Layout>
}