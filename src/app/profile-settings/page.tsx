import { Metadata } from 'next';
import ProfileSettingsPage from 'components/profile-settings/ProfileSettingsPage';
import Layout from 'components/Layout'

export const metadata: Metadata = {
  title: 'Profile & Settings - Manage Your Account Details',
  description: 'Manage your DigitalRegintel account profile details, focus areas, jurisdictional preferences, and regulatory intelligence settings for AI, Crypto, DeFi, and Blockchain compliance.',
  keywords: 'profile settings, account management, regulatory preferences, focus areas, jurisdictions, AI compliance, crypto regulation, DeFi compliance, blockchain regulatory',
  
  openGraph: {
    title: 'Profile & Settings - Manage Your Account Details',
    description: 'Customize your regulatory intelligence experience. Set focus areas, jurisdictional preferences, and manage account details for personalized compliance insights.',
  }
}

export default function Page() {
  return  <Layout>
    <ProfileSettingsPage />
    </Layout>
}