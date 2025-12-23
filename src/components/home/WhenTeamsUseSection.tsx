'use client';

export default function WhenTeamsUseSection() {
  const triggerMoments = [
    {
      context: "Before a Series A or B diligence call",
      question: '"Are we exposed under MiCA, the AI Act, or SEC rules?"'
    },
    {
      context: "During enterprise procurement or compliance review",
      question: '"Can you confirm which EU regulations apply to you?"'
    },
    {
      context: "Planning an EU launch — or realizing users are already there",
      question: '"What changes if we touch EU users?"'
    },
    {
      context: "After legal gives a cautious or expensive answer",
      question: '"It depends — we should research this."'
    },
    {
      context: "When a board member or investor flags a new regulation",
      question: '"Is this something we need to act on now?"'
    }
  ];

  const whatTheyGet = [
    "A clear answer",
    "Which regulation applies — and why",
    "What to do next",
    "A risk signal they can trust",
    "Language they can reuse immediately"
  ];

  const whatTheyGetDetails = [
    "Yes, no, or conditional — not legal hedging",
    "Grounded in the actual regulatory text",
    "Now, later, or not at all",
    "Operational, diligence, or enforcement exposure",
    "For investors, procurement, or leadership"
  ];

  return (
    <section className="w-full bg-white py-12 md:py-14 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="mb-8 md:mb-10">
          <h2 className="text-2xl md:text-3xl font-semibold text-gray-900 mb-3 md:mb-4">
            When teams use DigitalRegIntel
          </h2>
          <p className="text-[18px] md:text-[19px] text-gray-600 leading-relaxed">
            DigitalRegIntel is used in specific moments — when a compliance question suddenly blocks a deal, a round, or a launch.
          </p>
        </div>

        {/* Two-column layout */}
        <div className="grid grid-cols-1 md:grid-cols-[55%_45%] gap-8 md:gap-12 mb-8 md:mb-10">
          {/* Left Column — Trigger Moments */}
          <div>
            <ul className="space-y-4 md:space-y-5 list-disc list-inside">
              {triggerMoments.map((moment, index) => (
                <li key={index} className="text-[16px] md:text-[17px] text-gray-900 leading-relaxed font-normal">
                  <span>{moment.context}</span>
                  <br />
                  <span className="text-gray-700">{moment.question}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Right Column — What They Get */}
          <div>
            <ul className="space-y-4 md:space-y-5">
              {whatTheyGet.map((item, index) => (
                <li key={index} className="text-[16px] md:text-[17px] text-gray-900 leading-relaxed">
                  <div className="flex items-start gap-2">
                    <svg 
                      className="w-5 h-5 text-gray-700 mt-0.5 flex-shrink-0" 
                      fill="none" 
                      stroke="currentColor" 
                      viewBox="0 0 24 24"
                    >
                      <path 
                        strokeLinecap="round" 
                        strokeLinejoin="round" 
                        strokeWidth={2} 
                        d="M5 13l4 4L19 7" 
                      />
                    </svg>
                    <div>
                      <span className="font-medium">{item}</span>
                      <br />
                      <span className="text-gray-600 text-[15px] md:text-[16px]">
                        {whatTheyGetDetails[index]}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            {/* Micro-CTA */}
            <div className="mt-6 md:mt-8">
              <a 
                href="#scorecard-preview" 
                className="text-[15px] md:text-[16px] text-gray-600 hover:text-gray-900 underline transition-colors"
              >
                See a real example below →
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Reinforcement Line */}
        <div className="text-center md:text-left">
          <p className="text-[15px] md:text-[16px] text-gray-600 leading-relaxed">
            Built for operators, founders, and Chiefs of Staff — using only official U.S. and EU regulatory sources.
          </p>
        </div>
      </div>
    </section>
  );
}

