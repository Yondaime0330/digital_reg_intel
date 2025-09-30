'use client';
import { useState, useEffect } from 'react';
import Image from 'next/image';

import Button from '../ui/Button';
import DashboardCards from './DashboardCards';
import { useRouter } from 'next/navigation';

export default function ProfileSettingsPage() {
  const router = useRouter();
  const [cards, setCards] = useState([
    {
      icon: '/images/dashboard/card1-icon.png',
      count: 0,
      label: 'of Compliance Readiness Scorecards',
      border: 'border-[#edf3fc] dark:border-[#1e3a8a]',
      darkBorder: 'dark:border-blue-800',
    },
    {
      icon: '/images/dashboard/card2-icon.png',
      count: 0,
      label: 'of High Risk Areas Identified',
      border: 'border-[#ffeff0] dark:border-[#7f1d1d]',
      darkBorder: 'dark:border-red-800',
    },
    {
      icon: '/images/dashboard/card3-icon.png',
      count: 0,
      label: 'of Medium Risk Areas Identified',
      border: 'border-[#fff6ec] dark:border-[#92400e]',
      darkBorder: 'dark:border-yellow-800',
    },
    {
      icon: '/images/dashboard/card4-icon.png',
      count: 0,
      label: 'of Low Risk Areas Identified',
      border: 'border-[#edfbf2] dark:border-[#14532d]',
      darkBorder: 'dark:border-green-800',
    },
  ]);
  const [userName, setUserName] = useState<string>('');
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        // Get current user from localStorage
        const storedUser = localStorage.getItem('user');
        if (!storedUser) {
          console.error('No user found');
          return;
        }

        const user = JSON.parse(storedUser);
        setUserId(user.id);

        // Fetch user's company data first
        const token = localStorage.getItem('access_token');
        const reportResponse = await fetch(`/api/dashboard/reports?userId=${user.id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!reportResponse.ok) return;

        const reportData = await reportResponse.json();
        let companyId = null;
        if (reportData?.length) {
          const uniqueCompanyIds = Array.from(
            new Set(reportData.map((item: any) => item.company_id))
          );
          companyId = uniqueCompanyIds[0];
        }

        // Fetch dashboard stats
        const statsResponse = await fetch(
          `/api/dashboard/stats?userId=${user.id}${companyId ? `&companyId=${companyId}` : ''}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        if (!statsResponse.ok) return;

        const stats = await statsResponse.json();

        setCards([
          { ...cards[0], count: stats.total },
          { ...cards[1], count: stats.high },
          { ...cards[2], count: stats.medium },
          { ...cards[3], count: stats.low },
        ]);
      } catch (error) {
        console.error('Error in fetchReports:', error);
      }
    };

    fetchReports();
  }, []);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        // Get current user session
        const storedUser = localStorage.getItem('user');
        const session = storedUser ? { user: JSON.parse(storedUser) } : null;
        if (!session?.user?.id) {
          console.error('No user session found');
          return;
        }

        const userId = session.user.id;

        // Fetch user profile data
        const profileData = session.user;

        if (!profileData) {
          console.error('Error fetching user profile: no user data');
          return;
        }

        if (profileData?.username) {
          setUserName(profileData.username);
        }
      } catch (error) {
        console.error('Error in fetchUserData:', error);
      }
    };

    fetchUserData();
  }, []);

  return (
    <section className="flex flex-col lg:flex-row max-w-[1440px] mx-auto px-6 gap-[24px] py-[70px] lg:py-[20px]">
      {/* Page Title */}
      <div className="flex flex-col gap-[16px]">
        <h1 className="text-xl font-semibold text-[20px] text-left text-white items-center gap-[6px]">
          Hey {userName || 'User'} -{' '}
          <span className="text-[16px] font-normal text-white">
            here's what's happening with your activities today
          </span>
        </h1>
        <div className="flex flex-col gap-[16px]">
          <p className="text-[14px] font-bold text-white">Compliance Summary</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-[16px]">
          {cards.map((card, index) => (
            <div
              key={index}
              className={`flex flex-col flex-1 items-center gap-[12px] px-[16px] py-[16px] bg-secondary dark:bg-gray-800 rounded-[16px] border-[3px] ${card.border} text-black dark:text-white`}
            >
              <div className="flex w-full justify-between items-center">
                <p className="text-[24px] font-bold text-white">{card.count}</p>
                <Image src={card.icon} alt={card.label} width={32} height={32} />
              </div>
              <p className={`text-[12px] uppercase font-normal text-white`}>{card.label}</p>
            </div>
          ))}
        </div>

        {/* Informational message below the cards */}
        <div className="flex items-center bg-secondary dark:bg-gray-800 rounded-[16px] text-blue-800 dark:text-blue-300 px-[12px] py-[8px] text-[12px] gap-[12px]">
          <Image src={'/images/dashboard/lamp.png'} alt={'lamp page'} width={32} height={32} />
          Based on your latest compliance readiness scorecard. Update your profile or re-run your
          compliance readiness scorecard for more accurate risk tracking.
        </div>
        <DashboardCards userId={userId} />
      </div>
      <div className="flex flex-row w-full flex-col sm:flex-row lg:flex-col gap-[16px] lg:max-w-[260px] items-start justify-between lg:justify-start w-full lg:w-auto">
        <div className="flex flex-col lg:min-h-[270px] bg-secondary dark:bg-gray-800 px-[16px] py-[16px] rounded-[12px] bg-no-repeat bg-contain lg:bg-[url(/images/dashboard/welcome.png)]">
          <div className="mt-auto">
            <h1 className="text-[20px] font-bold text-black dark:text-white">
              Welcome to Digital RegIntel
            </h1>
            <p className="text-[12px] text-white">
              Track rule changes. Understand risks. Make faster, smarter compliance decisions —
              powered by real-time AI.
            </p>
          </div>
        </div>
        <div className="w-full flex flex-col bg-secondary dark:bg-gray-800 px-[16px] py-[16px] rounded-[12px] gap-[16px]">
          <Image src={'/images/dashboard/avatar1.png'} alt={'lamp page'} width={32} height={32} />
          <div className="flex flex-col">
            <h1 className="text-[14px] font-bold text-black dark:text-white">Ask RegIntelX</h1>
            <p className="text-[12px] text-white">
              Get real-time answers to your regulatory questions — anytime.
            </p>
          </div>
          <div className="flex justify-between items-end">
            <div className="flex flex-col">
              <h1 className="text-[14px] font-bold text-black dark:text-white">Try:</h1>
              <p className="text-[10px] text-white">• Latest SEC crypto changes?</p>
              <p className="text-[10px] text-white">• Does the AI Act apply to DeFi?</p>
            </div>
            <Button onClick={() => router.push('/regintelx')}>Ask</Button>
          </div>
        </div>
        <div className="flex flex-col bg-secondary dark:bg-gray-800 px-[16px] py-[16px] rounded-[12px] gap-[16px]">
          <Image src={'/images/dashboard/avatar2.png'} alt={'lamp page'} width={32} height={32} />
          <div className="flex flex-col gap-[4px]">
            <h1 className="text-[16px] font-bold text-black dark:text-white">
              Compliance Readiness Scorecard
            </h1>
            <p className="text-[12px] text-white">
              Get a personalized compliance roadmap based on your company's size, sector, and
              product focus. Complete the compliance readiness scorecard to unco
            </p>
          </div>
          <Button onClick={() => router.push('/scorecard/assessment')}>
            Run Readliness Scorecard
          </Button>
        </div>
      </div>
    </section>
  );
}
