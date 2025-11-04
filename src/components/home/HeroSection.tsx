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
          <div className="w-full flex flex-col max-w-7xl mx-auto px-4 sm:px-6 md:px-8 lg:px-12 xl:px-16 mt-8 sm:mt-12 md:mt-16 lg:mt-20 xl:mt-24 gap-4 sm:gap-6 md:gap-8 relative z-10">
            {/* Left: Headline & CTA */}
            <div className="w-full flex flex-col lg:flex-row justify-between items-start lg:items-start gap-6 lg:gap-8">
              <div className="w-full lg:w-[70%]">
                <h1 className="leading-[0.95] tracking-[-0.02em] text-3xl sm:text-5xl font-medium text-white">
                  {/* Make Regulatory
                  <br className="hidden sm:block" />
                  Insight Your Unfair
                  <br className="hidden sm:block" />
                  Advantage */}
                  {/* Stay ahead of new digital regulations — before they disrupt your business. */}
                  Stop guessing. Start knowing.
                </h1>
                <h3 className='text-white mt-3 text-[20px]'>
                  The smartest digital companies already have.
                  <br />
                </h3>
                <h5 className='mt-2'>(→ Lowercase “guessing/knowing” reads smoother and mirrors Bloomberg/Stratechery cadence. “Already have” feels more natural than “already did.”)</h5>
              </div>
              <div className="w-full lg:w-[30%]">
                Built for CEOs, compliance leaders, and investors who refuse to bleed cash on legal overhead or fall behind the regulatory curve.
                <br />
                (Perfect tone — sharp, credible, founder-grade. No change needed.)

                {/* <ul className="text-white text-sm sm:text-base lg:text-base leading-relaxed">
                  For Executives & Investors Who Don’t Have Time for Regulatory Guesswork… or costly surprises.
                  <li className="flex items-start gap-3 text-[15px]">
                    <svg
                      className="w-5 h-5 mt-0.5 flex-shrink-0"
                      fill="none"
                      stroke="url(#gradient)"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <defs>
                        <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#295FD8" />
                          <stop offset="100%" stopColor="#3FB1EA" />
                        </linearGradient>
                      </defs>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                    30 seconds to understand any regulation’s business impact</li>
                  <li className="flex items-start gap-3 text-[15px]">
                    <svg
                      className="w-5 h-5 mt-0.5 flex-shrink-0"
                      fill="none"
                      stroke="url(#gradient)"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <defs>
                        <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#295FD8" />
                          <stop offset="100%" stopColor="#3FB1EA" />
                        </linearGradient>
                      </defs>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                    Board-ready compliance briefings</li>
                  <li className="flex items-start gap-3 text-[15px]">
                    <svg
                      className="w-5 h-5 mt-0.5 flex-shrink-0"
                      fill="none"
                      stroke="url(#gradient)"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <defs>
                        <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#295FD8" />
                          <stop offset="100%" stopColor="#3FB1EA" />
                        </linearGradient>
                      </defs>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                    Clear guidance on costs, risks, and deadlines</li>
                </ul> */}
              </div>
            </div>

            <div className="flex flex-col items-start gap-3 sm:gap-4">
              <Button
                onClick={() => router.push("/auth/sign-up")}
                variant="gradient"
                size="xl"
                ripple
                className="h-11 sm:h-12 md:h-13 lg:h-14 px-4 sm:px-5 md:px-6 lg:px-7 rounded-full shadow-[0_8px_20px_rgba(42,98,230,0.25)] hover:shadow-[0_12px_24px_rgba(42,98,230,0.35)]"
              >
                START 14-DAY TRIAL
              </Button>
              <span className="hidden sm:inline text-white text-[15px] md:w-[50%]">
                <ul className="text-white text-sm sm:text-base lg:text-base leading-relaxed">
                  <strong>DigitalRegIntel monitors 1,100+ verified U.S. and EU digital-economy regulations and rule documents in real time</strong> — flagging only what’s verified, new, and material to your bottom line.
                  <li className="flex items-start gap-3 text-[15px] mt-3">
                    <svg
                      className="w-5 h-5 mt-0.5 flex-shrink-0"
                      fill="none"
                      stroke="url(#gradient)"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <defs>
                        <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#295FD8" />
                          <stop offset="100%" stopColor="#3FB1EA" />
                        </linearGradient>
                      </defs>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                    Faster than research.
                  </li>
                  <li className="flex items-start gap-3 text-[15px]">
                    <svg
                      className="w-5 h-5 mt-0.5 flex-shrink-0"
                      fill="none"
                      stroke="url(#gradient)"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <defs>
                        <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#295FD8" />
                          <stop offset="100%" stopColor="#3FB1EA" />
                        </linearGradient>
                      </defs>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                    Cheaper than lawyers.
                  </li>
                  <li className="flex items-start gap-3 text-[15px]">
                    <svg
                      className="w-5 h-5 mt-0.5 flex-shrink-0"
                      fill="none"
                      stroke="url(#gradient)"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <defs>
                        <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#295FD8" />
                          <stop offset="100%" stopColor="#3FB1EA" />
                        </linearGradient>
                      </defs>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                    Always source-verified.
                  </li>
                </ul>
                <br className="hidden sm:block" />
                (→ “Regulations and rule documents” keeps it accurate to your corpus; the parallel structure of the three lines gives a clean beat.)
              </span>
            </div>
          </div>
        </div>
      </div>
      {/* Background Computer Image with Responsive Masking */}
      <div className="absolute w-full h-full bottom-0">
        {/* <img
          src="/images/home/play.png"
          alt="Computer"
          className="absolute w-[50%] lg:w-[47%] h-auto right-[10%] bottom-0 z-[99]"
        /> */}
        <img
          src="/images/home/computer.png"
          alt="Computer"
          className="absolute w-[50%] lg:w-[47%]  h-auto right-[10%] bottom-0"
        />
      </div>
    </section>
  );
}
