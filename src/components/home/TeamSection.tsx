'use client';
import { useRouter } from 'next/navigation';

export default function TeamSection() {
  const router = useRouter();

  const steps = [
    {
      number: 1,
      mainText: "Tell us your business model + jurisdictions",
      subText: "4-5 quick questions"
    },
    {
      number: 2,
      mainText: "We identify the specific regulations and guidance that apply to your business",
      subText: "Your actual risk surface"
    },
    {
      number: 3,
      mainText: "Get your personalized risk score, priority regulations, and recommended actions",
      subText: "Know exactly where to focus"
    }
  ];

  const handleScorecardClick = () => {
    router.push("/scorecard/create");
  };

  return (
    <section id="credibility" className="w-full bg-white py-16 px-4">
      <div className="max-w-6xl mx-auto space-y-12">
        {/* Main Heading */}
        <h2 className="text-3xl md:text-4xl  font-bold text-black text-center">
          Three steps. Under two minutes.
        </h2>

        {/* Three Steps - Horizontal Layout */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-6">
          {steps.map((step) => (
            <div key={step.number} className="flex flex-col items-center text-center space-y-4">
              {/* Blue Circle with Number */}
              <div className="w-16 h-16 bg-gradient-to-r from-[#295FD8] to-[#3FB1EA] rounded-full flex items-center justify-center">
                <span className="text-[#FFFFFF] text-2xl font-bold">{step.number}</span>
              </div>
              
              {/* Main Text */}
              <p className="text-lg md:text-xl font-bold text-black">
                {step.mainText}
              </p>
              
              {/* Sub Text */}
              <p className="text-sm md:text-base text-gray-600">
                {step.subText}
              </p>
            </div>
          ))}
        </div>

        {/* Product Screenshot Placeholder */}
        {/* <div className="w-full border border-gray-300 rounded-lg p-12 flex items-center justify-center min-h-[400px] bg-gray-50">
          <p className="text-black text-center">
            [PRODUCT SCREENSHOT: Scorecard output showing risk score (red/amber/green) + 3-4 flagged regulations]
          </p>
        </div> */}

        {/* Call-to-Action Button */}
        <div className="flex justify-center">
          <button
            onClick={handleScorecardClick}
            className="bg-gradient-to-r from-[#295FD8] to-[#3FB1EA] text-[#FFFFFF] font-bold py-4 px-8 rounded-lg text-lg hover:opacity-90 transition-opacity duration-200 shadow-lg"
          >
            Get Your Free Compliance Scorecard (60 seconds)
          </button>
        </div>
      </div>
    </section>
  );
}
