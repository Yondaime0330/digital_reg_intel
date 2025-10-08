'use client';
import { useState, useEffect, useCallback, memo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import Button from 'components/ui/Button';
import UserAvatar from 'components/common/UserAvatar';
import NotificationBadge from 'components/common/NotificationBadge';
import { useAuth } from '@/lib/context/User.context';
import { useRouter } from "next/navigation"
import { Menu, X, Search } from 'lucide-react';

// Extracted UserAvatarComponent outside to prevent recreation on every render
interface UserAvatarComponentProps {
  isUserMenuOpen: boolean;
  toggleUserMenu: () => void;
  handleLogout: () => void;
  setIsUserMenuOpen: (value: boolean) => void;
  userName: string;
  userEmail: string;
  profileImage: string;
}

const UserAvatarComponent = memo(({
  isUserMenuOpen,
  toggleUserMenu,
  handleLogout,
  setIsUserMenuOpen,
  userName,
  userEmail,
  profileImage
}: UserAvatarComponentProps) => {
  return (
    <div className="relative">
      <button
        onClick={toggleUserMenu}
        className="flex items-center gap-2 p-1 rounded-full hover:bg-[var(--bg-card)]/50 transition-colors"
        aria-label="User menu"
      >
        <UserAvatar name={userName} email={userEmail} size="md" profileImage={profileImage} />
        <span className="hidden md:inline text-[var(--text-primary)] text-sm lg:text-base font-medium cursor-pointer">
          {userName}
        </span>
      </button>

      {/* User Dropdown Menu */}
      {isUserMenuOpen && (
        <div className="absolute right-0 top-full mt-2 w-48 bg-[var(--bg-main)] border border-[var(--border-primary)] rounded-xl shadow-lg z-50">
          <div className="py-2">
            <Link
              href="/dashboard"
              className="block px-4 py-2 text-sm text-[var(--text-primary)] hover:bg-[var(--bg-card)] transition-colors"
              onClick={() => setIsUserMenuOpen(false)}
            >
              Dashboard
            </Link>
            <Link
              href="/profile-settings?page=account"
              className="block px-4 py-2 text-sm text-[var(--text-primary)] hover:bg-[var(--bg-card)] transition-colors"
              onClick={() => setIsUserMenuOpen(false)}
            >
              Account
            </Link>
            <Link
              href="/profile-settings?page=subscription"
              className="block px-4 py-2 text-sm text-[var(--text-primary)] hover:bg-[var(--bg-card)] transition-colors"
              onClick={() => setIsUserMenuOpen(false)}
            >
              Billing
            </Link>
            <Link
              href="/profile-settings?page=preferences"
              className="block px-4 py-2 text-sm text-[var(--text-primary)] hover:bg-[var(--bg-card)] transition-colors"
              onClick={() => setIsUserMenuOpen(false)}
            >
              Preferences
            </Link>
            <div className="border-t border-[var(--border-primary)] my-1"></div>
            <button
              onClick={handleLogout}
              className="block w-full text-left px-4 py-2 text-sm text-[var(--text-primary)] hover:bg-[var(--bg-card)] transition-colors"
            >
              Logout
            </button>
          </div>
        </div>
      )}
    </div>
  );
});

interface HomeHeaderProps {
  scrollToFeatures?: () => void;
  scrollToAbout?: () => void;
  scrollToPricing?: () => void;
  scrollToInvestor?: () => void;
  scrollToFAQ?: () => void;
  className?: string;
}

const HomeHeader = ({
  scrollToFeatures,
  scrollToAbout,
  scrollToPricing,
  scrollToInvestor,
  scrollToFAQ,
  className = ""
}: HomeHeaderProps) => {
  const router = useRouter();
  const { isAuthenticated, userProfile, logout } = useAuth();
  const [mounted, setMounted] = useState(false);

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [userName, setUserName] = useState('User');
  const [userEmail, setUserEmail] = useState('');
  const [profileImage, setProfileImage] = useState<string>('');

  useEffect(() => {
    setMounted(true);
  }, []);

  // Scroll detection effect
  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      setIsScrolled(scrollTop > 100); // Show fixed header after scrolling 100px
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleMenu = useCallback(() => {
    setIsMenuOpen(prev => !prev);
  }, []);

  const toggleUserMenu = useCallback(() => {
    setIsUserMenuOpen(prev => !prev);
  }, []);

  const handleSearch = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim().length >= 3) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  }, [searchQuery, router]);

  // Close menus when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (!target.closest('.user-menu-container') && !target.closest('.mobile-menu-container')) {
        setIsUserMenuOpen(false);
        setIsMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    // Get user data from localStorage
    const userData = localStorage.getItem('user');
    if (userData) {
      try {
        const user = JSON.parse(userData);
        setUserName(user.username || user.email || 'User');
        setUserEmail(user.email || '');

        // Fetch user profile with profile image
        const fetchUserProfile = async () => {
          try {
            const token = localStorage.getItem('access_token');
            const response = await fetch(`/api/user/profile?userId=${user.id}`, {
              headers: { Authorization: `Bearer ${token}` },
            });

            if (response.ok) {
              const profileData = await response.json();
              setProfileImage(profileData.profile_image || '');
            }
          } catch (error) {
            console.error('Error fetching user profile:', error);
          }
        };

        fetchUserProfile();
      } catch (error) {
        console.error('Error parsing user data:', error);
        setUserName('User');
      }
    }
  }, []);

  return (
    <header
      className={`w-full transition-all duration-300 ease-in-out ${isScrolled ? 'fixed top-0 left-0 right-0 z-50 bg-[#f3f7fb] backdrop-blur-md border-b border-[var(--border-primary)] shadow-lg' : 'relative'} ${className}`}
      style={{ zIndex: 999999 }}
    >
      <div className={`w-full max-w-7xl mx-auto px-4 sm:px-6 md:px-8 lg:px-12 xl:px-16 ${isScrolled ? 'py-3' : 'pt-4 sm:pt-6 md:pt-8'}`}>
        <div className="flex items-center justify-between">
          {/* Left: Logo */}
          <div className="flex items-center gap-2 sm:gap-3">
            <Image
              src="/images/sidebar-logo.png"
              alt="Digital Regintel"
              width={140}
              height={24}
              className="h-[35px] md:h-[50px] w-auto cursor-pointer"
              onClick={() => router.push("/dashboard")}
            />
          </div>

          {/* Center: Nav links (desktop) */}
          <nav className="hidden lg:flex items-center gap-4 xl:gap-6">
            {scrollToFeatures && (
              <button
                onClick={scrollToFeatures}
                className="text-[var(--text-primary)] text-sm xl:text-base hover:opacity-80 transition-opacity cursor-pointer"
              >
                Features
              </button>
            )}
            {scrollToPricing && (
              <button
                onClick={scrollToPricing}
                className="text-[var(--text-primary)] text-sm xl:text-base hover:opacity-80 transition-opacity cursor-pointer"
              >
                Pricing
              </button>
            )}
            {scrollToInvestor && (
              <button
                onClick={scrollToInvestor}
                className="text-[var(--text-primary)] text-sm xl:text-base hover:opacity-80 transition-opacity cursor-pointer"
              >
                Investor
              </button>
            )}
            {scrollToFAQ && (
              <button
                onClick={scrollToFAQ}
                className="text-[var(--text-primary)] text-sm xl:text-base hover:opacity-80 transition-opacity cursor-pointer"
              >
                FAQ
              </button>
            )}
            {scrollToAbout && (
              <button
                onClick={scrollToAbout}
                className="text-[var(--text-primary)] text-sm xl:text-base hover:opacity-80 transition-opacity cursor-pointer"
              >
                About
              </button>
            )}
          </nav>



          {/* Right: Actions */}
          <div className="hidden lg:flex items-center gap-2 sm:gap-3">
            {/* Search Input */}
            <div className="hidden md:flex items-center">
              <form onSubmit={handleSearch} className="relative">
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className={`w-64 lg:w-80 px-4 py-2 pl-10 pr-4 text-sm bg-[var(--bg-card)] border rounded-full focus:outline-none focus:ring-2 focus:ring-[var(--primary-background)] focus:border-transparent text-[var(--text-primary)] placeholder-[var(--text-secondary)] ${searchQuery.length > 0 && searchQuery.length < 3
                      ? 'border-orange-300 focus:ring-orange-500'
                      : 'border-[var(--border-primary)]'
                      }`}
                  />
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-[var(--text-secondary)]" />
                  {searchQuery.length > 0 && searchQuery.length < 3 && (
                    <div className="absolute top-full left-0 mt-1 text-xs text-orange-600 whitespace-nowrap">
                      Enter at least 3 characters
                    </div>
                  )}
                </div>
              </form>
            </div>
            {mounted && (
              isAuthenticated ? (
                <>
                  <NotificationBadge />
                  <div className="user-menu-container">
                    <UserAvatarComponent
                      isUserMenuOpen={isUserMenuOpen}
                      toggleUserMenu={toggleUserMenu}
                      handleLogout={logout}
                      setIsUserMenuOpen={setIsUserMenuOpen}
                      userName={userName}
                      userEmail={userEmail}
                      profileImage={profileImage}
                    />
                  </div>
                </>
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
            aria-label="Toggle menu"
            className="lg:hidden"
          >
            {isMenuOpen ? <X className="w-4 h-4 text-[#FFFFFF]" /> : <Menu className="w-4 h-4 text-[#FFFFFF]" />}
          </Button>
        </div>

        {/* Mobile menu */}
        {isMenuOpen && (
          <div className="mobile-menu-container fixed w-[90%] lg:hidden mt-3 rounded-xl border border-[var(--border-primary)] bg-[var(--bg-main)] shadow-sm p-3 flex flex-col gap-2">
            {/* Mobile Search Input */}
            <div className="mb-3">
              <form onSubmit={handleSearch} className="relative">
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className={`w-full px-4 py-2 pl-10 pr-4 text-sm bg-[var(--bg-card)] border rounded-full focus:outline-none focus:ring-2 focus:ring-[var(--primary-background)] focus:border-transparent text-[var(--text-primary)] placeholder-[var(--text-secondary)] ${searchQuery.length > 0 && searchQuery.length < 3
                      ? 'border-orange-300 focus:ring-orange-500'
                      : 'border-[var(--border-primary)]'
                      }`}
                  />
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-[var(--text-secondary)]" />
                  {searchQuery.length > 0 && searchQuery.length < 3 && (
                    <div className="absolute top-full left-0 mt-1 text-xs text-orange-600 whitespace-nowrap">
                      Enter at least 3 characters
                    </div>
                  )}
                </div>
              </form>
            </div>

            {scrollToFeatures && (
              <button
                onClick={() => {
                  scrollToFeatures();
                  setIsMenuOpen(false);
                }}
                className="px-2 py-2 text-sm text-[var(--text-primary)] bg-[var(--bg-main)] rounded-md transition-colors text-left w-full"
              >
                Features
              </button>
            )}
            {scrollToPricing && (
              <button
                onClick={() => {
                  scrollToPricing();
                  setIsMenuOpen(false);
                }}
                className="px-2 py-2 text-sm text-[var(--text-primary)] bg-[var(--bg-main)] rounded-md transition-colors text-left w-full"
              >
                Pricing
              </button>
            )}
            {scrollToInvestor && (
              <button
                onClick={() => {
                  scrollToInvestor();
                  setIsMenuOpen(false);
                }}
                className="px-2 py-2 text-sm text-[var(--text-primary)] bg-[var(--bg-main)] rounded-md transition-colors text-left w-full"
              >
                Investor
              </button>
            )}
            {scrollToFAQ && (
              <button
                onClick={() => {
                  scrollToFAQ();
                  setIsMenuOpen(false);
                }}
                className="px-2 py-2 text-sm text-[var(--text-primary)] bg-[var(--bg-main)] rounded-md transition-colors text-left w-full"
              >
                FAQ
              </button>
            )}
            {scrollToAbout && (
              <button
                onClick={() => {
                  scrollToAbout();
                  setIsMenuOpen(false);
                }}
                className="px-2 py-2 text-sm text-[var(--text-primary)] bg-[var(--bg-main)] rounded-md transition-colors text-left w-full"
              >
                About
              </button>
            )}
            <div className="h-px bg-[var(--border-primary)] my-2"></div>

            {/* Mobile authentication section */}
            {mounted && (
              isAuthenticated ? (
                <div className="flex flex-col gap-2">
                  <Link
                    href="/dashboard"
                    className="block px-2 py-2 text-sm text-[var(--text-primary)] hover:bg-[var(--bg-card)] transition-colors"
                    onClick={() => setIsUserMenuOpen(false)}
                  >
                    Dashboard
                  </Link>
                  <Link
                    href="/profile-settings?page=account"
                    className="block px-2 py-2 text-sm text-[var(--text-primary)] hover:bg-[var(--bg-card)] transition-colors"
                    onClick={() => setIsUserMenuOpen(false)}
                  >
                    Account
                  </Link>
                  <Link
                    href="/profile-settings?page=subscription"
                    className="block px-2 py-2 text-sm text-[var(--text-primary)] hover:bg-[var(--bg-card)] transition-colors"
                    onClick={() => setIsUserMenuOpen(false)}
                  >
                    Billing
                  </Link>
                  <Link
                    href="/profile-settings?page=preferences"
                    className="block px-2 py-2 text-sm text-[var(--text-primary)] hover:bg-[var(--bg-card)] transition-colors"
                    onClick={() => setIsUserMenuOpen(false)}
                  >
                    Preferences
                  </Link>
                  <div className="h-px bg-[var(--border-primary)] my-1"></div>
                  <button
                    onClick={() => {
                      logout();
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
  );
};

export default HomeHeader;
