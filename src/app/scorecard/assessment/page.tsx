import { Metadata } from 'next';
import Assessment from 'components/scorecard/assessment';
import Layout from 'components/Layout'


export default function Page() {
    return <Layout>
        <Assessment />
    </Layout>
}