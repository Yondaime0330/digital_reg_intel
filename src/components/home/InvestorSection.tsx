'use client';
import { useRouter } from "next/navigation";

export default function InvestorSection() {
  const router = useRouter();

  const handleScorecardClick = () => {
    // Navigate to scorecard or sign-up page
    router.push("/scorecard/create");
  };

  const handleTrialClick = () => {
    // Navigate to sign-up page
    router.push("/auth/sign-up");
  };

  return (
    <section id="investor" className="w-full bg-gradient-to-r from-[#295FD8] to-[#3FB1EA] py-16 px-4">
      <div className="max-w-3xl mx-auto text-center space-y-8">
        {/* Two lines of white text */}
        <div className="space-y-4">
          <h2 className="text-[25px] font-bold text-[#FFFFFF] leading-tight">
            You don't need another dashboard.
          </h2>
          <h2 className="text-[25px] font-bold text-[#FFFFFF] leading-tight">
            You need the answer before tomorrow's call.
          </h2>
        </div>

        {/* CTA Button */}
        <button
          onClick={handleScorecardClick}
          className="bg-white text-[#295FD8] font-semibold py-4 px-8 rounded-lg text-lg hover:bg-gray-100 transition-colors duration-200 shadow-lg"
        >
          Get Your Free Compliance Scorecard (60 seconds)
        </button>

        {/* Link below button */}
        <div>
          <button
            onClick={handleTrialClick}
            className="text-blue-200 hover:text-white underline text-base md:text-lg transition-colors duration-200"
          >
            Or start my 14-day free trial now → No card required
          </button>
        </div>
      </div>
    </section>
  );
}
