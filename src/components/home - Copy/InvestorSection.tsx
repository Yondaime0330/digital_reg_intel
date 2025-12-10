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

    return (
        <section className="w-full relative bg-gradient-to-b from-gray-50/50 to-white overflow-hidden" id="investor">
            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-30">
                <div className="absolute inset-0" style={{
                    backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(41, 95, 216, 0.1) 1px, transparent 0)',
                    backgroundSize: '48px 48px'
                }} />
            </div>

            <div className="w-full bg-gradient-to-r from-[#295FD8]/5 to-[#3FB1EA]/5 border-y border-gray-200 ">
                <div className="w-full max-w-[1080px] mx-auto  flex flex-col items-center justify-center lg:px-8 py-8 sm:py-10 md:py-12">
                    {/* Section Header */}
                    <div className="mb-1 sm:mb-2">
                        <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-clash font-semibold text-gray-900 mb-3 sm:mb-4 leading-tight text-center px-2">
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
                            <li key={index} className="flex items-start gap-3 px-2">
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
                                <span className="text-gray-700 font-dm font-medium leading-relaxed text-[16px]">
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