'use client';
import { useState } from 'react';
import Image from 'next/image';
import Button from '@/components/ui/Button';

export default function FeaturesSection() {
  const [selectedTab, setSelectedTab] = useState<string>('ai-agent')

  const tabs = [
    { id: 'scorecard', label: 'Scorecard' },
    { id: 'ai-agent', label: 'AI Regulatory Agent' },
    { id: 'monday-intel', label: 'Monday Regulatory Intelligence' },
    { id: 'regmonitor', label: 'My Regmonitor' }
  ]

  const handleTabClick = (tabId: string): void => {
    setSelectedTab(tabId)
  }

  const handleStartTrial = (): void => {
    // Navigate to trial signup
  }

  return (
    <section className="w-full relative">
      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 md:py-20 lg:py-24">
        {/* Features Header */}
        <div className="flex flex-col gap-3 sm:gap-4 md:gap-5 lg:gap-6 items-start w-full max-w-[1080px] mx-auto mb-8 sm:mb-10 md:mb-12 lg:mb-14">
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-clash font-medium leading-tight sm:leading-tight md:leading-tight lg:leading-tight xl:leading-tight text-left text-white">
            <span className="bg-gradient-to-r from-[#295FD8] to-[#3FB1EA] bg-clip-text text-transparent font-[Clash Grotesk]">
              DigitalRegIntel
            </span> <span className='text-white'>Features</span>
          </h2>

          {/* Feature Tabs */}
          <div className="flex flex-wrap gap-2 sm:gap-3 md:gap-4 w-full" role="tablist" aria-label="Feature tabs">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => handleTabClick(tab.id)}
                role="tab"
                aria-selected={selectedTab === tab.id}
                className={`px-4 sm:px-5 md:px-6 lg:px-7 py-2 sm:py-2.5 md:py-3 rounded-2xl border border-solid transition-all duration-200 ${selectedTab === tab.id
                  ? 'border-[var(--border-accent)] bg-[var(--bg-overlay)] text-[var(--text-accent)]'
                  : 'border-[var(--border-primary)] bg-fourth text-white'
                  }`}
              >
                <span className="text-xs sm:text-sm md:text-base font-dm font-semibold leading-tight text-center">
                  {tab.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Feature Content */}
        <div className="flex flex-col lg:flex-row items-start w-full max-w-[1080px] mx-auto gap-8 sm:gap-10 md:gap-12 lg:gap-16 overflow-x-auto lg:overflow-x-visible">
          {/* Left Side - Image */}
          <img
            src="/images/home/_img.png"
            alt="AI Regulatory Agent Interface"
            className="w-full max-w-[400px] sm:max-w-[450px] md:max-w-[400px] h-auto object-contain mx-auto lg:mx-0"
          />

          {/* Right Side - Content */}
          <div className="w-full flex flex-col gap-8 sm:gap-10 md:gap-12 lg:gap-16 mt-0">
            <div className="flex flex-col gap-3 sm:gap-4 md:gap-5">
              <h3 className="text-white text-xl sm:text-2xl md:text-3xl lg:text-3xl font-clash font-medium leading-tight sm:leading-tight md:leading-tight lg:leading-tight text-left text-white">
                AI Regulatory Agent - RegintelX
              </h3>
              <p className="text-white text-sm sm:text-base md:text-lg font-dm font-medium leading-relaxed sm:leading-relaxed md:leading-relaxed text-left text-[var(--text-secondary)] mb-8 sm:mb-10 md:mb-12">
                Get Instant business impact analysis for regulatory questions. Trained on US/EU digital regulations to provide regulatory intelligence - not legal advice.
              </p>
            </div>

            <div className="flex flex-col items-start gap-3 sm:gap-4 md:gap-5">
              <Button
                text="START 14-DAY TRIAL"
                text_font_size="text-xs sm:text-sm md:text-base"
                text_font_family="DM Sans"
                text_font_weight="font-semibold"
                text_line_height="leading-tight"
                text_text_align="left"
                text_color="text-[var(--button-primary-text)]"
                text_text_transform="uppercase"
                fill_background_color="bg-[var(--button-primary-bg)]"
                border_border="1px solid var(--border-light)"
                border_border_radius="rounded-3xl"
                className='py-2 sm:py-3 md:py-4 px-6 sm:px-8 md:px-10'
                onClick={handleStartTrial}
              />
              <p className="text-xs sm:text-sm md:text-base font-dm font-medium leading-tight text-left text-white">
                Credit Card Required · 30-day-money-back Guarantee
              </p>
            </div>
          </div>
        </div>
      </div>
      
      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 md:py-24 lg:py-28">
        <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 md:gap-8 w-full max-w-[1080px] mx-auto px-1 sm:px-2">
          {/* Stat 1 */}
          <div className="flex flex-col items-center w-full sm:w-[280px] md:w-[320px] lg:w-[338px] h-auto border border-solid border-[var(--border-primary)] rounded-2xl bg-fourth shadow-[0_6px_18px_rgba(24,29,42,0.06)] p-4 sm:p-5 md:p-6 mt-4 sm:mt-5 md:mt-6">
            <h4 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-dm font-semibold leading-tight sm:leading-tight md:leading-tight lg:leading-tight xl:leading-tight text-center text-white">
              $10K+
            </h4>
            <p className="text-xs sm:text-sm md:text-base font-dm font-medium leading-tight sm:leading-tight md:leading-tight text-center text-white mt-[-4px] mb-2 sm:mb-3">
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
              <h4 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-dm font-semibold leading-tight sm:leading-tight md:leading-tight lg:leading-tight xl:leading-tight text-center text-white">
                34+
              </h4>
              <p className="text-xs sm:text-sm md:text-base font-dm font-medium leading-tight sm:leading-tight md:leading-tight text-center text-white mt-[-4px] mb-2 sm:mb-3">
                global agencies being monitored in real-time
              </p>
            </div>
          </div>

          {/* Stat 3 */}
          <div className="flex flex-col items-center w-full sm:w-[280px] md:w-[320px] lg:w-[338px] h-auto border border-solid border-[var(--border-primary)] rounded-2xl bg-fourth shadow-[0_6px_18px_rgba(24,29,42,0.06)] p-4 sm:p-5 md:p-6 mt-4 sm:mt-5 md:mt-6">
            <div className="flex items-center gap-1 sm:gap-2 justify-center">
              <h4 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-dm font-semibold leading-tight sm:leading-tight md:leading-tight lg:leading-tight xl:leading-tight text-center text-white">
                $167
              </h4>
              <span className="text-lg sm:text-xl md:text-2xl lg:text-3xl xl:text-4xl font-dm font-medium leading-tight sm:leading-tight md:leading-tight lg:leading-tight xl:leading-tight text-center text-white self-end">
                /mo
              </span>
            </div>
            <p className="text-xs sm:text-sm md:text-base font-dm font-medium leading-tight sm:leading-tight md:leading-tight text-center text-white mt-[-4px] mb-2 sm:mb-3">
              vs $500+/hour regulatory lawyers
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}