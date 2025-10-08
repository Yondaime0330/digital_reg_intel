'use client';
// import Header from '../common/Header';
import HeroSection from './HeroSection';
import FeaturesSection from './FeaturesSection';
import AboutUsSection from './AboutUsSection';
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
      {/* <Header /> */}
      <HeroSection />
      <TeamSection />
      <FeaturesSection />
      <ROISection />
      <InvestorSection />
      {/* <ComparisonSection />
      <PricingSection /> */}
      <FAQSection />
      <AboutUsSection />
      <FooterSection />
    </main>
  )
}