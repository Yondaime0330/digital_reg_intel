'use client';
import { useRouter } from "next/navigation";

export default function FeaturesSection() {
  const router = useRouter();

  const features = [
    {
      heading: "DigitalReg GPT",
      description: "Ask anything, get cited answers in under 60 seconds"
    },
    {
      heading: "Weekly Enforcement Index + personalized brief",
      description: "Know where regulators are striking next"
    },
    {
      heading: "Monitor",
      description: "Real-time feed customized to your agencies, topics, and risk areas"
    }
  ];

  const handleTrialClick = () => {
    router.push("/auth/sign-up");
  };

  return (
    <section id="features" className="w-full bg-white py-16 px-4">
      <div className="max-w-4xl mx-auto space-y-12">
        {/* Title and Subtitle */}
        <div className="text-center space-y-3">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
            What you unlock in the 14-day trial
          </h2>
          <p className="text-lg md:text-xl text-gray-600">
            After your Scorecard, unlock the full platform:
          </p>
        </div>

        {/* Feature List */}
        <div className="space-y-6">
          {features.map((feature, index) => (
            <div key={index} className="flex items-start gap-4">
              {/* Checkmark Icon with Blue Gradient */}
              <div className="flex-shrink-0 mt-1">
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke={`url(#checkmark-gradient-${index})`}
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <defs>
                    <linearGradient id={`checkmark-gradient-${index}`} x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#295FD8" />
                      <stop offset="100%" stopColor="#3FB1EA" />
                    </linearGradient>
                  </defs>
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
              
              {/* Feature Content */}
              <div className="flex-1">
                <p className="text-lg md:text-xl font-bold text-gray-900 mb-1">
                  {feature.heading}
                </p>
                <p className="text-base md:text-lg text-gray-700">
                  {feature.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Product Screenshot Placeholder */}
        {/* <div className="w-full border border-gray-300 rounded-lg p-12 flex items-center justify-center min-h-[400px] bg-gray-50">
          <p className="text-black text-center">
            [PRODUCT SCREENSHOT: DigitalReg GPT response with visible CELEX citation]
          </p>
        </div> */}

        {/* Call-to-Action Button */}
        <div className="flex justify-center">
          <button
            onClick={handleTrialClick}
            className="bg-gradient-to-r from-[#295FD8] to-[#3FB1EA] text-[#FFFFFF] font-bold py-4 px-8 rounded-lg text-lg hover:opacity-90 transition-opacity duration-200 shadow-lg"
          >
            Start 14-Day Free Trial Today
          </button>
        </div>
      </div>
    </section>
  );
}
