'use client';
import Image from 'next/image';

export default function TeamSection() {

  const contents = [
    "<li>Powered by a large-language model trained exclusively on U.S. & EU digital regulations — <b>not a generic AI chatbot</b></li>",
    "<li>Built on a proprietary cross-agency database with <b>real-time change detection and official citations</b> you can trust</li>",
    "<li>Tracking all major US & EU agencies <b>daily</b> (SEC, CFTC, ESMA, ECB, etc. — show logos)<b>100% verified sources</b> — never blogs, never scraped text</li>",
    "<li>Unlike Google Alerts — which misses most regulatory updates and provides raw links with no context — <b>DigitalRegIntel delivers clear, prioritized business impact</b></li>"
  ]

  return (
    <section className="w-full mx-auto px-4 sm:px-6 md:px-8 lg:px-12 xl:px-16 py-12 sm:py-16 md:py-20 lg:py-24 xl:py-28">
      <div className="flex flex-col lg:flex-row gap-8 sm:gap-10 md:gap-12 lg:gap-16 xl:gap-20 justify-center items-stretch w-full max-w-[1080px] mx-auto">
        {/* Left Content */}
        <div className="flex flex-col gap-3 sm:gap-4 md:gap-5 lg:gap-6 w-full lg:w-1/2 justify-center">
          <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-3xl xl:text-3xl font-clash font-medium leading-tight sm:leading-tight md:leading-tight lg:leading-tight xl:leading-tight text-left text-white">
            Built By a Team That Understands Both Sides of Regulations
          </h2>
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
                <span className="text-gray-700 text-sm sm:text-base font-dm font-medium leading-relaxed" dangerouslySetInnerHTML={{ __html: item }}></span>
              </li>
            ))}
          </ul>
        </div>

        {/* Right Image */}
        <div className="w-full lg:w-[48%] flex justify-center lg:justify-end items-center">
          <img
            src="/images/img_right_image.png"
            alt="Team working on regulatory intelligence"
            className="w-full max-w-[300px] sm:max-w-[350px] md:max-w-[400px] lg:max-w-[400px] xl:max-w-[400px] h-auto object-contain"
          />
        </div>
      </div>
    </section>
  )
}