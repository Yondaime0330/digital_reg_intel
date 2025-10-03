'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import Button from 'components/ui/Button';
import { useAuth } from '@/lib/context/User.context';
import { useRouter } from "next/navigation"

export default function Header() {
  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = useState<boolean>(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState<boolean>(false);
  const [mounted, setMounted] = useState<boolean>(false);
  const [isScrolled, setIsScrolled] = useState<boolean>(false);
  const { isAuthenticated, userProfile, logout } = useAuth();

  // Prevent hydration mismatch by only rendering auth-dependent content after mount
  useEffect(() => {
    setMounted(true);
  }, []);

  // Handle scroll to detect when to show sticky header
  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      setIsScrolled(scrollTop > 100);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleMenu = (): void => {
    setIsMenuOpen(!isMenuOpen);
  };

  const toggleUserMenu = (): void => {
    setIsUserMenuOpen(!isUserMenuOpen);
  };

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
  const UserAvatar = () => {
    const initials = userProfile?.username
      ? userProfile.username.slice(0, 2).toUpperCase()
      : userProfile?.email?.slice(0, 2).toUpperCase() || 'U';

    return (
      <div className="relative">
        <button
          onClick={toggleUserMenu}
          className="flex items-center gap-2 p-1 rounded-full hover:bg-[var(--bg-card)]/50 transition-colors"
          aria-label="User menu"
        >
          <div className="w-8 h-8 lg:w-9 lg:h-9 rounded-full bg-[var(--primary-background)] flex items-center justify-center text-[var(--primary-foreground)] text-xs lg:text-sm font-semibold">
            {initials}
          </div>
          <span className="hidden md:inline text-[var(--text-primary)] text-sm lg:text-base font-medium">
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
    <header 
      className={`w-full fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled 
          ? 'bg-[var(--bg-main)]/95 backdrop-blur-md border-b border-[var(--border-primary)] shadow-lg' 
          : 'bg-transparent'
      }`}
    >
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 md:px-8 lg:px-12 xl:px-16 py-4 sm:py-6 md:py-8">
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
              className={`text-sm xl:text-base hover:opacity-80 transition-opacity cursor-pointer ${
                isScrolled ? 'text-[var(--text-primary)]' : 'text-white'
              }`}
            >
              Credibility
            </button>
            <button
              onClick={scrollToFeatures}
              className={`text-sm xl:text-base hover:opacity-80 transition-opacity cursor-pointer ${
                isScrolled ? 'text-[var(--text-primary)]' : 'text-white'
              }`}
            >
              Features
            </button>
            <button
              onClick={scrollToPricing}
              className={`text-sm xl:text-base hover:opacity-80 transition-opacity cursor-pointer ${
                isScrolled ? 'text-[var(--text-primary)]' : 'text-white'
              }`}
            >
              Pricing
            </button>
            <button
              onClick={scrollToInvestor}
              className={`text-sm xl:text-base hover:opacity-80 transition-opacity cursor-pointer ${
                isScrolled ? 'text-[var(--text-primary)]' : 'text-white'
              }`}
            >
              Investor
            </button>
            <button
              onClick={scrollToFAQ}
              className={`text-sm xl:text-base hover:opacity-80 transition-opacity cursor-pointer ${
                isScrolled ? 'text-[var(--text-primary)]' : 'text-white'
              }`}
            >
              FAQ
            </button>
          </nav>

          {/* Right: Actions */}
          <div className="hidden lg:flex items-center gap-2 sm:gap-3">
            {/* Conditional rendering based on authentication */}
            {mounted && (
              isAuthenticated ? (
                <UserAvatar />
              ) : (
                <>
                  <Link
                    href="/auth/sign-up"
                    className={`hidden md:inline-flex text-xs lg:text-sm px-3 lg:px-4 py-2 rounded-full border transition-opacity ${
                      isScrolled 
                        ? 'bg-[var(--bg-main)] border-[var(--border-primary)] text-[var(--text-primary)] hover:opacity-90' 
                        : 'bg-transparent border-white/30 text-white hover:bg-white/10'
                    }`}
                  >
                    SIGN UP
                  </Link>
                  <Link
                    href="/auth/login"
                    className={`hidden md:inline-flex text-xs lg:text-sm px-3 lg:px-4 py-2 rounded-full transition-opacity ${
                      isScrolled 
                        ? 'bg-[var(--button-primary-bg)] text-[var(--button-primary-text)] hover:opacity-90' 
                        : 'bg-white/20 text-white hover:bg-white/30'
                    }`}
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
            className={`flex lg:hidden inline-flex w-9 h-9 sm:w-10 sm:h-10 items-center justify-center rounded-md border hover:bg-[var(--bg-card)]/50 transition-colors ${
              isScrolled 
                ? 'border-[var(--border-primary)]' 
                : 'border-white/30'
            }`}
            aria-label="Toggle menu"
          >
            <span className={`block w-4 h-0.5 relative ${
              isScrolled ? 'bg-[var(--text-primary)]' : 'bg-white'
            }`}>
              <span className={`absolute left-0 -top-1.5 w-full h-0.5 ${
                isScrolled ? 'bg-[var(--text-primary)]' : 'bg-white'
              }`}></span>
              <span className={`absolute left-0 top-1.5 w-full h-0.5 ${
                isScrolled ? 'bg-[var(--text-primary)]' : 'bg-white'
              }`}></span>
            </span>
          </Button>
        </div>

        {/* Mobile menu */}
        {isMenuOpen && (
          <div className="fixed w-[90%] lg:hidden mt-3 rounded-xl border border-[var(--border-primary)] bg-[var(--bg-main)] shadow-sm p-3 flex flex-col gap-2">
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
                    <div className="w-8 h-8 rounded-full bg-[var(--primary-background)] flex items-center justify-center text-[var(--primary-foreground)] text-xs font-semibold">
                      {userProfile?.username?.slice(0, 2).toUpperCase() ||
                        userProfile?.email?.slice(0, 2).toUpperCase() ||
                        'U'}
                    </div>
                    <span className="text-sm text-[var(--text-primary)] font-medium">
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
                    className="flex justify-center items-center flex-1 text-sm h-9 rounded-full bg-[var(--bg-main)] border border-[var(--border-primary)] text-[var(--text-primary)] hover:bg-[var(--bg-card)]/50 transition-colors"
                  >
                    SIGN UP
                  </Link>
                  <Link
                    href={'/auth/login'}
                    className="flex justify-center items-center flex-1 text-sm h-9 rounded-full bg-[var(--primary-background)] text-[var(--primary-foreground)] hover:opacity-90 transition-opacity"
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
  );
}
