import { Metadata } from 'next';
import HomePage from 'components/home/HomePage';

export const metadata: Metadata = {
  title: 'Stay ahead of new digital regulations — before they disrupt your business',
  description:
    'Get 30-second summaries of regulatory changes that impact your revenue, fundraising, and product launches — with deadlines, risk levels, and next steps.',
  keywords:
    'regulatory intelligence, AI compliance, crypto regulation, DeFi compliance, blockchain regulatory, regulatory agent, compliance platform, regulatory insights, digital regulations',

  openGraph: {
    title: 'Stay ahead of new digital regulations — before they disrupt your business',
    description:
      'Get 30-second summaries of regulatory changes that impact your revenue, fundraising, and product launches — with deadlines, risk levels, and next steps.',
  },
};

export default function Page() {
  return <HomePage />;
}
