'use client';

export default function AboutUsSection() {
  const complianceScenarios = [
    {
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      ),
      boldStatement: "You just got a 38-page compliance questionnaire from a Fortune 200 prospect",
      description: (
        <>
          And the deal stalls if you can't answer AI Act / DORA / MiCA by next week.
          <br />
          <span className="font-semibold">Section 12</span> is asking about AI Act risk classification.
        </>
      )
    },
    {
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      boldStatement: "Your lead investor dropped a surprise regulatory DD addendum",
      description: "Suddenly everyone is looking at you to explain your MiCA licensing status and SEC exposure."
    },
    {
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 002 2 2 2 0 002-2v-1a2 2 0 012-2h2.945M15 15v3a2 2 0 01-2 2H5a2 2 0 01-2-2v-3m14 0V9a2 2 0 00-2-2H5a2 2 0 00-2 2v6m14 0h2M9 7V5a2 2 0 012-2h2a2 2 0 012 2v2m-6 0h6" />
        </svg>
      ),
      boldStatement: "You're about to launch in Europe (or just realized ~20% of users are already there)",
      description: "And you have no idea which rule will fine you €35M or delay you 6 months."
    }
  ];

  return (
    <section id="about" className="w-full bg-gradient-to-b from-white to-gray-50/50 py-5 px-4">
      <div className="max-w-6xl mx-auto space-y-16">
        {/* Title - Centered with Gradient Accent */}
        <div className="text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            This is the exact moment{' '}
            <span className="bg-gradient-to-r from-[#295FD8] to-[#3FB1EA] bg-clip-text text-transparent">
              you're living right now
            </span>
          </h2>
        </div>

        {/* Three Scenarios - Modern Card Design */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 mt-6 md:mt-8">
          {complianceScenarios.map((scenario, index) => (
            <div
              key={index}
              className="group relative bg-white border-2 border-gray-200 rounded-2xl p-6 md:p-8 shadow-sm hover:shadow-xl transition-all duration-300 hover:border-[#295FD8]/50"
            >
              {/* Gradient Border on Hover */}
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-[#295FD8]/10 to-[#3FB1EA]/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
              
              <div className="relative z-10 space-y-4 text-center">
                {/* Icon with Gradient Background */}
                <div className="d-block mx-auto w-12 h-12 bg-gradient-to-r from-[#295FD8] to-[#3FB1EA] rounded-xl flex items-center justify-center text-[#FFFFFF] group-hover:scale-110 transition-transform duration-300">
                  {scenario.icon}
                </div>

                {/* Content */}
                <div className="space-y-3">
                  <p className="text-lg md:text-xl font-bold text-gray-900 leading-tight">
                    {scenario.boldStatement}
                  </p>
                  <p className="text-[16px] md:text-[17px] text-gray-600 leading-[1.55]">
                    {scenario.description}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Emotional Hook Block */}
        <div className="mt-10 md:mt-14">
          <div className="bg-[#F6F9FC] rounded-xl p-8 md:p-12 max-w-6xl mx-auto">
            <div className="space-y-4 md:space-y-5 text-left">
              <p className="text-[26px] md:text-[28px] font-semibold text-gray-900 leading-[1.3]">
                You didn't sign up to be the compliance person.
              </p>
              <p className="text-[22px] md:text-[24px] font-normal text-gray-900 leading-[1.45]">
                Now you're the one whose answer decides whether{' '}
                <span className="font-semibold">the round closes</span> — or{' '}
                <span className="font-semibold">the deal stalls</span>.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
