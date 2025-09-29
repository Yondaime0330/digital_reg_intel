"use client"
import { useState, useEffect } from 'react'
import Image from 'next/image';

import Button from '../ui/Button';
import DashboardCards from "./DashboardCards"
import { supabase } from '@/lib/supabaseClient';
import { useRouter } from 'next/navigation';

export default function ProfileSettingsPage() {
    const router = useRouter();
    const [cards, setCards] = useState([
        {
            icon: "/images/dashboard/card1-icon.png",
            count: 0,
            label: "of Compliance Readiness Scorecards",
            border: "border-[#edf3fc] dark:border-[#1e3a8a]",
            darkBorder: "dark:border-blue-800",
        },
        {
            icon: "/images/dashboard/card2-icon.png",
            count: 0,
            label: "of High Risk Areas Identified",
            border: "border-[#ffeff0] dark:border-[#7f1d1d]",
            darkBorder: "dark:border-red-800",
        },
        {
            icon: "/images/dashboard/card3-icon.png",
            count: 0,
            label: "of Medium Risk Areas Identified",
            border: "border-[#fff6ec] dark:border-[#92400e]",
            darkBorder: "dark:border-yellow-800",
        },
        {
            icon: "/images/dashboard/card4-icon.png",
            count: 0,
            label: "of Low Risk Areas Identified",
            border: "border-[#edfbf2] dark:border-[#14532d]",
            darkBorder: "dark:border-green-800",
        },
    ]);
    const [userName, setUserName] = useState<string>('');
    const [userId, setUserId] = useState<string | null>(null);

    useEffect(() => {
        const fetchReports = async () => {
            try {
                // Get current user session
                const { data: { session } } = await supabase.auth.getSession();
                if (!session?.user?.id) {
                    console.error("No user session found");
                    return;
                }

                const userId = session.user.id;
                setUserId(userId); // Store userId in state

                // Fetch user's company data first
                const { data: reportData, error: reportError } = await supabase
                    .from('compliance_reports')
                    .select('company_id')
                    .eq('user_id', userId);

                let companyId = null;
                if (!reportError && reportData?.length) {
                    const uniqueCompanyIds = [...new Set(reportData.map((item) => item.company_id))];
                    companyId = uniqueCompanyIds[0];
                }

                // Fetch compliance reports for the company
                const { data, error } = await supabase
                    .from("compliance_reports")
                    .select("compliance_score")
                    .eq("company_id", companyId);

                if (error) {
                    console.error("Error fetching compliance reports:", error);
                    return;
                }

                let total = 0,
                    low = 0,
                    medium = 0,
                    high = 0;

                data?.forEach((report) => {
                    const score = Number(report.compliance_score ?? 0);
                    total += 1;
                    if (score <= 3) low += 1;
                    else if (score <= 6) medium += 1;
                    else if (score <= 10) high += 1;
                });

                setCards([
                    { ...cards[0], count: total },
                    { ...cards[1], count: high },
                    { ...cards[2], count: medium },
                    { ...cards[3], count: low },
                ]);
            } catch (error) {
                console.error("Error in fetchReports:", error);
            }
        };

        fetchReports();
    }, []);

    useEffect(() => {
        const fetchUserData = async () => {
            try {
                // Get current user session
                const { data: { session } } = await supabase.auth.getSession();
                if (!session?.user?.id) {
                    console.error("No user session found");
                    return;
                }

                const userId = session.user.id;

                // Fetch user profile data
                const { data: profileData, error: profileError } = await supabase
                    .from('profiles')
                    .select('username')
                    .eq('id', userId)
                    .single();

                if (profileError) {
                    console.error("Error fetching user profile:", profileError);
                    return;
                }

                if (profileData?.username) {
                    setUserName(profileData.username);
                }
            } catch (error) {
                console.error("Error in fetchUserData:", error);
            }
        };

        fetchUserData();
    }, []);

    return (
        <section className="flex flex-col lg:flex-row max-w-[1440px] mx-auto px-6 gap-[24px] py-[70px] lg:py-[20px]">
            {/* Page Title */}
            <div className="flex flex-col gap-[16px]">
                <h1 className="text-xl font-semibold text-[20px] text-left text-white items-center gap-[6px]">
                    Hey {userName || 'User'} - <span className="text-[16px] font-normal text-white">here's what's happening with your activities today</span>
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
                            <div className='flex w-full justify-between items-center'>
                                <p className="text-[24px] font-bold text-white">
                                    {card.count}
                                </p>
                                <Image src={card.icon} alt={card.label} width={32} height={32} />
                            </div>
                            <p className={`text-[12px] uppercase font-normal text-white`}>
                                {card.label}
                            </p>
                        </div>
                    ))}
                </div>

                {/* Informational message below the cards */}
                <div className="flex items-center bg-secondary dark:bg-gray-800 rounded-[16px] text-blue-800 dark:text-blue-300 px-[12px] py-[8px] text-[12px] gap-[12px]">
                    <Image src={"/images/dashboard/lamp.png"} alt={"lamp page"} width={32} height={32} />
                    Based on your latest compliance readiness scorecard. Update your profile or re-run your compliance readiness scorecard for more accurate risk tracking.
                </div>
                <DashboardCards userId={userId} />
            </div>
            <div className='flex flex-row w-full flex-col sm:flex-row lg:flex-col gap-[16px] lg:max-w-[260px] items-start justify-between lg:justify-start w-full lg:w-auto'>
                <div className='flex flex-col lg:min-h-[270px] bg-secondary dark:bg-gray-800 px-[16px] py-[16px] rounded-[12px] bg-no-repeat bg-contain lg:bg-[url(/images/dashboard/welcome.png)]'>
                    <div className='mt-auto'>
                        <h1 className='text-[20px] font-bold text-black dark:text-white'>Welcome to Digital RegIntel</h1>
                        <p className='text-[12px] text-white'>Track rule changes. Understand risks. Make faster, smarter compliance decisions — powered by real-time AI.</p>
                    </div>
                </div>
                <div className='w-full flex flex-col bg-secondary dark:bg-gray-800 px-[16px] py-[16px] rounded-[12px] gap-[16px]'>
                    <Image src={"/images/dashboard/avatar1.png"} alt={"lamp page"} width={32} height={32} />
                    <div className='flex flex-col'>
                        <h1 className='text-[14px] font-bold text-black dark:text-white'>Ask RegIntelX</h1>
                        <p className='text-[12px] text-white'>Get real-time answers to your regulatory questions — anytime.</p>
                    </div>
                    <div className='flex justify-between items-end'>
                        <div className='flex flex-col'>
                            <h1 className='text-[14px] font-bold text-black dark:text-white'>Try:</h1>
                            <p className='text-[10px] text-white'>• Latest SEC crypto changes?</p>
                            <p className='text-[10px] text-white'>• Does the AI Act apply to DeFi?</p>
                        </div>
                        <Button onClick={() => router.push('/regintelx')}>Ask</Button>
                    </div>
                </div>
                <div className='flex flex-col bg-secondary dark:bg-gray-800 px-[16px] py-[16px] rounded-[12px] gap-[16px]'>
                    <Image src={"/images/dashboard/avatar2.png"} alt={"lamp page"} width={32} height={32} />
                    <div className='flex flex-col gap-[4px]'>
                        <h1 className='text-[16px] font-bold text-black dark:text-white'>Compliance Readiness Scorecard</h1>
                        <p className='text-[12px] text-white'>Get a personalized compliance roadmap based on your company's size, sector, and product focus. Complete the compliance readiness scorecard to unco</p>
                    </div>
                    <Button onClick={() => router.push('/scorecard/assessment')}>Run Readliness Scorecard</Button>
                </div>
            </div>
        </section>
    )
}