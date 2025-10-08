'use client';
import { useState, useEffect } from 'react';
import Image from 'next/image';
import Button from '@/components/ui/Button';
import { useRouter } from 'next/navigation';

interface StatCard {
  value: string;
  label: string;
  description: string;
}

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

  const stats: StatCard[] = [
    {
      value: '500+',
      label: 'Regulations Tracked',
      description: 'Real-time monitoring across 21+ agencies'
    },
    {
      value: '95%',
      label: 'Accuracy Rate',
      description: 'AI-powered analysis with human oversight'
    },
    {
      value: '15s',
      label: 'Average Response',
      description: 'From complex regulation to clear insights'
    }
  ];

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
      description: 'Every insight is verified against official sources and cross-checked by our regulatory experts.'
    },
    {
      icon: (
        <svg className="w-8 h-8 text-[#FFFFFF]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      ),
      title: 'Speed Matters',
      description: 'Get ahead of regulatory changes before they impact your business with real-time monitoring.'
    },
    {
      icon: (
        <svg className="w-8 h-8 text-[#FFFFFF]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
        </svg>
      ),
      title: 'Human Expertise',
      description: 'Our AI is trained by regulatory professionals who understand the nuances of compliance.'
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
          <p className="text-lg sm:text-xl md:text-2xl text-gray-700 font-dm font-medium leading-relaxed mb-8">
            We're on a mission to make regulatory compliance accessible, affordable, and actionable for every business.
          </p>
          <p className="text-base sm:text-lg text-gray-600 font-dm leading-relaxed max-w-3xl mx-auto">
            Founded by former SEC attorneys and AI researchers, DigitalRegIntel transforms complex regulations into clear business insights. 
            We believe every company deserves access to the same regulatory intelligence that Fortune 500 companies pay millions for.
          </p>
        </div>

        {/* Stats Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 mb-16">
          {stats.map((stat, index) => (
            <div key={index} className="text-center p-6 sm:p-8 bg-gradient-to-br from-[#295FD8]/5 to-[#3FB1EA]/5 rounded-2xl border border-gray-200">
              <div className="text-3xl sm:text-4xl md:text-5xl font-clash font-bold text-gray-900 mb-2">
                {stat.value}
              </div>
              <div className="text-lg sm:text-xl font-dm font-semibold text-gray-800 mb-2">
                {stat.label}
              </div>
              <div className="text-sm sm:text-base text-gray-600 font-dm">
                {stat.description}
              </div>
            </div>
          ))}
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
              To democratize access to regulatory intelligence by combining cutting-edge AI with deep regulatory expertise, 
              making compliance accessible to businesses of all sizes.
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
              A world where regulatory compliance is proactive, not reactive—where businesses can anticipate and adapt to 
              regulatory changes before they become costly surprises.
            </p>
          </div>
        </div>

        {/* Values Section */}
        <div className="mb-16">
          <h3 className="text-2xl sm:text-3xl md:text-4xl font-clash font-semibold text-gray-900 text-center mb-12">
            Our Values
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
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
