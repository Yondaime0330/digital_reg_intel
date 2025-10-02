'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { twMerge } from 'tailwind-merge';

interface MenuItem {
  id: string;
  label: string;
  iconName: string;
  href: string;
  active?: boolean;
}

// SVG icon components with theme-aware styling
const icons = {
  home: (className: string) => (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <path d="M2 8L3.33333 6.66667M3.33333 6.66667L8 2L12.6667 6.66667M3.33333 6.66667V13.3333C3.33333 13.7015 3.63181 14 4 14H6M12.6667 6.66667L14 8M12.6667 6.66667V13.3333C12.6667 13.7015 12.3682 14 12 14H10M6 14C6.36819 14 6.66667 13.7015 6.66667 13.3333V10.6667C6.66667 10.2985 6.96514 10 7.33333 10H8.66667C9.03486 10 9.33333 10.2985 9.33333 10.6667V13.3333C9.33333 13.7015 9.63181 14 10 14M6 14H10" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  sparkles: (className: string) => (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <path d="M6.542 10.602L6 12.5l-.542-1.898a3 3 0 01-2.06-2.06L1.5 8l1.898-.542a3 3 0 012.06-2.06L6 3.5l.542 1.898a3 3 0 012.06 2.06L10.5 8l-1.898.542a3 3 0 01-2.06 2.06z" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  puzzle: (className: string) => (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <path d="M9.5 4.058c0-.236.124-.451.267-.639.148-.194.233-.423.233-.669 0-.691-.672-1.25-1.5-1.25S7 2.059 7 2.75c0 .246.085.475.233.669.143.188.267.403.267.639v0a.427.427 0 01-.438.429 32.26 32.26 0 01-2.775-.2c.124 1.075.195 2.167.21 3.271a.438.438 0 01-.439.442v0c-.236 0-.451-.124-.639-.267a1.098 1.098 0 00-.669-.233c-.691 0-1.25.672-1.25 1.5s.559 1.5 1.25 1.5c.246 0 .475-.085.669-.233.188-.143.403-.267.639-.267v0c.207 0 .37.173.355.38a32.026 32.026 0 00-.428 3.371c1.012.127 2.039.206 3.077.236a.427.427 0 00.438-.429v0c0-.236-.124-.451-.267-.639a1.098 1.098 0 01-.233-.669c0-.69.672-1.25 1.5-1.25.829 0 1.5.56 1.5 1.25 0 .246-.085.475-.233.669-.143.188-.267.403-.267.639v0c0 .222.185.399.407.387a32.067 32.067 0 003.618-.42 32.033 32.033 0 00.388-3.145.355.355 0 00-.355-.38v0c-.236 0-.451.124-.639.267-.194.148-.423.233-.669.233-.69 0-1.25-.672-1.25-1.5s.56-1.5 1.25-1.5c.246 0 .475.085.669.233.188.143.403.267.639.267v0a.438.438 0 00.439-.442 32.281 32.281 0 00-.247-3.573c-1.257.228-2.54.383-3.844.459a.385.385 0 01-.407-.387v0z" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  pr: (className: string) => (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <path d="M13 9.5v-1.75a2.25 2.25 0 00-2.25-2.25h-1A.75.75 0 019 4.75v-1a2.25 2.25 0 00-2.25-2.25H5.5m1.5 0H3.75a.75.75 0 00-.75.75v11.5c0 .414.336.75.75.75h8.5a.75.75 0 00.75-.75V7.5a6 6 0 00-6-6z" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  bell: (className: string) => (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <path d="M9.905 11.388a15.899 15.899 0 003.636-.873A5.978 5.978 0 0112 6.5v-.467C12 4.186 10.484 2.667 8.571 2.667H6.429C4.516 2.667 3 4.186 3 6.033V6.5a5.978 5.978 0 01-1.541 4.015c1.155.427 2.373.723 3.636.873m5.81 0a16.17 16.17 0 01-5.81 0m5.81 0a2 2 0 11-5.81 0" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  help: (className: string) => (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <path d="M6.586 5.013c.781-.684 2.047-.684 2.828 0 .781.683.781 1.791 0 2.474-.135.12-.287.218-.447.295-.497.241-.967.666-.967 1.218v.5M14 8a6 6 0 11-12 0 6 6 0 0112 0zm-6 3.5h.005v.005H8v-.005z" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )
};

const SidebarMenu = () => {
  const pathname = usePathname()
  
  const menuItems: MenuItem[] = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      iconName: 'home',
      href: '/dashboard',
      active: pathname === '/dashboard'
    },
    {
      id: 'regintelx',
      label: 'DigitalReg GPT',
      iconName: 'sparkles',
      href: '/regintelx',
      active: pathname === '/regintelx'
    },
    {
      id: 'scorecard',
      label: 'DigitalReg Scorecard',
      iconName: 'puzzle',
      href: '/scorecard',
      active: pathname === '/scorecard'
    },
    {
      id: 'regmonitor',
      label: 'DigitalReg Monitor',
      iconName: 'pr',
      href: '/regmonitor',
      active: pathname === '/regmonitor'
    },
    {
      id: 'notifications',
      label: 'Notifications',
      iconName: 'bell',
      href: '/notifications',
      active: pathname === '/notifications'
    },
    {
      id: 'contact',
      label: 'Contact Us',
      iconName: 'help',
      href: '/contact',
      active: pathname === '/contact'
    }
  ]

  return (
    <nav className="flex flex-col justify-start items-center w-full">
      <div className="flex flex-col justify-start items-center w-full pl-[15px]">
        {menuItems.map((item) => {
          const IconComponent = icons[item.iconName as keyof typeof icons];
          const iconClassName = twMerge(
            'w-4 h-4 ml-3 transition-colors duration-200',
            item.active 
              ? 'stroke-[#295fd8] dark:stroke-[#60a5fa]' 
              : 'stroke-[#191E2B] dark:stroke-[#e5e7eb]'
          );
          
          return (
            <Link
              key={item.id}
              href={item.href}
              className={twMerge(
                'flex flex-row justify-start items-center w-full p-[10px] pl-[0px] transition-colors duration-200',
                item.active 
                  ? 'bg-fifth rounded-bl-[100px] rounded-tl-[100px]' 
                  : 'hover:bg-fifth bg-secondary rounded-bl-[100px] rounded-tl-[100px]'
              )}
            >
              {IconComponent && IconComponent(iconClassName)}
              <span className="text-[13px] font-medium leading-sm text-left text-white ml-2">
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  )
}

export default SidebarMenu