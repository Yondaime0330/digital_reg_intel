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
        <h2 className="text-3xl md:text-4xl font-bold text-black mb-8 text-center">
          Pricing
        </h2>
        <div className="w-full max-w-[1080px] mx-auto">
          <p className="text-center text-[18px] text-gray-600 mb-2">Most teams spend $50K–$200K/year on RegTech + outside counsel to stay on top of this.</p>
          <h3 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold font-clash  mb-6 text-center">
            DigitalRegIntel is <span className="bg-gradient-to-r from-[#295FD8] to-[#3FB1EA] bg-clip-text text-transparent">
              $395/Month
            </span>
          </h3>

          {/* Compact Pricing Options */}
          <div className=" mx-auto mt-8">
            <div className="grid grid-cols-1 md:grid-cols-2  gap-6 sm:gap-8 md:gap-10">
              {/* Monthly Plan */}
              <div className="bg-white border-2 border-gray-200 rounded-xl p-8 hover:border-[#295FD8] transition-colors">
                <div className="space-y-4">
                  <div>
                    <h3 className="text-[25px] font-clash font-semibold text-gray-900">Monthly</h3>
                  </div>

                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-clash font-bold text-gray-900">$395</span>
                    <span className="text-xl text-gray-600">/ month</span>
                  </div>

                  <Button
                    text="Start 14-Day Free Trial → No card required"
                    className="w-full bg-gradient-to-r from-[#295FD8] to-[#3FB1EA] text-white hover:opacity-90 font-semibold py-3 px-6 rounded-lg transition-opacity text-[#FFFFFF]"
                    onClick={() => handleSelectMonthly()}
                  />
                </div>
              </div>

              {/* Yearly Plan - Recommended */}
              <div className="relative bg-white border-2 border-[#295FD8] rounded-xl p-8">
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <div className="bg-[#295FD8] text-[#FFFFFF] font-bold px-3 py-1 rounded-full text-[14px]">
                    Most Popular
                  </div>
                </div>

                <div className="space-y-1">
                  <div>
                    <h3 className="text-[25px] font-clash font-semibold text-gray-900">Yearly</h3>
                  </div>

                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-clash font-bold text-gray-900">$325</span>
                    <span className="text-xl text-gray-600">/ month</span>
                  </div>

                  <p className="text-sm text-gray-600">
                    ($3,900 yearly - save 20%)
                  </p>

                  <p className="text-sm text-[#295FD8] font-medium">
                    Lock in founder pricing before January increase
                  </p>

                  <Button
                    text="Start 14-Day Free Trial → No card required"
                    className="w-full bg-gradient-to-r from-[#295FD8] to-[#3FB1EA] text-white hover:opacity-90 font-semibold py-3 px-6 rounded-lg transition-opacity text-[#FFFFFF]"
                    onClick={() => handleSelectYearly()}
                  />
                </div>
              </div>
            </div>

            {/* Trust indicators */}
            <div className="flex flex-wrap items-center justify-center gap-6 mt-8 text-[14px] text-gray-600">
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                <span>Full access for 14 days</span>
              </div>
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                <span>30-day money-back guarantee</span>
              </div>
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                <span>Price locked forever if you sign up before Jan 31</span>
              </div>
            </div>
          </div>

        </div>
      </div>

    </section>
  );
}