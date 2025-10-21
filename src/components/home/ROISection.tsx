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
  comment: string;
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
      comment: "Automated cross-agency rule tracking across U.S. & EU"
    },
    {
      id: 'consultant-fees',
      title: 'Avoid Compliance Consultant Fees',
      amount: '$50,000+',
      description: 'per engagement',
      color: 'from-[#10B981] to-[#34D399]',
      percentage: 100,
      comment: "Instant insight without $400/hour retainers"
    },
    {
      id: 'enforcement-penalties',
      title: 'Prevent Enforcement Penalties',
      amount: '$500,000+',
      description: 'potential fines',
      color: 'from-[#F59E0B] to-[#FBBF24]',
      percentage: 100,
      comment: "Catch high-risk rule changes before they become a costly problem"
    },
    {
      id: 'executive-time',
      title: 'Save Executive Hours',
      amount: '15+ hours',
      description: 'every month',
      color: 'from-[#8B5CF6] to-[#A78BFA]',
      percentage: 85,
      comment: "Stay ahead of regulatory changes with automated insights for leadership teams"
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
    // Check if user is authenticated
    if (!userId || !email) {
      // User not authenticated, redirect to sign-up with plan pre-selected
      const planParam = plan === 'yearly' ? 'yearly' : 'monthly';
      window.location.href = `/auth/sign-up?plan=${planParam}`;
      return;
    }

    // User is authenticated, use the same upgrade flow as subscription page
    try {
      const response = await fetch('/api/upgrade-subscription', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          priceId: plan, // 'yearly' or 'monthly'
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
      console.error('Upgrade failed:', error);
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
      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 md:py-14 lg:py-16">
        <div className="w-full max-w-[1080px] mx-auto">
          <h3 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold font-clash  mb-6 text-center">
            Complete Regulatory Monitoring & Insights Platform — <span className="bg-gradient-to-r from-[#295FD8] to-[#3FB1EA] bg-clip-text text-transparent">
              $395/Month
            </span>
          </h3>
          <p className="text-center  text-base sm:text-lg md:text-xl text-gray-700 font-dm font-medium mb-6">
            Less than 3 hours of compliance lawyer time.
          </p>
          {/* ROI Breakdown */}
          <div className="mb-8 sm:mb-10">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 md:gap-10">
              {roiItems.map((item, index) => (
                <div
                  key={item.id}
                  className="group relative bg-white rounded-2xl sm:rounded-3xl border border-gray-200 p-6 sm:p-7 md:p-8 shadow-sm hover:shadow-lg transition-all duration-300 hover:border-gray-300"
                  style={{
                    animationDelay: `${index * 150}ms`,
                  }}
                >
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
                    <p className="text-base sm:text-lg text-gray-600 font-dm font-medium">
                      {item.comment}
                    </p>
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
                    <span className="font-dm font-medium">14-day free trial</span>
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

          {/* Compact Pricing Options */}
          <div className=" mx-auto mt-8">
            <div className="grid grid-cols-1 md:grid-cols-2  gap-6 sm:gap-8 md:gap-10">
              {/* Yearly Plan - Recommended */}
              <div className="relative bg-gradient-to-br from-[#295FD8] to-[#3FB1EA] rounded-xl p-8 text-white">
                <div className="absolute -top-3 -right-3">
                  <div className="bg-[#10B981] text-[#FFFFFF] font-bold px-3 py-1 rounded-full text-[14px]">
                    SAVE 20%(SAVE $840)
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <h3 className="text-[25px] font-clash font-semibold text-[#FFFFFF]">Professional Yearly</h3>
                    <p className="text-blue-100 text-[15px]">Best value for long-term savings</p>
                  </div>

                  <div className="flex items-baseline gap-2">
                    <span className="text-5xl font-clash font-bold text-[#FFFFFF]">$325</span>
                    <span className="text-xl text-[#FFFFFF]">/month</span>
                  </div>

                  <Button
                    text="SELECT YEARLY"
                    className="w-full bg-white text-[#295FD8] hover:bg-gray-100 font-semibold py-3 px-6 rounded-lg transition-colors"
                    onClick={() => handleSelectYearly()}
                  />
                </div>
              </div>

              {/* Monthly Plan */}
              <div className="bg-white border-2 border-gray-200 rounded-xl p-8 hover:border-[#295FD8] transition-colors">
                <div className="space-y-4">
                  <div>
                    <h3 className="text-[25px] font-clash font-semibold text-gray-900">Professional Monthly</h3>
                    <p className="text-gray-600 text-[15px]">Flexible monthly billing</p>
                  </div>

                  <div className="flex items-baseline gap-2">
                    <span className="text-5xl font-clash font-bold text-gray-900">$395</span>
                    <span className="text-xl text-gray-600">/month</span>
                  </div>

                  <Button
                    text="SELECT MONTHLY"
                    className="w-full bg-[#295FD8] text-white hover:bg-[#1e40af] font-semibold py-3 px-6 rounded-lg transition-colors text-[#FFFFFF]"
                    onClick={() => handleSelectMonthly()}
                  />
                </div>
              </div>
            </div>

            {/* Trust indicators */}
            <div className="flex flex-wrap items-center justify-center gap-6 mt-8 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                <span>14-day free trial</span>
              </div>
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                <span>30-day money-back guarantee</span>
              </div>
            </div>
          </div>

        </div>
      </div>

    </section>
  );
}