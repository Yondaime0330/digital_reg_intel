'use client';
import HeroSection from './HeroSection';
import FeaturesSection from './FeaturesSection';
import TeamSection from './TeamSection';
import ComparisonSection from './ComparisonSection';
import PricingSection from './PricingSection';
import FAQSection from './FAQSection';
import FooterSection from './FooterSection';
import { Suspense } from 'react';
export default function HomePage() {
  return (
    <main className="w-full bg-main">
      <HeroSection />
      <TeamSection />
      <FeaturesSection />
      {/* <ComparisonSection />
      <PricingSection /> */}
      <FAQSection />
      <FooterSection />
    </main>
  )
}