'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import Button from 'components/ui/Button';
import UserAvatar from 'components/common/UserAvatar';
import { useAuth } from '@/lib/context/User.context';
import { useRouter } from "next/navigation"

export default function HeroSection() {
  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = useState<boolean>(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState<boolean>(false);
  const [mounted, setMounted] = useState<boolean>(false);
  const [profileImage, setProfileImage] = useState<string>('');
  const { isAuthenticated, userProfile, logout } = useAuth();
  // Prevent hydration mismatch by only rendering auth-dependent content after mount
  useEffect(() => {
    setMounted(true);
  }, []);

  // Fetch profile image when user is authenticated
  useEffect(() => {
    const fetchProfileImage = async () => {
      if (!userProfile?.id) return;
      
      try {
        const token = localStorage.getItem('access_token');
        const response = await fetch(`/api/user/profile?userId=${userProfile.id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        
        if (response.ok) {
          const profileData = await response.json();
          console.log('Profile data received in HeroSection:', profileData);
          console.log('Profile image field:', profileData.profile_image);
          setProfileImage(profileData.profile_image || '');
        } else {
          console.error('Failed to fetch profile data:', response.status, response.statusText);
        }
      } catch (error) {
        console.error('Error fetching profile image in HeroSection:', error);
      }
    };

    if (mounted && isAuthenticated && userProfile?.id) {
      fetchProfileImage();
    }
  }, [mounted, isAuthenticated, userProfile?.id]);

  const toggleMenu = (): void => {
    setIsMenuOpen(!isMenuOpen);
  };

  const toggleUserMenu = (): void => {
    setIsUserMenuOpen(!isUserMenuOpen);
  };

  // Theme toggle removed - forcing light mode
  // const toggleTheme = (): void => {
  //   if (typeof document === 'undefined') return;
  //   const root = document.documentElement;
  //   const willBeDark = !root.classList.contains('dark');
  //   root.classList.toggle('dark', willBeDark);
  //   try {
  //     localStorage.setItem('theme', willBeDark ? 'dark' : 'light');
  //   } catch (e) {}
  // };

  const handleLogout = async (): Promise<void> => {
    await logout();
    setIsUserMenuOpen(false);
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

  const scrollToCredibility = (): void => {
    const credibilitySection = document.getElementById('credibility');
    if (credibilitySection) {
      credibilitySection.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  };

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

  // User Avatar Component
  const UserAvatarComponent = () => {
    return (
      <div className="relative">
        <button
          onClick={toggleUserMenu}
          className="flex items-center gap-2 p-1 rounded-full hover:bg-[var(--bg-card)]/50 transition-colors"
          aria-label="User menu"
        >
          <UserAvatar
            name={userProfile?.username}
            email={userProfile?.email}
            profileImage={profileImage}
            size="md"
            className="w-8 h-8 lg:w-9 lg:h-9"
          />
          <span className="hidden md:inline text-[var(--text-primary)] text-sm lg:text-base font-medium cursor-pointer">
            {userProfile?.username || userProfile?.email?.split('@')[0] || 'User'}
          </span>
        </button>

        {/* User Dropdown Menu */}
        {isUserMenuOpen && (
          <div className="absolute right-0 top-full mt-2 w-48 bg-[var(--bg-main)] border border-[var(--border-primary)] rounded-lg shadow-lg py-2 z-50">
            <Link
              href="/dashboard"
              className="block px-4 py-2 text-sm text-[var(--text-primary)] hover:bg-[var(--bg-card)] transition-colors"
              onClick={() => setIsUserMenuOpen(false)}
            >
              Dashboard
            </Link>
            <Link
              href="/profile-settings"
              className="block px-4 py-2 text-sm text-[var(--text-primary)] hover:bg-[var(--bg-card)] transition-colors"
              onClick={() => setIsUserMenuOpen(false)}
            >
              Profile Settings
            </Link>
            <div className="h-px bg-[var(--border-primary)] my-1"></div>
            <button
              onClick={handleLogout}
              className="block w-full text-left px-4 py-2 text-sm text-[var(--text-primary)] hover:bg-[var(--bg-card)] transition-colors"
            >
              Logout
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <section className="w-full relative text-[var(--t ext-primary)] overflow-hidden pb-[2.8%]">
      {/* Hero Background */}
      <div className="w-full p-2 sm:p-3 md:p-4 lg:p-5">
        <div className="w-full relative rounded-2xl bg-third bg-[url(/images/home/home-back.png)] bg-cover bg-no-repeat bg-center sm:rounded-3xl md:rounded-[35px] min-h-[500px] sm:min-h-[600px] md:min-h-[700px] lg:min-h-[800px] xl:min-h-[900px]">
          {/* Overlay - only in dark mode */}
          <div className="absolute inset-0 bg-black/70 rounded-2xl sm:rounded-3xl md:rounded-[35px] dark:block hidden"></div>
          {/* Navigation */}
          <header className="w-full relative " style={{ zIndex: 999999 }}>
            <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 md:px-8 lg:px-12 xl:px-16 pt-4 sm:pt-6 md:pt-8">
              <div className="flex items-center justify-between">
                {/* Left: Logo */}
                <div className="flex items-center gap-2 sm:gap-3">
                  <Image
                    src="/images/sidebar-logo.png"
                    alt="Digital Regintel"
                    width={140}
                    height={24}
                    className="h-[35px] md:h-[50px] w-auto"
                  />
                </div>

                {/* Center: Nav links (desktop) */}
                <nav className="hidden lg:flex items-center gap-4 xl:gap-6">
                  <button
                    onClick={scrollToCredibility}
                    className="text-[var(--text-primary)] text-sm xl:text-base hover:opacity-80 transition-opacity cursor-pointer"
                  >
                    Credibility
                  </button>
                  <button
                    onClick={scrollToFeatures}
                    className="text-[var(--text-primary)] text-sm xl:text-base hover:opacity-80 transition-opacity cursor-pointer"
                  >
                    Features
                  </button>
                  <button
                    onClick={scrollToPricing}
                    className="text-[var(--text-primary)] text-sm xl:text-base hover:opacity-80 transition-opacity cursor-pointer"
                  >
                    Pricing
                  </button>
                  <button
                    onClick={scrollToInvestor}
                    className="text-[var(--text-primary)] text-sm xl:text-base hover:opacity-80 transition-opacity cursor-pointer"
                  >
                    Investor
                  </button>
                  <button
                    onClick={scrollToFAQ}
                    className="text-[var(--text-primary)] text-sm xl:text-base hover:opacity-80 transition-opacity cursor-pointer"
                  >
                    FAQ
                  </button>
                </nav>

                {/* Right: Actions */}
                <div className="hidden lg:flex items-center gap-2 sm:gap-3">
                  {/* Theme toggle hidden - will add dark mode later */}
                  {/* <button
                    onClick={toggleTheme}
                    aria-label="Toggle theme"
                    className="hidden md:inline-flex w-8 h-8 lg:w-9 lg:h-9 rounded-full bg-[var(--bg-main)] backdrop-blur shadow-sm border border-[var(--border-primary)] items-center justify-center hover:shadow-md transition-all duration-200"
                  >
                    <Image
                      src="/images/moon.png"
                      alt="Toggle theme"
                      width={14}
                      height={14}
                      className="w-3.5 h-3.5 lg:w-4 lg:h-4"
                    />
                  </button> */}

                  {/* Conditional rendering based on authentication */}
                  {mounted && (
                    isAuthenticated ? (
                      <UserAvatarComponent />
                    ) : (
                      <>
                        <Link
                          href="/auth/sign-up"
                          className="hidden md:inline-flex text-xs lg:text-sm px-3 lg:px-4 py-2 rounded-full bg-[var(--bg-main)] border border-[var(--border-primary)] text-[var(--text-primary)] hover:opacity-90 transition-opacity"
                        >
                          SIGN UP
                        </Link>
                        <Link
                          href="/auth/login"
                          className="hidden md:inline-flex text-xs lg:text-sm px-3 lg:px-4 py-2 rounded-full bg-[var(--button-primary-bg)] text-[var(--button-primary-text)] hover:opacity-90 transition-opacity"
                        >
                          LOGIN
                        </Link>
                      </>
                    )
                  )}
                </div>
                {/* Mobile menu Button */}
                <Button
                  onClick={toggleMenu}
                  className="flex lg:hidden inline-flex w-9 h-9 sm:w-10 sm:h-10 items-center justify-center rounded-md border border-[var(--border-primary)] hover:bg-[var(--bg-card)]/50 transition-colors"
                  aria-label="Toggle menu"
                >
                  <span className="block w-4 h-0.5 bg-[var(--text-primary)] relative">
                    <span className="absolute left-0 -top-1.5 w-full h-0.5 bg-[var(--text-primary)]"></span>
                    <span className="absolute left-0 top-1.5 w-full h-0.5 bg-[var(--text-primary)]"></span>
                  </span>
                </Button>
              </div>

              {/* Mobile menu */}
              {isMenuOpen && (
                <div className="fixed w-[90%]  lg:hidden mt-3 rounded-xl border border-[var(--border-primary)] bg-[var(--bg-main)] shadow-sm p-3 flex flex-col gap-2">
                  <button
                    onClick={() => {
                      scrollToCredibility();
                      setIsMenuOpen(false);
                    }}
                    className="px-2 py-2 text-sm text-[var(--text-primary)] bg-[var(--bg-main)] rounded-md transition-colors text-left w-full"
                  >
                    Credibility
                  </button>
                  <button
                    onClick={() => {
                      scrollToFeatures();
                      setIsMenuOpen(false);
                    }}
                    className="px-2 py-2 text-sm text-[var(--text-primary)] bg-[var(--bg-main)] rounded-md transition-colors text-left w-full"
                  >
                    Features
                  </button>
                  <button
                    onClick={() => {
                      scrollToPricing();
                      setIsMenuOpen(false);
                    }}
                    className="px-2 py-2 text-sm text-[var(--text-primary)] bg-[var(--bg-main)] rounded-md transition-colors text-left w-full"
                  >
                    Pricing
                  </button>
                  <button
                    onClick={() => {
                      scrollToInvestor();
                      setIsMenuOpen(false);
                    }}
                    className="px-2 py-2 text-sm text-[var(--text-primary)] bg-[var(--bg-main)] rounded-md transition-colors text-left w-full"
                  >
                    Investor
                  </button>
                  <button
                    onClick={() => {
                      scrollToFAQ();
                      setIsMenuOpen(false);
                    }}
                    className="px-2 py-2 text-sm text-[var(--text-primary)] bg-[var(--bg-main)] rounded-md transition-colors text-left w-full"
                  >
                    FAQ
                  </button>
                  <div className="h-px bg-[var(--border-primary)] my-2"></div>

                  {/* Mobile authentication section */}
                  {mounted && (
                    isAuthenticated ? (
                      <div className="flex flex-col gap-2">
                        <div className="flex items-center gap-2 px-2 py-2">
                          <UserAvatar
                            name={userProfile?.username}
                            email={userProfile?.email}
                            profileImage={profileImage}
                            size="sm"
                            className="w-8 h-8"
                          />
                          <span className="text-sm text-[var(--text-primary)] font-medium cursor-pointer">
                            {userProfile?.username || userProfile?.email?.split('@')[0] || 'User'}
                          </span>
                        </div>
                        <Link
                          href="/dashboard"
                          className="px-2 py-2 text-sm text-[var(--text-primary)] bg-[var(--bg-main)] rounded-md transition-colors"
                          onClick={() => setIsMenuOpen(false)}
                        >
                          Dashboard
                        </Link>
                        <Link
                          href="/profile-settings"
                          className="px-2 py-2 text-sm text-[var(--text-primary)] bg-[var(--bg-main)] rounded-md transition-colors"
                          onClick={() => setIsMenuOpen(false)}
                        >
                          Profile Settings
                        </Link>
                        <button
                          onClick={() => {
                            handleLogout();
                            setIsMenuOpen(false);
                          }}
                          className="px-2 py-2 text-sm text-[var(--text-primary)] bg-[var(--bg-main)] rounded-md transition-colors text-left"
                        >
                          Logout
                        </button>
                      </div>
                    ) : (
                      <div className="flex gap-2">
                        <Link
                          href={'/auth/sign-up'}
                          className="flex justify-center items-center  flex-1 text-sm h-9 rounded-full bg-[var(--bg-main)] border border-[var(--border-primary)] text-[var(--text-primary)] hover:bg-[var(--bg-card)]/50 transition-colors"
                        >
                          SIGN UP
                        </Link>
                        <Link
                          href={'/auth/login'}
                          className="flex justify-center items-center  flex-1 text-sm h-9 rounded-full bg-[var(--primary-background)] text-[var(--primary-foreground)] hover:opacity-90 transition-opacity"
                        >
                          LOGIN
                        </Link>
                      </div>
                    )
                  )}
                </div>
              )}
            </div>
          </header>

          {/* Hero content */}
          <div className="w-full flex flex-col max-w-7xl mx-auto px-4 sm:px-6 md:px-8 lg:px-12 xl:px-16 mt-8 sm:mt-12 md:mt-16 lg:mt-20 xl:mt-24 gap-4 sm:gap-6 md:gap-8 relative z-10">
            {/* Left: Headline & CTA */}
            <div className="w-full flex flex-col lg:flex-row justify-between items-start lg:items-start gap-6 lg:gap-8">
              <div className="w-full lg:w-[70%]">
                <h1 className="leading-[0.95] tracking-[-0.02em] text-3xl sm:text-5xl font-medium text-white">
                  {/* Make Regulatory
                  <br className="hidden sm:block" />
                  Insight Your Unfair
                  <br className="hidden sm:block" />
                  Advantage */}
                  Stay ahead of new digital regulations — before they disrupt your business.
                </h1>
              </div>
              <div className="w-full lg:w-[30%]">
                <ul className="text-white text-sm sm:text-base lg:text-base leading-relaxed">
                  For Executives & Investors Who Don’t Have Time for Regulatory Guesswork… or costly surprises.
                  <li className="flex items-start gap-3 text-[15px]">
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
                    30 seconds to understand any regulation’s business impact</li>
                  <li className="flex items-start gap-3 text-[15px]">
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
                    Board-ready compliance briefings</li>
                  <li className="flex items-start gap-3 text-[15px]">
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
                    Clear guidance on costs, risks, and deadlines</li>
                </ul>
              </div>
            </div>

            <div className="flex flex-col items-start gap-3 sm:gap-4">
              <Button
                onClick={() => router.push("/auth/sign-up")}
                className="h-11 sm:h-12 md:h-13 lg:h-14 px-4 sm:px-5 md:px-6 lg:px-7 rounded-full bg-[linear-gradient(90deg,var(--primary-background)_0%,var(--primary-light)_100%)] text-[var(--primary-foreground)] text-sm sm:text-base lg:text-lg font-semibold shadow-[0_8px_20px_rgba(42,98,230,0.25)] hover:opacity-95 transition-all duration-200 hover:shadow-[0_12px_24px_rgba(42,98,230,0.35)]"
              >
                START 14-DAY TRIAL
              </Button>
              <span className="hidden sm:inline text-white text-xs sm:text-sm md:w-[50%]">
                Get 30-second summaries of regulatory changes that impact your revenue, fundraising, and product launches — with deadlines, risk levels, and next steps.
              </span>
            </div>
          </div>
        </div>
      </div>
      {/* Background Computer Image with Responsive Masking */}
      <div className="absolute w-full h-full bottom-0">
        <img
          src="/images/home/play.png"
          alt="Computer"
          className="absolute w-[50%] lg:w-[47%] h-auto right-[10%] bottom-0 z-[99]"
        />
        <img
          src="/images/home/computer.png"
          alt="Computer"
          className="absolute w-[50%] lg:w-[47%]  h-auto right-[10%] bottom-0"
        />
      </div>
    </section>
  );
}
