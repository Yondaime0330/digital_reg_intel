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
        <div className="w-full relative rounded-2xl bg-third bg-[url(/images/home/home-back.png)] bg-cover bg-no-repeat bg-center sm:rounded-3xl md:rounded-[35px] pb-[70px]">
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
            <div className="w-full lg:w-1/2 flex flex-col">
              {/* Main Heading */}
              <h1 className="text-[48px] md:text-[52px] lg:text-[56px] font-semibold text-white leading-[1.2] mb-2 md:mb-3">
                You're one compliance question away from losing a $10M+ deal<br/> or your next round.
              </h1>

              {/* Subhead */}
              <p className="text-[20px] md:text-[22px] text-white mb-2">
                Everyone's asking the same thing right now:
              </p>

              {/* Quoted Question */}
              <p className="text-[20px] md:text-[22px] text-white italic mb-4 md:mb-5">
                "Are you actually compliant with the AI Act, MiCA, SEC digital-asset rules, and AMLR?"
              </p>

              {/* Single value sentence */}
              <p className="text-[20px] md:text-[22px] lg:text-[24px] text-white font-normal">
                DigitalRegIntel tells you which regulations actually apply to your business — and what to do next — in under 60 seconds.
              </p>
            </div>

            {/* Right Column: Visual and CTA */}
            <div className="w-full lg:w-1/2 flex flex-col gap-4">
              {/* Hero Image - DigitalReg GPT Answer Screenshot */}
                  <Image
                    src="/images/home/gpt_image.png"
                    alt="DigitalReg GPT Answer - MiCA Licensing Question"
                    width={600}
                    height={400}
                    className="w-full h-auto rounded-lg object-contain"
                    priority
                  />

              {/* Primary CTA Button */}
              <button
                onClick={() => router.push("/scorecard/create")}
                className="w-full bg-gradient-to-r from-[#295FD8] to-[#3FB1EA] text-[#FFFFFF] font-bold py-4 px-6 rounded-lg text-lg hover:opacity-90 transition-opacity duration-200 shadow-lg mt-[15px]"
              >
                Get Your Free Compliance Scorecard (60 seconds)
              </button>

              {/* Micro-reassurance */}
              <p className="text-white text-sm text-center">
                No login required • Results in under 60 seconds
              </p>

              {/* Secondary CTA */}
              <a
                onClick={(e) => {
                  e.preventDefault();
                  router.push("/auth/sign-up");
                }}
                href="/auth/sign-up"
                className="text-gray-400 hover:text-white text-sm md:text-base transition-colors duration-200 text-center mt-2"
              >
                Or start a 14-day FREE trial
              </a>

              {/* Trust Signals - Logos */}
              <div className="mt-4">
                <div className="flex flex-wrap items-center justify-center gap-6 mb-3">
                  {/* Grayscale regulatory agency logos */}
                  <Image
                    src="/images/agency-logos/1.png"
                    alt="SEC"
                    width={160}
                    height={130}
                    className="h-10 w-auto grayscale"
                  />
                  <Image
                    src="/images/agency-logos/2.png"
                    alt="ESMA"
                    width={160}
                    height={130}
                    className="h-10 w-auto grayscale"
                  />
                  <Image
                    src="/images/agency-logos/3.png"
                    alt="FTC"
                    width={160}
                    height={130}
                    className="h-10 w-auto grayscale"
                  />
                  <Image
                    src="/images/agency-logos/4.png"
                    alt="EUR-Lex"
                    width={160}
                    height={130}
                    className="h-10 w-auto grayscale"
                  />
                  <Image
                    src="/images/agency-logos/5.png"
                    alt="FinCEN"
                    width={160}
                    height={130}
                    className="h-10 w-auto grayscale"
                  />
                  <Image
                    src="/images/agency-logos/6.png"
                    alt="FinCEN"
                    width={160}
                    height={130}
                    className="h-10 w-auto grayscale"
                  />
                </div>
                <p className="text-white text-[14px] text-center">
                  Official regulatory sources only. Never blogs or scraped content.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
