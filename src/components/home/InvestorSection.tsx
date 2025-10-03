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
                    <div className="text-center mb-12 sm:mb-16 md:mb-20">
                        <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-clash font-semibold text-gray-900 mb-4 sm:mb-6 leading-tight">
                            Essential for Fundraising &<br className="hidden sm:block" /> Due Diligence
                        </h2>

                        <p className="text-base sm:text-lg md:text-xl text-gray-700 font-dm font-medium max-w-[700px] mx-auto leading-relaxed">
                            Demonstrate regulatory readiness to investors, streamline due diligence, and maintain compliance confidence across your portfolio.
                        </p>
                    </div>

                    {/* Benefits Grid */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 mb-12 sm:mb-16">
                        {benefits.map((benefit, index) => (
                            <div
                                key={benefit.id}
                                className={`group relative bg-white rounded-2xl sm:rounded-3xl border border-gray-200 p-6 sm:p-8 md:p-10 shadow-sm hover:shadow-xl transition-all duration-500 hover:border-gray-300 hover:-translate-y-1 ${mounted && animatedItems.has(benefit.id)
                                        ? 'opacity-100 translate-y-0'
                                        : 'opacity-0 translate-y-8'
                                    }`}
                                style={{
                                    transition: 'opacity 0.6s ease-out, transform 0.6s ease-out',
                                }}
                            >
                                {/* Icon Container */}
                                <div className="mb-6 relative">
                                    <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                                        {benefit.icon}
                                    </div>
                                    {/* Decorative Glow */}
                                    <div className="absolute inset-0 w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br from-[#295FD8]/20 to-[#3FB1EA]/20 blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                                </div>

                                {/* Content */}
                                <div className="space-y-3 sm:space-y-4">
                                    <h3 className="text-lg sm:text-xl md:text-2xl font-clash font-semibold text-gray-900 leading-tight">
                                        {benefit.title}
                                    </h3>

                                    <p className="text-sm sm:text-base md:text-lg text-gray-600 font-dm leading-relaxed">
                                        {benefit.description}
                                    </p>
                                </div>

                                {/* Hover Effect Gradient Border */}
                                <div className="absolute inset-0 rounded-2xl sm:rounded-3xl bg-gradient-to-r from-[#295FD8] to-[#3FB1EA] opacity-0 group-hover:opacity-5 transition-opacity duration-300 pointer-events-none" />

                                {/* Corner Accent */}
                                <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-[#295FD8]/5 to-transparent rounded-bl-full opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                            </div>
                        ))}
                    </div>

                    {/* Call to Action Card */}
                    <div className="relative overflow-hidden bg-gradient-to-br from-[#295FD8] via-[#2D6DD9] to-[#3FB1EA] rounded-2xl sm:rounded-3xl p-8 sm:p-10 md:p-12 lg:p-14 shadow-2xl">
                        {/* Decorative Background Pattern */}
                        <div className="absolute inset-0 opacity-10">
                            <div className="absolute inset-0" style={{
                                backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)',
                                backgroundSize: '32px 32px'
                            }} />
                        </div>

                        {/* Content */}
                        <div className="relative z-10 max-w-[700px] mx-auto text-center space-y-6 sm:space-y-8">
                            <h3 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-clash font-bold text-[#FFFFFF] leading-tight">
                                Ready to Impress Your Investors?
                            </h3>

                            <p className="text-base sm:text-lg md:text-xl text-white/90 font-dm leading-relaxed">
                                Join forward-thinking companies that use DigitalReg Intel to demonstrate compliance readiness and accelerate their fundraising process.
                            </p>

                            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6 pt-4">
                                <Button
                                    onClick={() => router.push("/auth/sign-up")}
                                    className="w-full sm:w-auto py-3 sm:py-4 px-8 sm:px-10 md:px-14 bg-white text-[#295FD8] font-bold text-sm sm:text-base uppercase rounded-full hover:shadow-2xl hover:bg-gray-50 transition-all duration-300 transform hover:scale-105"
                                >
                                    GET STARTED FREE
                                </Button>

                                <div className="flex items-center gap-3 text-sm sm:text-base text-white/90">
                                    <svg
                                        className="w-5 h-5 flex-shrink-0"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        viewBox="0 0 24 24"
                                    >
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                    </svg>
                                    <span className="font-dm font-medium">14-day free trial • No credit card required</span>
                                </div>
                            </div>

                            {/* Trust Indicators */}
                            <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-8 pt-6 sm:pt-8 border-t border-white/20">
                                <div className="text-center">
                                    <div className="text-2xl sm:text-3xl md:text-4xl font-clash font-bold text-[#FFFFFF]">
                                        21+
                                    </div>
                                    <div className="text-xs sm:text-sm text-white/80 font-dm mt-1">
                                        Agencies Tracked
                                    </div>
                                </div>
                                <div className="w-px h-12 bg-white/20" />
                                <div className="text-center">
                                    <div className="text-2xl sm:text-3xl md:text-4xl font-clash font-bold text-[#FFFFFF]">
                                        &lt;5 min
                                    </div>
                                    <div className="text-xs sm:text-sm text-white/80 font-dm mt-1">
                                        To Generate Reports
                                    </div>
                                </div>
                                <div className="w-px h-12 bg-white/20" />
                                <div className="text-center">
                                    <div className="text-2xl sm:text-3xl md:text-4xl font-clash font-bold text-[#FFFFFF]">
                                        100%
                                    </div>
                                    <div className="text-xs sm:text-sm text-white/80 font-dm mt-1">
                                        Compliance Coverage
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Decorative Corner Accents */}
                        <div className="absolute top-0 left-0 w-32 h-32 bg-white/10 rounded-br-full" />
                        <div className="absolute bottom-0 right-0 w-32 h-32 bg-white/10 rounded-tl-full" />
                    </div>
                </div>
            </div>
        </section>
    );
}