'use client';
// import Header from '../common/Header';
import HeroSection from './HeroSection';
import FeaturesSection from './FeaturesSection';
import AboutUsSection from './AboutUsSection';
import WhenTeamsUseSection from './WhenTeamsUseSection';
import TeamSection from './TeamSection';
import ComparisonSection from './ComparisonSection';
import PricingSection from './PricingSection';
import ROISection from './ROISection';
import FAQSection from './FAQSection';
import FooterSection from './FooterSection';
import InvestorSection from './InvestorSection';

import { Suspense } from 'react';
export default function HomePage() {
  return (
    <main className="w-full bg-main">
      <HeroSection />
      <AboutUsSection />
      <WhenTeamsUseSection />
      <TeamSection />
      <FeaturesSection />
      <ComparisonSection />
      <ROISection />
      <InvestorSection />
      <FAQSection />
      <FooterSection />
    </main>
  )
}