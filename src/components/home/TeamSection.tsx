'use client';
import { useRouter } from 'next/navigation';
import Image from 'next/image';

export default function TeamSection() {
  const router = useRouter();

  const steps = [
    {
      number: 1,
      mainText: "Tell us your business model and where you operate",
      subText: "4 quick questions"
    },
    {
      number: 2,
      mainText: "We identify the specific regulations that apply to your business",
      subText: "Your actual risk surface"
    },
    {
      number: 3,
      mainText: "Get your personalized risk score, priority regulations, and recommended actions",
      subText: "Walk into your next call with the answer."
    }
  ];

  const handleScorecardClick = () => {
    router.push("/scorecard/create");
  };

  return (
    <section id="credibility" className="w-full bg-white pt-12 md:pt-14 pb-16 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Section Label */}
        <p className="text-[14px] md:text-[15px] text-gray-500 uppercase tracking-wide text-left">
          HOW THE FREE COMPLIANCE SCORECARD WORKS
        </p>

        {/* Main Heading */}
        <h2 className="text-[36px] md:text-[40px] font-semibold text-black text-left mt-6 md:mt-8">
          Here's how you get the answer — in under two minutes
        </h2>

        {/* Subhead */}
        <p className="text-[18px] md:text-[20px] font-medium text-gray-700 text-left mb-8 md:mb-10">
          Three steps. Under two minutes.
        </p>

        {/* Three Steps - Horizontal Layout */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-6 mb-8">
          {steps.map((step) => (
            <div key={step.number} className="flex flex-col space-y-2">
              {/* Blue Circle with Number */}
              <div className="w-16 h-16 bg-gradient-to-r from-[#295FD8] to-[#3FB1EA] rounded-full flex items-center justify-center mb-2">
                <span className="text-[#FFFFFF] text-2xl font-bold">{step.number}</span>
              </div>
              
              {/* Main Text */}
              <p className="text-[18px] md:text-[20px] font-semibold text-black">
                {step.mainText}
              </p>
              
              {/* Sub Text */}
              <p className="text-[15px] md:text-[16px] font-normal text-gray-600">
                {step.subText}
              </p>
            </div>
          ))}
        </div>

        {/* Product Proof - Scorecard Preview */}
        <div id="scorecard-preview" className="mb-6 md:mb-8 scroll-mt-20">
          <p className="text-[14px] md:text-[15px] text-gray-500 mb-4 text-left">
            Example Compliance Scorecard Output
          </p>
          
          <div className="max-w-4xl">
            <Image
              src="/images/home/scorecard.png"
              alt="Example Compliance Scorecard Output"
              width={800}
              height={600}
              className="w-full h-auto rounded-lg"
              priority
            />
          </div>
        </div>

        {/* Call-to-Action Button */}
        <div className="flex flex-col items-center gap-2 md:gap-3">
          <button
            onClick={handleScorecardClick}
            className="bg-gradient-to-r from-[#295FD8] to-[#3FB1EA] text-[#FFFFFF] font-bold py-4 px-8 rounded-lg text-lg hover:opacity-90 transition-opacity duration-200 shadow-lg"
          >
            Get Your Free Compliance Scorecard (60 seconds)
          </button>
          <p className="text-sm text-gray-600">
            No login required. Average completion time: under 60 seconds.
          </p>
        </div>
      </div>
    </section>
  );
}
