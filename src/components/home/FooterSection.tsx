'use client';
import { useState } from 'react';

export default function FooterSection() {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email) {
      alert('Please enter a valid email address');
      return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      alert('Please enter a valid email address');
      return;
    }

    setIsSubmitting(true);

    try {
      // Handle newsletter signup logic here
      const encodedEmail = encodeURIComponent(email);
      const url = `https://digitalregintel.substack.com/subscribe?email=${encodedEmail}`;
      
      // Method 1: Try window.open first
      const newWindow = window.open(url, '_blank', 'noopener,noreferrer');
      
      // Method 2: If popup is blocked, use direct navigation
      if (!newWindow || newWindow.closed || typeof newWindow.closed == 'undefined') {
        // Create a temporary link and programmatically click it
        const link = document.createElement('a');
        link.href = url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.style.display = 'none';
        document.body.appendChild(link);
        
        // Trigger the click
        link.click();
        
        // Clean up
        setTimeout(() => {
          if (document.body.contains(link)) {
            document.body.removeChild(link);
          }
        }, 100);
      }
      
      // Method 3: Fallback - direct window location change
      setTimeout(() => {
        if (!newWindow || newWindow.closed || typeof newWindow.closed == 'undefined') {
          // Last resort: open in current window
          window.location.href = url;
        }
      }, 500);
      
      // Show success message with better UX
      alert(`✅ Redirecting to subscription page for ${email}...`);
      
      // Clear the form
      setEmail('');
      
    } catch (error) {
      console.error('Error with newsletter signup:', error);
      alert('❌ There was an error. Please try again or visit https://digitalregintel.substack.com directly.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const scrollToFeatures = (): void => {
    const featuresSection = document.getElementById('features');
    if (featuresSection) {
      featuresSection.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  };

  // const scrollToCredibility = (): void => {
  //   const credibilitySection = document.getElementById('credibility');
  //   if (credibilitySection) {
  //     credibilitySection.scrollIntoView({
  //       behavior: 'smooth',
  //       block: 'start'
  //     });
  //   }
  // };

  const scrollToPricing = (): void => {
    const pricingSection = document.getElementById('pricing');
    if (pricingSection) {
      pricingSection.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  };

  const scrollToInvestor = (): void => {
    const investorSection = document.getElementById('investor');
    if (investorSection) {
      investorSection.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  };

  const scrollToFAQ = (): void => {
    const faqSection = document.getElementById('faq');
    if (faqSection) {
      faqSection.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  };

  const scrollToAbout = (): void => {
    const aboutSection = document.getElementById('about');
    if (aboutSection) {
      aboutSection.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  };

  return (
    <section className="w-full p-2 sm:p-3 md:p-4 lg:p-5">
      {/* Main Footer Card */}
      <div className="bg-third bg-[url(/images/home/line-groups.png)] bg-cover bg-no-repeat bg-center rounded-3xl px-8 md:px-12 xl:px-20 overflow-hidden relative py-[10px] pt-[40px]">
        {/* Dark mode overlay */}
        <div className="absolute inset-0 bg-black/80 rounded-3xl opacity-0 dark:opacity-100 transition-opacity duration-300"></div>
        {/* Main Content */}
        <div className="relative z-10 flex flex-col gap-[30px]">
          {/* Top Section - Newsletter Signup */}
          <div className="mb-1 md:mb-2 lg:mb-3">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 lg:gap-8">
              {/* Left Content */}
              <div className="flex-1">
                <h2 className="text-2xl md:text-3xl lg:text-4xl xl:text-4xl font-bold text-white mb-4 leading-tight tracking-tight">
                  Get The DigitalRegIntel Brief
                </h2>
                <p className="text-white text-sm md:text-base lg:text-lg leading-relaxed mb-2 max-w-xl">
                  Weekly regulatory intelligence for AI, Crypto, Blockchain & DeFi executives and
                  investors.
                </p>
                <div className="space-y-3 max-w-xl">
                  <div className="flex items-start gap-3">
                    <svg
                      className="w-5 h-5 text-blue-400 mt-0.5 flex-shrink-0"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    <p className="text-white text-[16px] leading-relaxed">
                      6-minute read, delivered every Monday
                    </p>
                  </div>
                  <div className="flex items-start gap-3">
                    <svg
                      className="w-5 h-5 text-blue-400 mt-0.5 flex-shrink-0"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    <p className="text-white text-[16px] leading-relaxed">
                      Plain-English updates with deadlines, risks, and business impact
                    </p>
                  </div>
                  <div className="flex items-start gap-3">
                    <svg
                      className="w-5 h-5 text-blue-400 mt-0.5 flex-shrink-0"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    <p className="text-white text-[16px] leading-relaxed">
                      Trusted by digital leaders to spot what's coming before it hits the headlines
                    </p>
                  </div>
                </div>
              </div>

              {/* Right Content - Email Form */}
              <div className="flex-1">
                <form
                  onSubmit={handleSubmit}
                  className="flex flex-col sm:flex-row gap-3 lg:px-[50px]"
                >
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    className="flex-[2] px-4 py-3 rounded-[50px] border-0 bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm text-sm"
                    required
                  />
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className={`flex-[1] px-4 py-3 font-semibold rounded-[50px] transition-all duration-200 whitespace-nowrap text-sm shadow-sm hover:shadow-md ${
                      isSubmitting 
                        ? 'bg-gray-400 cursor-not-allowed text-gray-200' 
                        : 'bg-blue-600 hover:bg-blue-700 text-[#FFFFFF]'
                    }`}
                  >
                    {isSubmitting ? (
                      <span className="flex items-center justify-center gap-2">
                        <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Redirecting...
                      </span>
                    ) : (
                      'GET THE BRIEF'
                    )}
                  </button>
                </form>
              </div>
            </div>
          </div>

          {/* Bottom Section - Company Info and Links */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
            {/* Left Column - Company Info */}
            <div>
              {/* Logo and Tagline */}
              <div className="mb-6">
                <div className="flex items-center mb-4">
                  <img
                    src="/images/sidebar-logo.png"
                    alt="DigitalRegIntel Logo"
                    className="h-[60px] w-auto"
                  />
                </div>
                <p className="text-white text-[14px] leading-relaxed max-w-md">
                  The regulatory intelligence platform that helps digital executives see what's
                  coming before competitors do.
                </p>
              </div>
            </div>

            {/* Right Column - Contact and Links */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Contact Section */}
              <div>
                <h3 className="text-[18px] font-bold text-white mb-4">Contact</h3>
                <div className="space-y-3">
                  <div className="flex items-center">
                    <svg
                      className="w-4 h-4 text-gray-400 mr-3 flex-shrink-0"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                      />
                    </svg>
                    <span className="text-white text-[14px]">info@digitalregintel.com</span>
                  </div>
                  <div className="flex items-center">
                    <svg
                      className="w-4 h-4 text-gray-400 mr-3 flex-shrink-0"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                    </svg>
                    <span className="text-white text-[14px]">Seattle, WA</span>
                  </div>
                </div>
              </div>

              {/* Quick Links Section */}
              <div>
                <h3 className="text-[18px] font-bold text-white mb-4">Quick Links</h3>
                <div className="space-y-2">
                  {[
                    // { name: "Credibility", onclick: scrollToCredibility },
                    { name: "Features", onclick: scrollToFeatures },
                    { name: "Pricing", onclick: scrollToPricing },
                    { name: "Investor", onclick: scrollToInvestor },
                    { name: "FAQ", onclick: scrollToFAQ },
                    { name: "About", onclick: scrollToAbout },
                  ].map((link, index) => (
                    <a
                      key={index}
                      onClick={link.onclick}
                      className="block text-white hover:text-blue-600 transition-colors duration-200 text-[15px]"
                    >
                      {link.name}
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Footer Bottom */}
          <div className="pt-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div className="text-gray-500 text-[14px] text-center sm:text-left">
              © 2025 DigitalRegIntel. All rights reserved.
            </div>

            {/* Social Media Icons */}
            <div className="flex justify-center sm:justify-end space-x-4">
              {/* TikTok */}
              <a
                href="#"
                className="text-gray-400 hover:text-blue-600 transition-colors duration-200 p-2"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-5.2 1.74 2.89 2.89 0 012.31-4.64 2.93 2.93 0 01.88.13V9.4a6.84 6.84 0 00-.88-.05A6.33 6.33 0 005 20.1a6.34 6.34 0 0010.86-4.43v-7a8.16 8.16 0 004.77 1.52v-3.4a4.85 4.85 0 01-1-.1z" />
                </svg>
              </a>
              {/* YouTube */}
              <a
                href="https://youtube.com/@digitalregintel"
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-400 hover:text-blue-600 transition-colors duration-200 p-2"
                aria-label="Visit our YouTube channel"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                </svg>
              </a>
              {/* Instagram */}
              <a
                href="https://instagram.com/digitalregintel"
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-400 hover:text-blue-600 transition-colors duration-200 p-2"
                aria-label="Follow us on Instagram"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12.017 0C5.396 0 .029 5.367.029 11.987c0 6.62 5.367 11.987 11.988 11.987s11.987-5.367 11.987-11.987C24.014 5.367 18.647.001 12.017.001zM8.449 16.988c-1.297 0-2.448-.49-3.323-1.297C4.198 14.895 3.708 13.744 3.708 12.447s.49-2.448 1.418-3.323c.875-.807 2.026-1.297 3.323-1.297s2.448.49 3.323 1.297c.928.875 1.418 2.026 1.418 3.323s-.49 2.448-1.418 3.244c-.875.807-2.026 1.297-3.323 1.297zm7.83-9.281H7.83c-.49 0-.928.438-.928.928v7.83c0 .49.438.928.928.928h8.449c.49 0 .928-.438.928-.928v-7.83c0-.49-.438-.928-.928-.928z" />
                </svg>
              </a>
              {/* Facebook */}
              <a
                href="https://facebook.com/digitalregintel"
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-400 hover:text-blue-600 transition-colors duration-200 p-2"
                aria-label="Like us on Facebook"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
