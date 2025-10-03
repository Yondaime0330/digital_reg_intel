'use client';
import { useState, useEffect } from 'react';
import { twMerge } from 'tailwind-merge';
import { useRouter } from 'next/navigation';
import Button from '../ui/Button';
import SidebarMenu from './SidebarMenu';
import Link from 'next/link';
import { useAuth } from '@/lib/context/User.context';
import UserAvatar from './UserAvatar';

interface SidebarProps {
  className?: string;
  isOpen?: boolean;
  onToggle?: () => void;
}

const Sidebar = ({ className, isOpen = false, onToggle }: SidebarProps) => {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(isOpen);
  const [userName, setUserName] = useState('User');
  const [userEmail, setUserEmail] = useState('');
  const [profileImage, setProfileImage] = useState<string>('');
  const { userProfile, logout } = useAuth();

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
              console.log('Profile data received:', profileData);
              console.log('Profile image field:', profileData.profile_image);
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
console.log(profileImage, "image")
  const toggleMenu = () => {
    setMenuOpen(!menuOpen);
    if (onToggle) {
      onToggle();
    }
  };

  const handleLogout = async () => {
    await logout();
  };

  return (
    <>
      {/* Mobile Hamburger Menu */}
      <div className="flex justify-between items-center block lg:hidden fixed top-0 left-0 z-50 p-2 bg-white shadow-md w-full">
        <img src="/images/sidebar-logo.png" alt="Logo" className="w-[130px] h-auto ml-[20px]" />

        <button onClick={toggleMenu} aria-label="Toggle menu" className="p-2">
          <svg
            className="w-6 h-6 text-text-primary"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 6h16M4 12h16M4 18h16"
            />
          </svg>
        </button>
      </div>

      {/* Mobile Dropdown Menu */}
      {menuOpen && (
        <div className="w-[200px] lg:hidden fixed top-0 left-0 z-50 bg-white border-r border-sidebar-border shadow-xl overflow-hidden h-full transform transition-transform duration-300 ease-in-out">
          <div className="flex flex-col justify-between h-full bg-white">
            <div>
              {/* Header Section */}
              <Link
                href="/"
                className="cursor-pointer flex justify-start items-center w-full pt-6 pb-[8px] pl-[12px] pr-[12px]"
              >
                <img
                  src="/images/sidebar-logo.png"
                  alt="Logo"
                  className="w-[150px] h-auto ml-[10px]"
                />
              </Link>

              {/* Menu Label */}
              <div className="bg-white py-[12px] px-[12px] text-[12px]">
                <p className="font-medium tracking-[1px] text-left uppercase text-white">
                  Menu
                </p>
              </div>

              {/* Sidebar Menu */}
              <div className="max-h-[50vh] overflow-y-auto">
                <SidebarMenu />
              </div>
            </div>

            {/* User Profile Section */}
            <div className="flex flex-col justify-start items-center w-full bg-white">
              {/* Divider */}
              <div className="w-full bg-white border-b border-solid border-secondary-light"></div>
              <div className="px-[12px] py-[12px] w-full">
                <div
                  className="flex items-center gap-[9px] px-[4px] py-[4px] bg-[#F3F7FB] rounded-[100px] border-[#E3EAF0] border-width-[2px] cursor-pointer"
                  onClick={() => router.push('/profile-settings')}
                >
                  <div className="ml-3">
                    <UserAvatar name={userName} email={userEmail} size="sm" profileImage={profileImage} />
                  </div>
                  <p className="text-sm font-semibold leading-base text-left text-white ml-2 cursor-pointer">
                    {userName}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sidebar */}
      <aside
        className={twMerge(
          'hidden lg:flex lg:fixed top-0 left-0 z-40 flex-col justify-between w-[250px] flex-none rounded-[16px] bg-secondary border-r border-sidebar-border transition-transform duration-300 ease-in-out',
          menuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
          'lg:mt-[14px] lg:ml-[14px]',
          className
        )}
        style={{ height: 'calc(100vh - 28px)' }}
      >
        <div className="bg-secondary">
          {/* Header Section */}
          <Link
            href="/"
            className="cursor-pointer flex justify-center items-center w-full pt-[16px] pb-[8px] pl-[12px] pr-[12px]"
          >
            <img src="/images/sidebar-logo.png" alt="Logo" className="w-full h-auto" />
          </Link>

          {/* New Chat Button */}
          <div className="flex flex-row justify-start items-center w-full  p-[12px]">
            <Button
              text="New Chat"
              text_font_size="text-xs"
              text_font_family="DM Sans"
              text_font_weight="font-medium"
              text_line_height="leading-sm"
              text_color="text-primary-foreground"
              fill_background_color="bg-primary-background"
              border_border="1px solid #ffffff51"
              border_border_radius="rounded-xl"
              layout_width="full"
              className="gap-[4px]"
              onClick={() => router.push('/regintelx?newChat=true')}
              leftImage={{
                src: '/images/img_icon_outline_plussm.svg',
                width: 20,
                height: 20,
              }}
            />
          </div>

          {/* Menu Label */}
          <div className=" py-[12px] px-[12px] text-[12px]">
            <p className="font-medium tracking-[1px] text-left uppercase text-white">
              Menu
            </p>
          </div>

          {/* Sidebar Menu */}
          <SidebarMenu />
        </div>

        {/* User Profile Section */}
        <div className="flex flex-col  justify-start items-center w-full bg-secondary rounded-b-lg">
          {/* Divider */}
          <div className="w-full  bg-main border-b border-solid border-secondary-light"></div>
          <div className=" px-[12px] py-[12px] w-full">
            <div
              className="flex items-center gap-[9px] px-[4px] py-[4px] bg-[#F3F7FB] rounded-[100px] bg-fifth border-[#E3EAF0] border-width-[2px] cursor-pointer"
              onClick={() => router.push('/profile-settings')}
            >
              <div className="ml-3">
                <UserAvatar name={userName} email={userEmail} size="sm" profileImage={profileImage} />
              </div>
              <p className="text-sm font-semibold leading-base text-left text-white ml-2 cursor-pointer">
                {userName}
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Overlay */}
      {menuOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden" onClick={toggleMenu} />
      )}
    </>
  );
};

export default Sidebar;
