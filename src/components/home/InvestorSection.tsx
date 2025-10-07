'use client';
import { useState, useEffect } from 'react';
import Button from '@/components/ui/Button';
import { useRouter } from "next/navigation"

interface BenefitItem {
    id: string;
    icon: JSX.Element;
    title: string;
    description: string;
}

export default function InvestorSection() {
    const router = useRouter();
    const [mounted, setMounted] = useState(false);
    const [animatedItems, setAnimatedItems] = useState<Set<string>>(new Set());

    // Prevent hydration mismatch
    useEffect(() => {
        setMounted(true);
    }, []);

    const benefits: BenefitItem[] = [
        {
            id: 'compliance-reports',
            icon: (
                <svg
                    className="w-8 h-8 sm:w-10 sm:h-10"
                    fill="none"
                    stroke="url(#gradient-document)"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                >
                    <defs>
                        <linearGradient id="gradient-document" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="#295FD8" />
                            <stop offset="100%" stopColor="#3FB1EA" />
                        </linearGradient>
                    </defs>
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                </svg>
            ),
            title: 'Generate compliance reports you can share with investors or boards in minutes',
            description: 'Create professional, board-ready compliance reports instantly. No more waiting weeks for consultant reports or scrambling before investor meetings.',
        },
        {
            id: 'risk-assessment',
            icon: (
                <svg
                    className="w-8 h-8 sm:w-10 sm:h-10"
                    fill="none"
                    stroke="url(#gradient-shield-check)"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                >
                    <defs>
                        <linearGradient id="gradient-shield-check" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="#10B981" />
                            <stop offset="100%" stopColor="#34D399" />
                        </linearGradient>
                    </defs>
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                    />
                </svg>
            ),
            title: 'Assess regulatory risk before due diligence questions arise',
            description: 'Stay ahead of investor scrutiny with proactive risk assessments. Identify and address compliance gaps before they become deal-breakers.',
        },
        {
            id: 'compliance-tracking',
            icon: (
                <svg
                    className="w-8 h-8 sm:w-10 sm:h-10"
                    fill="none"
                    stroke="url(#gradient-chart)"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                >
                    <defs>
                        <linearGradient id="gradient-chart" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="#8B5CF6" />
                            <stop offset="100%" stopColor="#A78BFA" />
                        </linearGradient>
                    </defs>
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                    />
                </svg>
            ),
            title: 'Track compliance posture against U.S. & EU requirements',
            description: 'Maintain a comprehensive view of your compliance status across all major regulatory frameworks. Perfect for multi-jurisdictional operations.',
        },
        {
            id: 'portfolio-monitoring',
            icon: (
                <svg
                    className="w-8 h-8 sm:w-10 sm:h-10"
                    fill="none"
                    stroke="url(#gradient-bell)"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                >
                    <defs>
                        <linearGradient id="gradient-bell" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="#F59E0B" />
                            <stop offset="100%" stopColor="#FBBF24" />
                        </linearGradient>
                    </defs>
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                    />
                </svg>
            ),
            title: 'Monitor rule changes impacting your portfolio companies',
            description: 'Stay informed about regulatory developments affecting your entire portfolio. Receive targeted alerts for changes that matter to your investments.',
        },
    ];

    // Animate items on mount with stagger effect
    useEffect(() => {
        if (!mounted) return;

        benefits.forEach((benefit, index) => {
            setTimeout(() => {
                setAnimatedItems((prev) => new Set([...prev, benefit.id]));
            }, index * 150);
        });
    }, [mounted, benefits]);

    return (
        <section className="w-full relative bg-gradient-to-b from-gray-50/50 to-white overflow-hidden" id="investor">
            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-30">
                <div className="absolute inset-0" style={{
                    backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(41, 95, 216, 0.1) 1px, transparent 0)',
                    backgroundSize: '48px 48px'
                }} />
            </div>

            <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 md:py-24 lg:py-28 relative">
                <div className="w-full max-w-[1080px] mx-auto">
                    {/* Section Header */}
                    <div className="mb-1 sm:mb-2 md:mb-3">
                        <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-clash font-semibold text-gray-900 mb-4 sm:mb-6 leading-tight">
                            Essential for Fundraising &<br className="hidden sm:block" /> Due Diligence
                        </h2>
                    </div>

                    <ul className="space-y-3">
                        {[
                            "Generate compliance reports you can share with investors or boards in minutes",
                            "Assess regulatory risk before due diligence questions arise",
                            "Track compliance posture against U.S. & EU requirements",
                            "Monitor rule changes impacting your portfolio companies"
                        ].map((item, index) => (
                            <li key={index} className="flex items-start gap-3">
                                <svg
                                    className="w-5 h-5 mt-0.5 flex-shrink-0"
                                    fill="none"
                                    stroke="url(#gradient)"
                                    strokeWidth="2"
                                    viewBox="0 0 24 24"
                                >
                                    <defs>
                                        <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                                            <stop offset="0%" stopColor="#295FD8" />
                                            <stop offset="100%" stopColor="#3FB1EA" />
                                        </linearGradient>
                                    </defs>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                </svg>
                                <span className="text-gray-700 text-sm sm:text-base font-dm font-medium leading-relaxed">
                                    {item}
                                </span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </section>
    );
}