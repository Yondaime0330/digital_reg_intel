'use client';
import { useState, useEffect } from 'react';
import Image from 'next/image';

interface FAQItem {
  id: string;
  question: string;
  answer?: string;
  isExpanded?: boolean;
}

export default function FAQSection() {
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());
  const [mounted, setMounted] = useState<boolean>(false);

  // Initialize expanded items after mount to prevent hydration mismatch
  useEffect(() => {
    setExpandedItems(new Set(['faq-1']));
    setMounted(true);
  }, []);

  const faqData: FAQItem[] = [
    {
      id: 'faq-1',
      question: 'What makes DigitalRegIntel better than Google Alerts?',
      answer:
        'Google Alerts miss most regulatory updates and only send raw links. DigitalRegIntel delivers AI-powered business impact analysis across 21+ agencies, with plain-English summaries and instant compliance scoring worth $10K+ in consulting fees.',
      isExpanded: true,
    },
    {
      id: 'faq-2',
      question: 'Can I track global regulations, or just the U.S.?',
      answer:
        'Both. We cover U.S. Federal agencies (SEC, CFTC, FinCen, OFAC) and EU regulations in one platform. Most competitors force you into separate tools — we built the multi-jurisdictional solution digital companies need.',
    },
    {
      id: 'faq-3',
      question: 'Will this help with EU MiCA compliance?',
      answer:
        'Yes. We track MiCA developments and implementation across EU member states, with business impact analysis and readiness scoring. DigitalReg GPT is trained on EU crypto regulations and can answer specific MiCA questions with cited sources.',
    },
    {
      id: 'faq-4',
      question: 'Is this just ChatGPT with a wrapper?',
      answer:
        'No. DigitalReg GPT is trained exclusively on verified U.S. & EU digital regulations. Every answer cites official sources and is updated daily — so you get authoritative insights, not generic AI guesses.',
    },
    {
      id: 'faq-5',
      question: 'Who is this best for?',
      answer:
        "Executives, compliance teams, and investors in AI, crypto, DeFi, and blockchain companies. If you're expanding globally, raising funding, or launching new products, you need proactive regulatory intelligence — not reactive legal cleanup.",
    },
    {
      id: 'faq-6',
      question: 'Do you provide legal advice?',
      answer:
        "No. We provide regulatory monitoring and business impact analysis. You'll still need counsel for specific legal advice — think of us as your regulatory radar system.",
    },
    {
      id: 'faq-7',
      question: 'How quickly do we get updates?',
      answer:
        "Real-time. Our database updates daily, and DigitalReg Monitor refreshes continuously. You'll also receive customized Monday briefing emails.",
    },
    {
      id: 'faq-8',
      question: 'How difficult is setup and onboarding?',
      answer:
        'Simple. No IT or integration required. Create your account, set preferences, and start receiving intelligence in minutes.',
    },
    {
      id: 'faq-9',
      question: 'Is our data secure?',
      answer:
        'Yes. We use enterprise-grade security with encrypted transmission and storage. Your company info and preferences are never shared.',
    },
    {
      id: 'faq-10',
      question: 'How does the 30-day money-back guarantee work?',
      answer:
        "If you're not satisfied within 30 days of your first payment, email support@digitalregintel.com. We'll process a full refund within 5–7 business days. No questions asked.",
    },
  ];

  const toggleExpanded = (id: string): void => {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedItems(newExpanded);
  };

  const leftColumnFAQs = faqData.slice(0, 5);
  const rightColumnFAQs = faqData.slice(5);

  return (
    <section id="faq" className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-[60px] sm:py-[80px] lg:py-[100px]">
      <div className="flex flex-col gap-[24px] sm:gap-[32px] lg:gap-[38px] items-start w-full max-w-[1080px] mx-auto">
        {/* Section Title */}
        <h2 className="text-[24px] sm:text-[32px] md:text-[40px] lg:text-[48px] xl:text-[56px] font-clash font-medium leading-[30px] sm:leading-[40px] md:leading-[50px] lg:leading-[60px] xl:leading-[69px] text-left text-white">
          Frequently Asked Questions
        </h2>

        {/* FAQ Grid */}
        <div className="flex flex-col lg:flex-row gap-[12px] sm:gap-[14px] lg:gap-[16px] items-start w-full">
          {/* Left Column */}
          <div className="flex flex-col gap-[12px] sm:gap-[14px] lg:gap-[16px] w-full lg:w-1/2">
            {leftColumnFAQs.map((faq) => {
              const isExpanded = expandedItems.has(faq.id);
              return (
                <div key={faq.id} className="w-full">
                  {isExpanded && faq.answer ? (
                    // Expanded state with answer
                    <div className="flex flex-col gap-[8px] sm:gap-[10px] lg:gap-[12px] w-full border-[2px] border-solid border-[linear-gradient(90deg,#295fd8_0%,#3fb1ea_100%)] rounded-[16px] bg-[#f3f7fb] p-[8px] sm:p-[10px] lg:p-[12px]">
                      <button
                        onClick={() => toggleExpanded(faq.id)}
                        className="flex gap-[12px] sm:gap-[15px] lg:gap-[18px] items-center w-auto justify-between"
                      >
                        <span className="text-[16px] sm:text-[18px] md:text-[20px] lg:text-[22px] xl:text-[24px] font-clash font-medium leading-[20px] sm:leading-[22px] md:leading-[24px] lg:leading-[26px] xl:leading-[30px] text-left text-white">
                          {faq.question}
                        </span>
                        <Image
                          src="/images/img_icon_outline_minus.svg"
                          alt="Collapse"
                          width={20}
                          height={20}
                          className="w-[16px] h-[16px] sm:w-[18px] sm:h-[18px] lg:w-[20px] lg:h-[20px]"
                        />
                      </button>
                      <p className="text-[12px] sm:text-[13px] md:text-[14px] lg:text-[15px] xl:text-[16px] font-clash font-medium leading-[16px] sm:leading-[18px] md:leading-[20px] lg:leading-[22px] xl:leading-[24px] text-left text-muted-light">
                        {faq.answer}
                      </p>
                    </div>
                  ) : (
                    // Collapsed state
                    <button
                      onClick={() => toggleExpanded(faq.id)}
                      className="flex gap-[8px] sm:gap-[9px] lg:gap-[10px] items-center w-full border-[2px] border-solid border-[#e2eaf0] rounded-[16px] p-[8px] sm:p-[10px] lg:p-[12px] text-left hover:border-[#295fd8] transition-colors duration-200"
                    >
                      <span className="text-[16px] sm:text-[18px] md:text-[20px] lg:text-[22px] xl:text-[24px] font-clash font-medium leading-[20px] sm:leading-[24px] md:leading-[26px] lg:leading-[28px] xl:leading-[32px] text-left text-white flex-1">
                        {faq.question}
                      </span>
                      <Image
                        src="/images/img_icon_outline_plus.svg"
                        alt="Expand"
                        width={20}
                        height={20}
                        className="w-[16px] h-[16px] sm:w-[18px] sm:h-[18px] lg:w-[20px] lg:h-[20px] flex-shrink-0"
                      />
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {/* Right Column */}
          <div className="flex flex-col gap-[12px] sm:gap-[14px] lg:gap-[16px] w-full lg:w-1/2">
            {rightColumnFAQs.map((faq) => {
              const isExpanded = expandedItems.has(faq.id);
              return (
                <div key={faq.id} className="w-full">
                  {isExpanded && faq.answer ? (
                    // Expanded state with answer
                    <div className="flex flex-col gap-[8px] sm:gap-[10px] lg:gap-[12px] w-full border-[2px] border-solid border-[linear-gradient(90deg,#295fd8_0%,#3fb1ea_100%)] rounded-[16px] bg-[#f3f7fb] p-[8px] sm:p-[10px] lg:p-[12px]">
                      <button
                        onClick={() => toggleExpanded(faq.id)}
                        className="flex gap-[12px] sm:gap-[15px] lg:gap-[18px] items-center w-auto justify-between"
                      >
                        <span className="text-[16px] sm:text-[18px] md:text-[20px] lg:text-[22px] xl:text-[24px] font-clash font-medium leading-[20px] sm:leading-[22px] md:leading-[24px] lg:leading-[26px] xl:leading-[30px] text-left text-white">
                          {faq.question}
                        </span>
                        <Image
                          src="/images/img_icon_outline_minus.svg"
                          alt="Collapse"
                          width={20}
                          height={20}
                          className="w-[16px] h-[16px] sm:w-[18px] sm:h-[18px] lg:w-[20px] lg:h-[20px]"
                        />
                      </button>
                      <p className="text-[12px] sm:text-[13px] md:text-[14px] lg:text-[15px] xl:text-[16px] font-clash font-medium leading-[16px] sm:leading-[18px] md:leading-[20px] lg:leading-[22px] xl:leading-[24px] text-left text-muted-light">
                        {faq.answer}
                      </p>
                    </div>
                  ) : (
                    // Collapsed state
                    <button
                      onClick={() => toggleExpanded(faq.id)}
                      className="flex gap-[8px] sm:gap-[9px] lg:gap-[10px] items-center w-full border-[2px] border-solid border-[#e2eaf0] rounded-[16px] p-[8px] sm:p-[10px] lg:p-[12px] text-left hover:border-[#295fd8] transition-colors duration-200"
                    >
                      <span className="text-[16px] sm:text-[18px] md:text-[20px] lg:text-[22px] xl:text-[24px] font-clash font-medium leading-[20px] sm:leading-[24px] md:leading-[26px] lg:leading-[28px] xl:leading-[32px] text-left text-white flex-1">
                        {faq.question}
                      </span>
                      <Image
                        src="/images/img_icon_outline_plus.svg"
                        alt="Expand"
                        width={20}
                        height={20}
                        className="w-[16px] h-[16px] sm:w-[18px] sm:h-[18px] lg:w-[20px] lg:h-[20px] flex-shrink-0"
                      />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
