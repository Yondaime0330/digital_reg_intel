'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { twMerge } from 'tailwind-merge';
import { useRole } from '@/lib/hooks/useRole';
import { 
  Home, 
  Sparkles, 
  Puzzle, 
  FileText, 
  Bell, 
  Book, 
  HelpCircle,
  Settings,
  MessageSquare,
  Calendar,
  Activity,
  Database,
  Users,
  History,
  ClipboardList
} from 'lucide-react';

interface MenuItem {
  id: string;
  label: string;
  iconName: string;
  href: string;
  active?: boolean;
}

// Lucide React icon components with theme-aware styling
const icons = {
  home: (className: string) => <Home className={className} size={16} />,
  sparkles: (className: string) => <Sparkles className={className} size={16} />,
  puzzle: (className: string) => <Puzzle className={className} size={16} />,
  pr: (className: string) => <FileText className={className} size={16} />,
  bell: (className: string) => <Bell className={className} size={16} />,
  book: (className: string) => <Book className={className} size={16} />,
  help: (className: string) => <HelpCircle className={className} size={16} />,
  settings: (className: string) => <Settings className={className} size={16} />,
  message: (className: string) => <MessageSquare className={className} size={16} />,
  calendar: (className: string) => <Calendar className={className} size={16} />,
  activity: (className: string) => <Activity className={className} size={16} />,
  database: (className: string) => <Database className={className} size={16} />,
  users: (className: string) => <Users className={className} size={16} />,
  history: (className: string) => <History className={className} size={16} />,
  clipboard: (className: string) => <ClipboardList className={className} size={16} />
};

const SidebarMenu = () => {
  const pathname = usePathname()
  const { isAdmin } = useRole()
  const baseMenuItems: MenuItem[] = [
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
      id: 'regmonitor',
      label: 'DigitalReg Monitor',
      iconName: 'pr',
      href: '/regmonitor',
      active: pathname === '/regmonitor'
    },
    // {
    //   id: 'scorecard',
    //   label: 'DigitalReg Scorecard',
    //   iconName: 'puzzle',
    //   href: '/scorecard',
    //   active: pathname === '/scorecard'
    // },
    {
      id: 'drsr',
      label: 'Digital Regulatory &nbsp;&nbsp; Supervision Record',
      iconName: 'clipboard',
      href: '/drsr',
      active: pathname?.startsWith('/drsr')
    },
    // {
    //   id: 'schedule-update',
    //   label: 'Document Updates',
    //   iconName: 'calendar',
    //   href: '/schedule-update',
    //   active: pathname === '/schedule-update'
    // },
    // {
    //   id: 'scrapped-dates',
    //   label: 'Regulatory Activity',
    //   iconName: 'activity',
    //   href: '/scrapped-dates',
    //   active: pathname === '/scrapped-dates'
    // },
    // {
    //   id: 'alerts',
    //   label: 'Alerts & Preferences',
    //   iconName: 'bell',
    //   href: '/alerts',
    //   active: pathname === '/alerts'
    // },
    // {
    //   id: 'resources',
    //   label: 'Resources',
    //   iconName: 'book',
    //   href: '/resources',
    //   active: pathname === '/resources'
    // },
    {
      id: 'notifications',
      label: 'Notifications',
      iconName: 'message',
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

  const adminMenuItems: MenuItem[] = [
    {
      id: 'data-management',
      label: 'Data Management',
      iconName: 'database',
      href: '/data-management',
      active: pathname === '/data-management'
    },
    {
      id: 'user-management',
      label: 'User Management',
      iconName: 'users',
      href: '/user-management',
      active: pathname === '/user-management'
    },
    // {
    //   id: 'scorecard-history',
    //   label: 'Scorecard History',
    //   iconName: 'history',
    //   href: '/scorecard-history',
    //   active: pathname === '/scorecard-history'
    // }
  ]

  // Combine base menu items with admin items if user is admin
  const menuItems = isAdmin() 
    ? [...baseMenuItems, ...adminMenuItems]
    : baseMenuItems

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
              <span className="text-[13px] font-medium leading-sm text-left text-white ml-2 cursor-pointer" dangerouslySetInnerHTML={{ __html: item.label }}></span>
            </Link>
          );
        })}
      </div>
    </nav>
  )
}

export default SidebarMenu