import { Metadata } from 'next';
import HomePage from 'components/home/HomePage';

export const metadata: Metadata = {
  title: 'Compliance Answers in 60 Seconds | AI Act, MiCA, SEC Rules | DigitalRegIntel',
  description:
    'Answer investor DDQs and enterprise RFPs instantly. Get cited compliance answers for AI Act, MiCA, SEC digital-asset rules in under 60 seconds. Free scorecard, no card required.',
  keywords:
    'AI Act compliance, MiCA compliance, SEC digital asset rules, compliance answers, investor DDQ, RFP compliance, regulatory intelligence, AI compliance, crypto regulation, DeFi compliance, blockchain regulatory, compliance platform',

  openGraph: {
    title: 'Compliance Answers in 60 Seconds | AI Act, MiCA, SEC Rules',
    description:
      'Stop Googling compliance questions. Get cited answers for investor DDQs and enterprise RFPs instantly. Free compliance scorecard in 60 seconds.',
    type: 'website',
    url: 'https://digitalregintel.com',
    images: [
      {
        url: 'https://digitalregintel.com/images/og-compliance-scorecard.png',
        width: 1200,
        height: 630,
        alt: 'DigitalRegIntel Compliance Scorecard',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Compliance Answers in 60 Seconds | AI Act, MiCA, SEC Rules',
    description:
      'Stop Googling compliance questions. Get cited answers for investor DDQs and enterprise RFPs instantly. Free scorecard.',
    images: ['https://digitalregintel.com/images/og-compliance-scorecard.png'],
  },
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: 'https://digitalregintel.com',
  },
};

export default function Page() {
  return <HomePage />;
}
