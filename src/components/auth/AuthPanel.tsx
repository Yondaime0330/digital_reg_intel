'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import Modal from '../ui/Modal';
import { TermsAndConditions, PrivacyPolicy } from './LegalContent';

export default function () {
    const [isTermsModalOpen, setIsTermsModalOpen] = useState(false);
    const [isPrivacyModalOpen, setIsPrivacyModalOpen] = useState(false);

    return (
        <div className="w-full md:w-1/2 bg-[url(/images/auth/background.png)] bg-cover bg-center">
            <div className="h-full w-full backdrop-brightness-[0.7] md:backdrop-brightness-[0.7]">
                <div className="p-6 sm:p-8 md:p-10 lg:p-14 xl:p-16 h-full flex flex-col gap-[50px]">
                    <div className="flex items-center gap-2">
                        <Link href="/">
                            <Image
                                src="/images/sidebar-logo.png"
                                alt="Logo"
                                width={210}
                                height={32}
                                className="h-[50px] w-auto"
                            />
                        </Link>
                    </div>
                    <div className="flex flex-col max-w-2xl text-[#FFFFFF] gap-[48px]">
                        <div className="flex flex-col gap-[8px]">
                            <h1 className="text-3xl sm:text-4xl md:text-[40px] leading-tight font-bold">
                                Regulatory Intelligence for
                                <br />
                                AI, Blockchain, Crypto & DeFi
                            </h1>
                            <p className="text-base md:text-lg text-gray-200">
                                Built for digital innovators, executives, and investors who need clarity, confidence, and compliance — so regulation never becomes a costly problem.
                            </p>
                        </div>
                        <div className="flex flex-col gap-[24px]">
                            {[
                                {
                                    emoji: '/images/auth/bullet1.png',
                                    title: 'DigitalReg GPT',
                                    desc: 'Your always-on AI regulatory advisor that explains complex rules in plain English.',
                                },
                                {
                                    emoji: '/images/auth/bullet2.png',
                                    title: 'Real-Time Alerts',
                                    desc: 'Get notified the moment new rules, enforcements, or guidance are released.',
                                },
                                {
                                    emoji: '/images/auth/bullet3.png',
                                    title: 'Compliance Readiness Scorecards',
                                    desc: 'Instantly assess your exposure and get a clear, prioritized action plan.',
                                },
                            ].map((item, i) => (
                                <div key={i} className="flex items-center gap-[16px]">
                                    <Image
                                        src={item.emoji}
                                        alt="bullet"
                                        width={36}
                                        height={36}
                                        className="h-[36px] w-auto"
                                    />
                                    <div>
                                        <h3 className="font-semibold text-lg md:text-xl">{item.title}</h3>
                                        <p className="text-gray-300 text-sm md:text-base">{item.desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <p className='text-base md:text-lg text-gray-200'>Powered by verified data from the SEC, CFTC, ESMA, and 20+ global regulators.</p>
                    </div>
                    <div className="mt-auto mx-auto pt-8 text-[#FFFFFF]/80 text-xs sm:text-sm flex gap-4 flex-wrap items-center">
                        <button
                            onClick={() => setIsTermsModalOpen(true)}
                            className="hover:underline cursor-pointer transition-colors hover:text-white"
                        >
                            Terms & Conditions
                        </button>
                        <div className="w-[5px] h-[5px] rounded bg-white/80"></div>
                        <button
                            onClick={() => setIsPrivacyModalOpen(true)}
                            className="hover:underline cursor-pointer transition-colors hover:text-white"
                        >
                            Privacy Policy
                        </button>
                        <div className="w-[5px] h-[5px] rounded bg-white/80"></div>
                        <Link className="hover:underline" href="/contact">
                            Contact Us
                        </Link>
                    </div>
                </div>
            </div>

            {/* Terms & Conditions Modal */}
            <Modal
                isOpen={isTermsModalOpen}
                onClose={() => setIsTermsModalOpen(false)}
                title="Terms & Conditions"
                size="xl"
            >
                <TermsAndConditions />
            </Modal>

            {/* Privacy Policy Modal */}
            <Modal
                isOpen={isPrivacyModalOpen}
                onClose={() => setIsPrivacyModalOpen(false)}
                title="Privacy Policy"
                size="xl"
            >
                <PrivacyPolicy />
            </Modal>
        </div>
    )
}