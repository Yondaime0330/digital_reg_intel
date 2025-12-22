'use client';

interface FAQItem {
  question: string;
  answer: string;
}

export default function FAQSection() {
  const faqData: FAQItem[] = [
    {
      question: 'Do I need a lawyer or compliance background?',
      answer: 'No. DigitalRegIntel is built for operators, founders, and Chiefs of Staff who\'ve been handed compliance questions without formal legal training. The platform translates regulatory text into clear, actionable answers — with citations you can rely on.',
    },
    {
      question: 'Is this just ChatGPT with a wrapper?',
      answer: 'No. DigitalReg GPT analyzes questions against verified, official regulatory source documents only — not open-web data — and provides citation-linked answers so you can trace every claim back to the underlying regulation.',
    },
    {
      question: 'Can I cancel anytime?',
      answer: 'Yes. You can cancel at any time. There are no contracts, no hidden fees, and no cancellation calls required.',
    },
    {
      question: 'What happens after the 14-day trial?',
      answer: 'At the end of the 14-day trial, your subscription continues on either monthly or annual billing unless you cancel before the trial ends. You\'ll receive reminders before any charge is applied.',
    },
    {
      question: 'What\'s included in the FREE Compliance Scorecard?',
      answer: 'The Compliance Scorecard provides: A personalized regulatory risk score, The specific regulations that apply to your business, Prioritized next steps based on your business model and jurisdictions. The Scorecard is free to run and does not require a credit card. If you want to explore the underlying regulations, ask follow-up questions, or monitor changes over time, you can start a 14-day free trial with full platform access.',
    },
    {
      question: 'What happens to my data?',
      answer: 'We store only the information required to run your account and generate results. Your inputs are not used to train public models and are not shared with third parties.',
    },
  ];

  return (
    <section id="faq" className="w-full bg-gradient-to-b from-white to-gray-50/50 py-16 md:py-20 lg:py-24 px-4">
      <div className="max-w-5xl mx-auto space-y-12">
        {/* Section Title with Gradient */}
        <div className="text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Common{' '}
            <span className="bg-gradient-to-r from-[#295FD8] to-[#3FB1EA] bg-clip-text text-transparent">
              Questions
            </span>
          </h2>
        </div>

        {/* FAQ Items - Modern Card Design */}
        <div className="space-y-4">
          {faqData.map((faq, index) => (
            <div
              key={index}
              className="group relative bg-white border-2 border-gray-200 rounded-xl p-6 md:p-8 shadow-sm hover:shadow-lg transition-all duration-300 hover:border-[#295FD8]/50"
            >
              {/* Gradient Border on Hover */}
              <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#295FD8]/5 to-[#3FB1EA]/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
              
              <div className="relative z-10">
                <div className="flex items-start gap-4">
                  {/* Number with Gradient Background */}
                  <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-r from-[#295FD8] to-[#3FB1EA] rounded-lg flex items-center justify-center text-[#FFFFFF] font-bold text-lg group-hover:scale-110 transition-transform duration-300">
                    {index + 1}
                  </div>

                  {/* Content */}
                  <div className="flex-1 space-y-3">
                    <h3 className="text-lg md:text-xl font-bold text-gray-900 leading-tight">
                      {faq.question}
                    </h3>
                    <p className="text-[17px] md:text-[18px] text-gray-700 leading-[1.55]">
                      {faq.answer}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Additional CTA Section */}
        <div className="text-center">
          <p className="text-base md:text-lg text-gray-600 mb-2">
            Still have questions?
          </p>
          <a
            href="mailto:support@digitalregintel.com"
            className="inline-flex items-center gap-2 text-[#295FD8] hover:text-[#3FB1EA] font-semibold transition-colors duration-200"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            Contact our support team
          </a>
        </div>
      </div>
    </section>
  );
}
