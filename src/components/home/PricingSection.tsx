'use client';
import { useState, useEffect } from 'react';
import Image from 'next/image';
import Button from 'components/ui/Button';
import toast from 'react-hot-toast';

export default function PricingSection() {
  const [selectedPlan, setSelectedPlan] = useState<'yearly' | 'monthly'>('yearly');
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

  const perks = [
    'Instant DigitalReg Scorecard (worth $10K+)',
    'Regulatory Intelligence GPT (DigitalRegIntel)',
    'Monday Regulatory Intelligence Email',
    'Daily RegMonitor Feed',
    '2000+ AI/Crypto/DeFi Regulations Database',
    'US Federal + EU Multi-Jurisdictional Coverage',
    '14-Day Free Trial',
    '30-Day Money Back Guarantee',
    'Email Support',
  ];

  return (
    <section className="w-full mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 md:py-24 lg:py-[100px]  overflow-x-hidden">
      <div className="w-full max-w-[1080px] mx-auto flex flex-col gap-8 sm:gap-10 md:gap-12 lg:gap-[50px] items-center w-full">
        {/* Section Title */}
        <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-[56px] font-clash font-medium leading-tight sm:leading-tight md:leading-tight lg:leading-tight xl:leading-[69px] text-center text-[#181d2a]">
          Pricing
        </h2>

        {/* Pricing Content */}
        <div className="flex flex-col lg:flex-row items-start w-full gap-8 sm:gap-10 md:gap-12 lg:gap-[50px]">
          {/* Left Side - Pricing Plans */}
          <div className="flex flex-col gap-4 sm:gap-5 md:gap-6 lg:gap-[24px] w-full lg:w-[60%]">
            {/* Yearly Plan */}
            <div className="relative w-full flex flex-col items-center justify-center">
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
                      <h3 className="text-lg sm:text-xl md:text-2xl lg:text-[24px] font-clash font-medium text-white">
                        Professional Yearly
                      </h3>
                      <span className="text-sm sm:text-base md:text-lg lg:text-[20px] font-clash font-medium text-[#3fb1ea]">
                        (Save up to $2000 a year)
                      </span>
                    </div>

                    {/* Price and Button */}
                    <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 sm:gap-6">
                      <div className="flex flex-col items-baseline gap-1 sm:gap-2 lg:gap-[8px]">
                        <h4 className="text-4xl sm:text-5xl md:text-6xl lg:text-[64px] font-clash font-medium text-white leading-[1]">
                          $167
                        </h4>
                        <span className="text-lg sm:text-xl md:text-2xl lg:text-[24px] font-clash font-medium text-white">
                          /Month
                        </span>
                      </div>

                      <Button
                        text="SELECT YEARLY"
                        className="text-xs sm:text-sm lg:text-[14px] font-semibold leading-tight text-center bg-[#ffffff] text-[#000000] hover:bg-[#ffffff] hover:text-[#000000] uppercase border-none rounded-2xl lg:rounded-[24px] px-6 sm:px-7 md:px-8 lg:px-[32px] py-2 sm:py-3 lg:py-[12px] w-auto"
                        onClick={handleSelectYearly}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Monthly Plan */}
            <div className="flex flex-col items-center justify-center">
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
                        onClick={handleSelectMonthly}
                      />
                    </div>
                  </div>
                </div>
                <p className="mt-[10px] text-sm sm:text-base lg:text-[16px] font-dm font-medium text-[#8493a3] mt-2 lg:mt-[8px]">
                  *14-day free trial · 30-day money-back guarantee
                </p>
              </div>
            </div>

            {/* Disclaimer */}
          </div>

          {/* Right Side - Perks & Benefits */}
          <div className="flex flex-col gap-3 sm:gap-4 lg:gap-[16px] w-full lg:w-[40%]">
            <h3 className="text-lg sm:text-xl md:text-2xl lg:text-[24px] font-clash font-medium text-white">
              Perks & Benefit
            </h3>

            <div className="flex flex-col gap-2 sm:gap-3 lg:gap-[8px]">
              {perks.map((perk, index) => (
                <div
                  key={index}
                  className="flex items-center gap-2 sm:gap-3 lg:gap-[10px] w-full bg-gray-50 border border-[#e2eaf0] rounded-xl lg:rounded-[12px] px-3 sm:px-4 lg:px-[16px] py-2 sm:py-3 lg:py-[10px]"
                >
                  <Image
                    src="/images/img_icon_solid_badge_check.svg"
                    alt="Included"
                    width={20}
                    height={20}
                    className="w-4 sm:w-5 lg:w-[20px] h-4 sm:h-5 lg:h-[20px] flex-shrink-0"
                  />
                  <span className="text-sm sm:text-base lg:text-[16px] font-clash font-medium text-[#555555] leading-tight sm:leading-tight lg:leading-[20px]">
                    {perk}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
