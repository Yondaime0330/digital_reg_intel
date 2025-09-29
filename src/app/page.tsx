import { Metadata } from 'next';
 import HomePage from 'components/home/HomePage';

export const metadata: Metadata = {
  title: 'Make Regulatory Insight Your Unfair Advantage - DigitalRegintel',
  description: 'Transform regulatory intelligence into competitive advantage with AI-powered insights for AI, Crypto, DeFi compliance. Get instant business impact analysis, real-time alerts, and regulatory intelligence from 34+ global agencies.',
  keywords: 'regulatory intelligence, AI compliance, crypto regulation, DeFi compliance, blockchain regulatory, regulatory agent, compliance platform, regulatory insights, digital regulations',
  
  openGraph: {
    title: 'Make Regulatory Insight Your Unfair Advantage - DigitalRegintel',
    description: 'AI-powered regulatory intelligence platform providing instant compliance insights for digital companies. Monitor 34+ global agencies in real-time.',
  }
}

export default function Page() {
  return <HomePage />
}