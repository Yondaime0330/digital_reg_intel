'use client';
import Image from 'next/image';

export default function TeamSection() {

  const contents = [
    "Powered by a large-language model trained exclusively on U.S. & EU digital regulations — **not a generic AI chatbot**",
    "Built on a proprietary cross-agency database with **real-time change detection** and **official citations** you can trust",
    "Tracking all major US & EU agencies **daily** (SEC, CFTC, ESMA, ECB, etc. — show logos) **100% verified sources** — never blogs, never scraped text",
    "Unlike Google Alerts — which misses most regulatory updates and provides raw links with no context — **DigitalRegIntel delivers clear, prioritized business impact**"
  ]

  // Function to render text with bold formatting
  const renderTextWithBold = (text: string) => {
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, index) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={index}>{part.slice(2, -2)}</strong>;
      }
      return part;
    });
  };

  return (
    <section className="w-full mx-auto px-4 sm:px-6 md:px-8 lg:px-12 xl:px-16 py-8 sm:py-10 md:py-12 lg:py-14 xl:py-16" id="credibility">
      <div className="flex flex-col lg:flex-row gap-6 sm:gap-8 md:gap-10 lg:gap-12 xl:gap-14 justify-center items-stretch w-full max-w-[1080px] mx-auto">
        {/* Left Content */}
        <div className="flex flex-col gap-3 sm:gap-4 md:gap-5 lg:gap-6 w-full lg:w-1/2 justify-center">
          <ul className="space-y-3">
            {contents.map((item, index) => (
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
                <span className="text-gray-700 text-[16px] font-dm font-medium leading-relaxed">
                  {renderTextWithBold(item)}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Agency Logos */}
        <div className="w-full lg:w-[48%] flex justify-center lg:justify-end items-center">
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-6 sm:p-8 shadow-lg border border-blue-100">
            <div className="text-center mb-6">
              {/* <h3 className="text-lg font-semibold text-gray-800 mb-2">Trusted by Leading Agencies</h3> */}
              <p className="text-[16px] text-gray-600">Real-time monitoring across major regulatory bodies</p>
            </div>
            <div className="grid grid-cols-2 gap-6 sm:gap-8 w-full max-w-[500px]">
              {/* Row 1 */}
              <div className="flex justify-center items-center bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow duration-300">
                <Image
                  src="/images/agency-logos/1.png"
                  alt="CFTC Logo"
                  width={160}
                  height={100}
                  className="h-auto object-contain"
                  priority={false}
                />
              </div>
              <div className="flex justify-center items-center bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow duration-300">
                <Image
                  src="/images/agency-logos/2.png"
                  alt="SEC Logo"
                  width={160}
                  height={100}
                  className="h-auto object-contain"
                  priority={false}
                />
              </div>
              {/* Row 2 */}
              <div className="flex justify-center items-center bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow duration-300">
                <Image
                  src="/images/agency-logos/3.png"
                  alt="ESMA Logo"
                  width={160}
                  height={100}
                  className="h-auto object-contain"
                  priority={false}
                />
              </div>
              <div className="flex justify-center items-center bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow duration-300">
                <Image
                  src="/images/agency-logos/4.png"
                  alt="ECB Logo"
                  width={160}
                  height={100}
                  className="h-auto object-contain"
                  priority={false}
                />
              </div>
              {/* Row 3 */}
              <div className="flex justify-center items-center bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow duration-300">
                <Image
                  src="/images/agency-logos/5.png"
                  alt="FTC Logo"
                  width={160}
                  height={100}
                  className="h-auto object-contain"
                  priority={false}
                />
              </div>
              <div className="flex justify-center items-center bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow duration-300">
                <Image
                  src="/images/agency-logos/6.png"
                  alt="European Commission Logo"
                  width={160}
                  height={100}
                  className="h-auto object-contain"
                  priority={false}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}