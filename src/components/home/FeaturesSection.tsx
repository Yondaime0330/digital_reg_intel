'use client';
import { useState, useEffect } from 'react';
import Image from 'next/image';
import Button from '@/components/ui/Button';

interface TabContent {
  id: string;
  label: string;
  title: string;
  subtitle: string;
  description: string;
  features: string[];
  image: string;
  imageAlt: string;
}

export default function FeaturesSection() {
  const [selectedTab, setSelectedTab] = useState<string>('regmonitor');
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  const tabs: TabContent[] = [
    {
      id: 'regmonitor',
      label: 'Stay Ahead',
      title: 'DigitalReg Monitor + Weekly Alerts',
      subtitle: 'Stay Ahead',
      description:
        'Never miss critical regulatory changes with real-time monitoring and personalized alerts.',
      features: [
        'Track rule changes across 21+ U.S. & EU agencies in real time',
        'Monday briefing emails — personalized for your sector and portfolio',
      ],
      image: '/images/home/regmonitor_preview.png', // TODO: Replace with regmonitor_preview.png when available
      imageAlt: 'Sample feed with filters and inbox alert',
    },
    {
      id: 'ai-agent',
      label: 'Get Clarity',
      title: 'RegIntelX GPT',
      subtitle: 'Get Clarity',
      description:
        'Transform complex regulations into clear business insights with our specialized AI.',
      features: [
        'Ask any question and get plain-English answers with business impact',
        'Every response cites official sources — powered by a model trained only on digital regulations, never a generic AI chatbot',
      ],
      image: '/images/home/reggpt_preview.png',
      imageAlt: 'Q&A card with SEC/MiCA source link',
    },
    {
      id: 'scorecard',
      label: 'Take Action',
      title: 'Compliance Scorecard',
      subtitle: 'Take Action',
      description:
        'Get instant compliance assessments and board-ready reports in minutes, not months.',
      features: [
        'Instant readiness checks with clear Low / Medium / High scores',
        'Board- and investor-ready compliance reports in minutes',
      ],
      image: '/images/home/scorecard_preview.png', // TODO: Replace with scorecard_preview.png when available
      imageAlt: 'Sample scorecard with color-coded risk levels',
    },
  ];

  const currentTabContent = tabs.find((tab) => tab.id === selectedTab) || tabs[0];

  // Auto-rotate tabs every 30 seconds when not paused
  useEffect(() => {
    if (isPaused) return;

    const interval = setInterval(() => {
      setIsTransitioning(true);
      setTimeout(() => {
        setSelectedTab((prevTab) => {
          const currentIndex = tabs.findIndex((tab) => tab.id === prevTab);
          const nextIndex = (currentIndex + 1) % tabs.length;
          return tabs[nextIndex].id;
        });
        setIsTransitioning(false);
      }, 300);
    }, 30000);

    return () => clearInterval(interval);
  }, [tabs, isPaused]);

  const handleTabClick = (tabId: string): void => {
    setIsPaused(true); // Pause auto-rotation when user manually selects
    setTimeout(() => setIsPaused(false), 10000); // Resume after 10 seconds

    if (tabId !== selectedTab) {
      setIsTransitioning(true);
      setTimeout(() => {
        setSelectedTab(tabId);
        setIsTransitioning(false);
      }, 300);
    }
  };

  const handleStartTrial = (): void => {
    // Navigate to trial signup
  };

  return (
    <section className="w-full relative">
      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 md:py-20 lg:py-24">
        {/* Features Header */}
        <div className="flex flex-col gap-3 sm:gap-4 md:gap-5 lg:gap-6 items-start w-full max-w-[1080px] mx-auto mb-8 sm:mb-10 md:mb-12 lg:mb-14">
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-clash font-medium leading-tight sm:leading-tight md:leading-tight lg:leading-tight xl:leading-tight text-left">
            <span className="bg-gradient-to-r from-[#295FD8] to-[#3FB1EA] bg-clip-text text-transparent font-[Clash Grotesk]">
              DigitalRegIntel
            </span>{' '}
            <span className="text-gray-900">Features</span>
          </h2>

          {/* Feature Tabs */}
          <div className="flex flex-col gap-3">
            <div
              className="flex flex-wrap gap-2 sm:gap-3 md:gap-4 w-full"
              role="tablist"
              aria-label="Feature tabs"
            >
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => handleTabClick(tab.id)}
                  role="tab"
                  aria-selected={selectedTab === tab.id}
                  className={`px-4 sm:px-5 md:px-6 lg:px-7 py-2 sm:py-2.5 md:py-3 rounded-2xl border border-solid transition-all duration-300 ${
                    selectedTab === tab.id
                      ? 'border-[#295FD8] bg-gradient-to-r from-[#295FD8]/20 to-[#3FB1EA]/20 text-[#295FD8] shadow-lg'
                      : 'border-gray-300 bg-white/90 text-gray-700 hover:text-[#295FD8] hover:border-[#295FD8]/50 hover:bg-white'
                  }`}
                >
                  <span className="text-xs sm:text-sm md:text-base font-dm font-semibold leading-tight text-center">
                    {tab.label}
                  </span>
                </button>
              ))}
            </div>

            {/* Tab Progress Indicators */}
            <div className="flex gap-2 items-center">
              {tabs.map((tab) => (
                <button
                  key={`indicator-${tab.id}`}
                  onClick={() => handleTabClick(tab.id)}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    selectedTab === tab.id
                      ? 'w-8 bg-gradient-to-r from-[#295FD8] to-[#3FB1EA]'
                      : 'w-2 bg-gray-400 hover:bg-gray-600'
                  }`}
                  aria-label={`Go to ${tab.label}`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Feature Content */}
        <div
          className={`flex flex-col lg:flex-row items-start w-full max-w-[1080px] mx-auto gap-8 sm:gap-10 md:gap-12 lg:gap-14 overflow-hidden transition-all duration-500 ${
            isTransitioning
              ? 'opacity-0 transform translate-y-4'
              : 'opacity-100 transform translate-y-0'
          }`}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          {/* Left Side - Image */}
          <div className="w-full lg:w-[55%] max-w-[500px] sm:max-w-[550px] md:max-w-[600px] lg:max-w-none mx-auto lg:mx-0">
            <img
              src={currentTabContent.image}
              alt={currentTabContent.imageAlt}
              className="w-full h-auto object-contain rounded-lg shadow-xl transition-all duration-500"
            />
          </div>

          {/* Right Side - Content */}
          <div className="w-full lg:w-[45%] flex flex-col gap-8 sm:gap-10 md:gap-12 lg:gap-16 mt-0">
            <div className="flex flex-col gap-3 sm:gap-4 md:gap-5">
              {/* Subtitle Badge */}
              {/* <span className="inline-block w-fit px-3 py-1 bg-gradient-to-r from-[#295FD8]/10 to-[#3FB1EA]/10 border border-[#295FD8]/30 rounded-full">
                <span className="text-xs sm:text-sm font-dm font-semibold bg-gradient-to-r from-[#295FD8] to-[#3FB1EA] bg-clip-text text-transparent">
                  {currentTabContent.subtitle}
                </span>
              </span> */}

              <h3 className="text-gray-900 text-xl sm:text-2xl md:text-3xl lg:text-3xl font-clash font-medium leading-tight sm:leading-tight md:leading-tight lg:leading-tight text-left">
                {currentTabContent.title}
              </h3>

              <p className="text-gray-700 text-sm sm:text-base md:text-lg font-dm font-medium leading-relaxed sm:leading-relaxed md:leading-relaxed text-left mb-4">
                {currentTabContent.description}
              </p>

              {/* Feature List */}
              <ul className="space-y-3">
                {currentTabContent.features.map((feature, index) => (
                  <li key={index} className="flex items-start gap-3">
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
                    <span className="text-gray-700 text-sm sm:text-base font-dm font-medium leading-relaxed">
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Pricing Section */}
      <div className="w-full bg-gradient-to-r from-[#295FD8]/5 to-[#3FB1EA]/5 border-y border-gray-200">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 md:py-20">
          <div className="text-center max-w-[800px] mx-auto">
            <h3 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-clash font-medium text-gray-900 mb-4">
              Everything You Need for{' '}
              <span className="bg-gradient-to-r from-[#295FD8] to-[#3FB1EA] bg-clip-text text-transparent">
                $225/Month
              </span>
            </h3>
            <p className="text-base sm:text-lg md:text-xl text-gray-700 font-dm font-medium mb-8">
              Complete regulatory monitoring & insights platform
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 md:gap-8">
              <div className="flex items-center gap-2">
                <svg
                  className="w-5 h-5 flex-shrink-0"
                  fill="none"
                  stroke="url(#gradient2)"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <defs>
                    <linearGradient id="gradient2" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#295FD8" />
                      <stop offset="100%" stopColor="#3FB1EA" />
                    </linearGradient>
                  </defs>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
                <span className="text-sm sm:text-base md:text-lg text-gray-700 font-dm font-medium">
                  14-day free trial
                </span>
              </div>
              <span className="text-gray-400">•</span>
              <div className="flex items-center gap-2">
                <svg
                  className="w-5 h-5 flex-shrink-0"
                  fill="none"
                  stroke="url(#gradient3)"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <defs>
                    <linearGradient id="gradient3" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#295FD8" />
                      <stop offset="100%" stopColor="#3FB1EA" />
                    </linearGradient>
                  </defs>
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <span className="text-sm sm:text-base md:text-lg text-gray-700 font-dm font-medium">
                  30-day guarantee
                </span>
              </div>
            </div>
            <div className="mt-8">
              <button
                type="button"
                className="py-3 sm:py-4 px-8 sm:px-10 md:px-12 bg-gradient-to-r from-[#295FD8] to-[#3FB1EA] font-bold text-sm sm:text-base uppercase rounded-full hover:shadow-xl transition-all duration-300 transform hover:scale-105"
                style={{ color: '#ffffff' }}
                onClick={handleStartTrial}
              >
                START YOUR TRIAL TODAY
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 md:py-24 lg:py-28">
        <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 md:gap-8 w-full max-w-[1080px] mx-auto px-1 sm:px-2">
          {/* Stat 1 */}
          <div className="flex flex-col items-center w-full sm:w-[280px] md:w-[320px] lg:w-[338px] h-auto border border-solid border-[var(--border-primary)] rounded-2xl bg-fourth shadow-[0_6px_18px_rgba(24,29,42,0.06)] p-4 sm:p-5 md:p-6 mt-4 sm:mt-5 md:mt-6">
            <h4 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-dm font-semibold leading-tight sm:leading-tight md:leading-tight lg:leading-tight xl:leading-tight text-center text-gray-900">
              $10K+
            </h4>
            <p className="text-xs sm:text-sm md:text-base font-dm font-medium leading-tight sm:leading-tight md:leading-tight text-center text-gray-700 mt-[-4px] mb-2 sm:mb-3">
              compliance scorecard generated in minutes, not months
            </p>
          </div>

          {/* Stat 2 */}
          <div className="flex flex-col items-center w-full sm:w-[280px] md:w-[320px] lg:w-[338px] relative">
            {/* Profile pictures image positioned on top of card */}
            <div className="relative z-10 -mb-4 sm:-mb-5">
              <Image
                src="/images/img_frame_5.png"
                alt="Global agencies"
                width={96}
                height={40}
                className="w-20 sm:w-24 md:w-28 lg:w-[96px] h-8 sm:h-10 md:h-12 lg:h-[40px]"
              />
            </div>
            {/* Card with proper spacing to accommodate overlapping image */}
            <div className="flex flex-col items-center w-full h-auto border border-solid border-[var(--border-primary)] rounded-2xl bg-fourth shadow-[0_6px_18px_rgba(24,29,42,0.06)] p-4 sm:p-5 md:p-6 pt-6 sm:pt-8 md:pt-10">
              <h4 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-dm font-semibold leading-tight sm:leading-tight md:leading-tight lg:leading-tight xl:leading-tight text-center text-gray-900">
                34+
              </h4>
              <p className="text-xs sm:text-sm md:text-base font-dm font-medium leading-tight sm:leading-tight md:leading-tight text-center text-gray-700 mt-[-4px] mb-2 sm:mb-3">
                global agencies being monitored in real-time
              </p>
            </div>
          </div>

          {/* Stat 3 */}
          <div className="flex flex-col items-center w-full sm:w-[280px] md:w-[320px] lg:w-[338px] h-auto border border-solid border-[var(--border-primary)] rounded-2xl bg-fourth shadow-[0_6px_18px_rgba(24,29,42,0.06)] p-4 sm:p-5 md:p-6 mt-4 sm:mt-5 md:mt-6">
            <div className="flex items-center gap-1 sm:gap-2 justify-center">
              <h4 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-dm font-semibold leading-tight sm:leading-tight md:leading-tight lg:leading-tight xl:leading-tight text-center text-gray-900">
                $167
              </h4>
              <span className="text-lg sm:text-xl md:text-2xl lg:text-3xl xl:text-4xl font-dm font-medium leading-tight sm:leading-tight md:leading-tight lg:leading-tight xl:leading-tight text-center text-gray-900 self-end">
                /mo
              </span>
            </div>
            <p className="text-xs sm:text-sm md:text-base font-dm font-medium leading-tight sm:leading-tight md:leading-tight text-center text-gray-700 mt-[-4px] mb-2 sm:mb-3">
              vs $500+/hour regulatory lawyers
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
