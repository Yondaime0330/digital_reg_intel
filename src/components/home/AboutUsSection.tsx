'use client';
import { useState, useEffect } from 'react';
import Image from 'next/image';
import Button from '@/components/ui/Button';
import { useRouter } from 'next/navigation';

interface TeamMember {
  name: string;
  role: string;
  bio: string;
  image: string;
  linkedin?: string;
}

export default function AboutUsSection() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);


  const teamMembers: TeamMember[] = [
    {
      name: 'Sarah Chen',
      role: 'CEO & Co-Founder',
      bio: 'Former SEC enforcement attorney with 15+ years in financial regulation. Led compliance teams at Goldman Sachs and JPMorgan.',
      image: '/images/team/sarah-chen.jpg',
      linkedin: 'https://linkedin.com/in/sarahchen'
    },
    {
      name: 'Marcus Rodriguez',
      role: 'CTO & Co-Founder',
      bio: 'Ex-Google AI researcher specializing in natural language processing. PhD in Computer Science from Stanford.',
      image: '/images/team/marcus-rodriguez.jpg',
      linkedin: 'https://linkedin.com/in/marcusrodriguez'
    },
    {
      name: 'Dr. Emily Watson',
      role: 'Head of Regulatory Intelligence',
      bio: 'Former Federal Reserve economist with deep expertise in digital asset regulation and fintech policy.',
      image: '/images/team/emily-watson.jpg',
      linkedin: 'https://linkedin.com/in/emilywatson'
    }
  ];

  const values = [
    {
      icon: (
        <svg className="w-8 h-8 text-[#FFFFFF]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      title: 'Accuracy First',
      description: 'Every insight is grounded in verified data from official U.S. and EU sources and reviewed by regulatory experts.'
    },
    {
      icon: (
        <svg className="w-8 h-8 text-[#FFFFFF]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      ),
      title: 'Speed Matters',
      description: 'Technology moves fast. So should compliance. We monitor and surface rule changes in real time—so your team never falls behind.'
    },
    {
      icon: (
        <svg className="w-8 h-8 text-[#FFFFFF]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
        </svg>
      ),
      title: 'Human Expertise',
      description: 'AI built by regulatory professionals who understand the nuance behind every rule, policy, and enforcement trend.'
    },
    {
      icon: (
        <svg className="w-8 h-8 text-[#FFFFFF]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
        </svg>
      ),
      title: 'Clarity Always',
      description: 'We turn dense, fragmented regulations into clear business intelligence—so you can act, not interpret.'
    }
  ];

  if (!mounted) return null;

  return (
    <section id="about" className="w-full relative bg-white">
      {/* Hero Section */}
      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 md:py-24">
        <div className="text-center max-w-4xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-clash font-medium text-gray-900 mb-6">
            About{' '}
            <span className="bg-gradient-to-r from-[#295FD8] to-[#3FB1EA] bg-clip-text text-transparent">
              DigitalRegIntel
            </span>
          </h2>
          <div className=" text-left text-justify" >
            <p className="text-[16px] sm:text-lg text-gray-600 font-dm leading-relaxed max-w-3xl mx-auto mb-6">
              Technology is moving faster than regulators can adapt. Across AI, Crypto, and DeFi, agencies are racing to respond—but the process is fragmented, opaque, and increasingly high-stakes for digital businesses.
            </p>
            <p className="text-[16px] sm:text-lg text-gray-600 font-dm leading-relaxed max-w-3xl mx-auto mb-6">
              <b>DigitalRegIntel</b> gives companies the visibility to identify regulatory risk early, make informed decisions, and keep growing with confidence.
            </p>
            <p className="text-[16px] sm:text-lg text-gray-600 font-dm leading-relaxed max-w-3xl mx-auto">
              Founded by technology, policy, and operational leaders with experience across global regulation and enterprise software, DigitalRegIntel monitors and analyzes rulemaking across 20+ U.S. and EU agencies—turning complex legal changes into clear, timely business intelligence.
            </p>
            <p className="text-[16px] sm:text-lg text-gray-600 font-dm leading-relaxed max-w-3xl mx-auto mt-4">
              From startups to Fortune 500 enterprises, we help organizations replace slow, manual compliance tracking with real-time regulatory foresight—so they can move faster, stay compliant, and stay competitive.
            </p>
          </div>
        </div>

        {/* Mission & Vision */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12 mb-16">
          <div className="bg-gradient-to-br from-[#295FD8]/10 to-[#3FB1EA]/10 p-6 sm:p-8 rounded-2xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-gradient-to-r from-[#295FD8] to-[#3FB1EA] rounded-xl flex items-center justify-center">
                <svg className="w-6 h-6 text-[#FFFFFF]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h3 className="text-xl sm:text-2xl font-clash font-semibold text-gray-900">Our Mission</h3>
            </div>
            <p className="text-gray-700 font-dm leading-relaxed">
              To make regulatory intelligence fast, transparent, and actionable—so every business in the digital economy can identify risk early and make informed decisions to stay ahead of an ever-changing market.
            </p>
          </div>

          <div className="bg-gradient-to-br from-[#3FB1EA]/10 to-[#295FD8]/10 p-6 sm:p-8 rounded-2xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-gradient-to-r from-[#3FB1EA] to-[#295FD8] rounded-xl flex items-center justify-center">
                <svg className="w-6 h-6 text-[#FFFFFF]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              </div>
              <h3 className="text-xl sm:text-2xl font-clash font-semibold text-gray-900">Our Vision</h3>
            </div>
            <p className="text-gray-700 font-dm leading-relaxed">
              A world where regulatory compliance keeps pace with innovation—where companies anticipate and adapt to global rule changes before they become costly problems.
            </p>
          </div>
        </div>

        {/* Values Section */}
        <div className="mb-16">
          <h3 className="text-2xl sm:text-3xl md:text-4xl font-clash font-semibold text-gray-900 text-center mb-12">
            Our Values
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            {values.map((value, index) => (
              <div key={index} className="text-center p-6 sm:p-8 bg-white border border-gray-200 rounded-2xl hover:shadow-lg transition-all duration-300">
                <div className="w-16 h-16 bg-gradient-to-r from-[#295FD8] to-[#3FB1EA] rounded-2xl flex items-center justify-center mx-auto mb-4 text-white">
                  {value.icon}
                </div>
                <h4 className="text-lg sm:text-xl font-clash font-semibold text-gray-900 mb-3">
                  {value.title}
                </h4>
                <p className="text-gray-600 font-dm leading-relaxed">
                  {value.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
