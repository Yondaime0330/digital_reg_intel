'use client';
import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import Button from 'components/ui/Button';
import HomeHeader from 'components/common/HomeHeader';
import { useAuth } from '@/lib/context/User.context';
import { useRouter } from "next/navigation"


export default function HeroSection() {
  const router = useRouter();

  // Theme toggle removed - forcing light mode
  // const toggleTheme = (): void => {
  //   if (typeof document === 'undefined') return;
  //   const root = document.documentElement;
  //   const willBeDark = !root.classList.contains('dark');
  //   root.classList.toggle('dark', willBeDark);
  //   try {
  //     localStorage.setItem('theme', willBeDark ? 'dark' : 'light');
  //   } catch (e) {}
  // };

  const scrollToFeatures = useCallback((): void => {
    const featuresSection = document.getElementById('features');
    if (featuresSection) {
      featuresSection.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  }, []);

  const scrollToPricing = useCallback((): void => {
    const pricingSection = document.getElementById('pricing');
    if (pricingSection) {
      pricingSection.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  }, []);

  const scrollToInvestor = useCallback((): void => {
    const investorSection = document.getElementById('investor');
    if (investorSection) {
      investorSection.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  }, []);

  const scrollToAbout = useCallback((): void => {
    const aboutSection = document.getElementById('about');
    if (aboutSection) {
      console.log('Scrolling to about section:', aboutSection);
      aboutSection.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    } else {
      console.log('About section not found');
    }
  }, []);

  const scrollToFAQ = useCallback((): void => {
    const faqSection = document.getElementById('faq');
    if (faqSection) {
      faqSection.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  }, []);


  return (
    <section className="w-full relative text-[var(--t ext-primary)] overflow-hidden pb-[2.8%]">
      {/* Hero Background */}
      <div className="w-full p-2 sm:p-3 md:p-4 lg:p-5">
        <div className="w-full relative rounded-2xl bg-third bg-[url(/images/home/home-back.png)] bg-cover bg-no-repeat bg-center sm:rounded-3xl md:rounded-[35px] min-h-[500px] sm:min-h-[600px] md:min-h-[700px] lg:min-h-[800px] xl:min-h-[900px]">
          {/* Overlay - only in dark mode */}
          <div className="absolute inset-0 bg-black/70 rounded-2xl sm:rounded-3xl md:rounded-[35px] dark:block hidden"></div>
          {/* Navigation */}
          <HomeHeader
            scrollToFeatures={scrollToFeatures}
            scrollToAbout={scrollToAbout}
            scrollToPricing={scrollToPricing}
            scrollToInvestor={scrollToInvestor}
            scrollToFAQ={scrollToFAQ}
          />

          {/* Hero content */}
          <div className="w-full flex flex-col lg:flex-row max-w-7xl mx-auto px-4 sm:px-6 md:px-8 lg:px-12 xl:px-16 mt-8 sm:mt-12 md:mt-16 lg:mt-20 xl:mt-24 gap-8 lg:gap-12 relative z-10">
            {/* Left Column: Text Content */}
            <div className="w-full lg:w-1/2 flex flex-col gap-6">
              {/* Main Heading */}
              <h1 className="text-lg md:text-xl font-bold text-white">
                You're one compliance question away from losing a $10M+ deal or your next round.
              </h1>

              {/* Introductory Paragraph */}
              <p className="text-base md:text-lg text-white">
                Investors, enterprise prospects, and regulators are all asking the same thing right now:
              </p>

              {/* Quoted Question */}
              <p className="text-lg md:text-xl text-white italic">
                "Are you actually compliant with the AI Act, MiCA, SEC digital-asset rules, and AMLR?"
              </p>

              {/* Problem Statement */}
              <p className="text-base md:text-lg text-white">
                Most teams Google it. Pay lawyers $650/hour. Or pray.
              </p>

              {/* Solution/CTA Description */}
              <p className="text-lg md:text-xl font-bold text-white">
                DigitalRegIntel gives you the exact, cited answer in under 60 seconds — the kind of answer you can paste directly into an RFP, DDQ, or board deck.
              </p>

              {/* Feature List */}
              <ul className="space-y-3">
                <li className="flex items-start gap-3">
                  <svg
                    className="w-5 h-5 mt-0.5 flex-shrink-0"
                    fill="none"
                    stroke="url(#hero-check-1)"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <defs>
                      <linearGradient id="hero-check-1" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#295FD8" />
                        <stop offset="100%" stopColor="#3FB1EA" />
                      </linearGradient>
                    </defs>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                  <span className="text-base md:text-lg text-white">
                    21 U.S. & EU agencies monitored daily
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <svg
                    className="w-5 h-5 mt-0.5 flex-shrink-0"
                    fill="none"
                    stroke="url(#hero-check-2)"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <defs>
                      <linearGradient id="hero-check-2" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#295FD8" />
                        <stop offset="100%" stopColor="#3FB1EA" />
                      </linearGradient>
                    </defs>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                  <span className="text-base md:text-lg text-white">
                    1,100+ official documents only — zero open-web data
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <svg
                    className="w-5 h-5 mt-0.5 flex-shrink-0"
                    fill="none"
                    stroke="url(#hero-check-3)"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <defs>
                      <linearGradient id="hero-check-3" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#295FD8" />
                        <stop offset="100%" stopColor="#3FB1EA" />
                      </linearGradient>
                    </defs>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                  <span className="text-base md:text-lg text-white">
                    Built for the Ops lead, Chief of Staff, or founder who just got handed the compliance problem
                  </span>
                </li>
              </ul>

              {/* Regulatory Sources Box */}
              <div className="bg-gray-100/20 border border-gray-300/30 rounded-lg p-4 mt-4">
                <p className="font-bold text-white text-sm md:text-base mb-2">
                  Uses only official regulatory sources
                </p>
                <p className="text-white text-sm md:text-base">
                  FederalRegister.gov · SEC.gov · FinCEN.gov · ESMA · EBA · ECB · EUR-Lex
                </p>
              </div>
            </div>

            {/* Right Column: Visual and CTA */}
            <div className="w-full lg:w-1/2 flex flex-col gap-6">
              {/* Product Screenshot Placeholder */}
              <img
                      src="/images/home/computer.png"
                      alt="Computer"
                    />

              {/* Primary CTA Button */}
              <button
                onClick={() => router.push("/scorecard/create")}
                className="w-full bg-gradient-to-r from-[#295FD8] to-[#3FB1EA] text-[#FFFFFF] font-bold py-4 px-6 rounded-lg text-lg hover:opacity-90 transition-opacity duration-200 shadow-lg"
              >
                Get Your Free Compliance Scorecard (60 seconds)
              </button>

              {/* Secondary CTA */}
              <button
                onClick={() => router.push("/auth/sign-up")}
                className="text-gray-500 hover:text-white text-base md:text-lg transition-colors duration-200 text-center"
              >
                Or start 14-day free trial directly → No card required
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
