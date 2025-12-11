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
      description: "And the deal stalls if you can't answer AI Act / DORA / MICA by next week."
    },
    {
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      boldStatement: "Your lead investor dropped a surprise regulatory DD addendum",
      description: "Suddenly everyone is looking at you to explain SEC token rules, MICA licensing, or AMLR."
    },
    {
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 002 2 2 2 0 002-2v-1a2 2 0 012-2h2.945M15 15v3a2 2 0 01-2 2H5a2 2 0 01-2-2v-3m14 0V9a2 2 0 00-2-2H5a2 2 0 00-2 2v6m14 0h2M9 7V5a2 2 0 012-2h2a2 2 0 012 2v2m-6 0h6" />
        </svg>
      ),
      boldStatement: "You're about to launch in Europe (or just realized 18% of users are already there)",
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
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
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
                  <p className="text-base md:text-lg text-gray-600 leading-relaxed">
                    {scenario.description}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Concluding Text - Enhanced Design */}
        <div className="relative">
          {/* Background Gradient Box */}
          <div className="bg-gradient-to-r from-[#295FD8]/5 to-[#3FB1EA]/5 rounded-2xl p-8 md:p-12 border border-[#295FD8]/20">
            <div className="space-y-6 text-center">
              <p className="text-2xl md:text-3xl lg:text-4xl font-bold text-gray-900 leading-tight">
                You didn't sign up to be the compliance person.
              </p>
              <p className="text-2xl md:text-3xl lg:text-4xl font-bold text-gray-900 leading-tight">
                You just became the one whose answer decides whether{' '}
                <span className="bg-gradient-to-r from-[#295FD8] to-[#3FB1EA] bg-clip-text text-transparent">
                  the round closes
                </span>{' '}
                or{' '}
                <span className="bg-gradient-to-r from-[#295FD8] to-[#3FB1EA] bg-clip-text text-transparent">
                  the deal stalls
                </span>
                .
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
