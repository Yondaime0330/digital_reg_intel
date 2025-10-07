'use client';
import { useState, useEffect } from 'react';
import Button from '@/components/ui/Button';
import { useRouter } from "next/navigation"
import toast from 'react-hot-toast';
interface ROIItem {
  id: string;
  title: string;
  amount: string;
  description: string;
  color: string;
  percentage: number;
}

export default function ROISection() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [animatedPercentages, setAnimatedPercentages] = useState<{ [key: string]: number }>({});

  const [email, setEmail] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    const fetchUserData = async () => {
      const storedUser = localStorage.getItem('user');
      const user = storedUser ? JSON.parse(storedUser) : null;

      if (!user) {
        console.error('User not logged in');
        return;
      }

      setUserId(user.id);
      setEmail(user.email);
    };

    fetchUserData();
  }, []);

  // Prevent hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  const roiItems: ROIItem[] = [
    {
      id: 'legal-monitoring',
      title: 'Replace Legal Monitoring Services',
      amount: '$5,000',
      description: 'per month',
      color: 'from-[#295FD8] to-[#3FB1EA]',
      percentage: 95,
    },
    {
      id: 'consultant-fees',
      title: 'Avoid Compliance Consultant Fees',
      amount: '$50,000+',
      description: 'per engagement',
      color: 'from-[#10B981] to-[#34D399]',
      percentage: 100,
    },
    {
      id: 'enforcement-penalties',
      title: 'Prevent Enforcement Penalties',
      amount: '$500,000+',
      description: 'potential fines',
      color: 'from-[#F59E0B] to-[#FBBF24]',
      percentage: 100,
    },
    {
      id: 'executive-time',
      title: 'Save Executive Hours',
      amount: '15+ hours',
      description: 'every month',
      color: 'from-[#8B5CF6] to-[#A78BFA]',
      percentage: 85,
    },
  ];

  // Animate percentages on mount
  useEffect(() => {
    if (!mounted) return;

    const timer = setTimeout(() => {
      const animated: { [key: string]: number } = {};
      roiItems.forEach((item) => {
        animated[item.id] = item.percentage;
      });
      setAnimatedPercentages(animated);
    }, 500);

    return () => clearTimeout(timer);
  }, [mounted, roiItems]);


  const handleUpgrade = async (plan: string) => {
    if (!email || !userId) {
      toast.error('User details missing');
      return;
    }

    try {
      const response = await fetch('/api/upgrade-subscription', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          priceId: plan, // dynamic!
          userId: userId,
          email: email,
        }),
      });

      const data = await response.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        toast.error('No URL returned from Stripe');
      }
    } catch (error) {
      toast.error('Upgrade failed');
    }
  };

  const handleSelectYearly = (): void => {
    handleUpgrade('yearly')
  };

  const handleSelectMonthly = (): void => {
    handleUpgrade('monthly');
  };

  return (
    <section className="w-full relative bg-gradient-to-b from-white to-gray-50/50" id="pricing">
      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 md:py-24 lg:py-28">
        <div className="w-full max-w-[1080px] mx-auto">
          <h3 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold font-clash  mb-6 text-center">
            Complete Regulatory Monitoring & Insights Platform — $225/month
          </h3>
          <p className="text-center  text-base sm:text-lg md:text-xl text-gray-700 font-dm font-medium mb-8">
            Less than 2 hours of compliance lawyer time.
          </p>
          {/* ROI Breakdown */}
          <div className="mb-12 sm:mb-16">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 md:gap-10">
              {roiItems.map((item, index) => (
                <div
                  key={item.id}
                  className="group relative bg-white rounded-2xl sm:rounded-3xl border border-gray-200 p-6 sm:p-7 md:p-8 shadow-sm hover:shadow-lg transition-all duration-300 hover:border-gray-300"
                  style={{
                    animationDelay: `${index * 150}ms`,
                  }}
                >
                  {/* Visual Bar Chart */}
                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-sm font-dm font-medium text-gray-600">
                        Cost Savings
                      </span>
                      <span className="text-sm font-dm font-semibold text-gray-900">
                        {item.percentage}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                      <div
                        className={`h-full bg-gradient-to-r ${item.color} rounded-full transition-all duration-1000 ease-out`}
                        style={{
                          width: mounted ? `${animatedPercentages[item.id] || 0}%` : '0%',
                        }}
                      />
                    </div>
                  </div>

                  {/* Content */}
                  <div className="space-y-3">
                    <h4 className="text-lg sm:text-xl md:text-2xl font-clash font-medium text-gray-900 leading-tight">
                      {item.title}
                    </h4>

                    <div className="flex items-baseline gap-2">
                      <span className={`text-2xl sm:text-3xl md:text-4xl font-clash font-bold bg-gradient-to-r ${item.color} bg-clip-text text-transparent`}>
                        {item.amount}
                      </span>
                      <span className="text-base sm:text-lg text-gray-600 font-dm font-medium">
                        {item.description}
                      </span>
                    </div>
                  </div>

                  {/* Hover Effect Gradient Border */}
                  <div className={`absolute inset-0 rounded-2xl sm:rounded-3xl bg-gradient-to-r ${item.color} opacity-0 group-hover:opacity-10 transition-opacity duration-300 pointer-events-none`} />
                </div>
              ))}
            </div>
          </div>

          {/* <div className="text-center bg-gradient-to-r from-[#295FD8]/5 to-[#3FB1EA]/5 rounded-2xl sm:rounded-3xl p-8 sm:p-10 md:p-12 border border-[#295FD8]/20">
            <div className="max-w-[600px] mx-auto space-y-6">
              <h3 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-clash font-medium text-gray-900">
                Start Saving Today
              </h3>
              <p className="text-base sm:text-lg text-gray-700 font-dm font-medium leading-relaxed">
                Join hundreds of executives who've transformed regulatory compliance from a cost center into a competitive advantage.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6 pt-4">
                <Button
                  onClick={() => router.push("/auth/sign-up")}
                  className="w-full sm:w-auto py-3 sm:py-4 px-8 sm:px-10 md:px-12 bg-gradient-to-r from-[#295FD8] to-[#3FB1EA] font-bold text-sm sm:text-base uppercase rounded-full hover:shadow-xl transition-all duration-300 transform hover:scale-105 text-[#FFFFFF]"
                >
                  START 14-DAY FREE TRIAL
                </Button>

                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <div className="flex items-center gap-2">
                    <svg
                      className="w-4 h-4 flex-shrink-0"
                      fill="none"
                      stroke="url(#gradient-check)"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <defs>
                        <linearGradient id="gradient-check" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#295FD8" />
                          <stop offset="100%" stopColor="#3FB1EA" />
                        </linearGradient>
                      </defs>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                    <span className="font-dm font-medium">No credit card</span>
                  </div>
                  <span className="text-gray-400">•</span>
                  <div className="flex items-center gap-2">
                    <svg
                      className="w-4 h-4 flex-shrink-0"
                      fill="none"
                      stroke="url(#gradient-shield)"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <defs>
                        <linearGradient id="gradient-shield" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#295FD8" />
                          <stop offset="100%" stopColor="#3FB1EA" />
                        </linearGradient>
                      </defs>
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    <span className="font-dm font-medium">30-day guarantee</span>
                  </div>
                </div>
              </div>
            </div>
          </div> */}

          <div className="flex flex-col md:flex-row items-center justify-center gap-8 sm:gap-10 md:gap-12 lg:gap-[50px] mt-12 sm:mt-16">
            {/* Yearly Plan */}
            <div className=" w-full flex flex-col items-center justify-center">
              <div className="relative w-full max-w-[560px]">
                {/* Save Badge - Starburst */}
                <div className="absolute -top-[20%] -right-[5%] z-10">
                  <img
                    src={'/images/home/brand-new.png'}
                    alt="Save 25%"
                    className="w-20 sm:w-24 md:w-28 lg:w-[120px] h-20 sm:h-24 md:h-28 lg:h-[120px]"
                  />
                </div>

                {/* Yearly Plan Card */}
                <div className="relative w-full bg-[#191E2B] rounded-2xl sm:rounded-3xl lg:rounded-[16px] p-6 sm:p-7 md:p-8 lg:p-[32px] shadow-lg">
                  <div className="flex flex-col gap-4 sm:gap-5 md:gap-6 lg:gap-[24px]">
                    {/* Plan Title and Savings */}
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-[8px]">
                      <h3 className="text-lg sm:text-xl md:text-2xl lg:text-[24px] font-clash font-medium text-[#FFFFFF]">
                        Professional Yearly
                      </h3>
                      <span className="text-sm sm:text-base md:text-lg lg:text-[20px] font-clash font-medium text-[#3fb1ea]">
                        (Save up to $2000 a year)
                      </span>
                    </div>

                    {/* Price and Button */}
                    <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 sm:gap-6">
                      <div className="flex flex-col items-baseline gap-1 sm:gap-2 lg:gap-[8px]">
                        <h4 className="text-4xl sm:text-5xl md:text-6xl lg:text-[64px] font-clash font-medium text-[#FFFFFF] leading-[1]">
                          $167
                        </h4>
                        <span className="text-lg sm:text-xl md:text-2xl lg:text-[24px] font-clash font-medium text-[#FFFFFF]">
                          /Month
                        </span>
                      </div>

                      <Button
                        text="SELECT YEARLY"
                        className="text-xs sm:text-sm lg:text-[14px] font-semibold leading-tight text-center bg-[#ffffff] text-[#000000] hover:bg-[#ffffff] hover:text-[#000000] uppercase border-none rounded-2xl lg:rounded-[24px] px-6 sm:px-7 md:px-8 lg:px-[32px] py-2 sm:py-3 lg:py-[12px] w-auto"
                        onClick={() => handleSelectYearly()}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Monthly Plan */}
            <div className="w-full flex flex-col items-center justify-center">
              <div className="relative w-full max-w-[560px]">
                <div className="w-full bg-main border-2 sm:border-3 md:border-4 border-[#295fd8] rounded-2xl sm:rounded-3xl lg:rounded-[16px] p-6 sm:p-7 md:p-8 lg:p-[32px] shadow-sm">
                  <div className="flex flex-col gap-4 sm:gap-5 md:gap-6 lg:gap-[24px]">
                    {/* Plan Title */}
                    <h3 className="text-lg sm:text-xl md:text-2xl lg:text-[24px] font-clash font-medium text-white">
                      Professional Monthly
                    </h3>

                    {/* Price and Button */}
                    <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 sm:gap-6">
                      <div className="flex flex-col items-baseline gap-1 sm:gap-2 lg:gap-[8px]">
                        <h4 className="text-4xl sm:text-5xl md:text-6xl lg:text-[64px] font-clash font-medium text-white leading-[1]">
                          $225
                        </h4>
                        <span className="text-base sm:text-lg md:text-xl lg:text-[20px] font-clash font-medium text-white">
                          /Month
                        </span>
                      </div>

                      <Button
                        text="SELECT MONTHLY"
                        className="text-xs sm:text-sm lg:text-[14px] font-semibold leading-tight text-center text-[var(--button-primary-text)] uppercase bg-[#295fd8] border-none rounded-2xl lg:rounded-[24px] px-6 sm:px-7 md:px-8 lg:px-[32px] py-2 sm:py-3 lg:py-[12px] w-auto "
                        onClick={() => handleSelectMonthly()}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Disclaimer */}
          </div>

        </div>
      </div>

    </section>
  );
}