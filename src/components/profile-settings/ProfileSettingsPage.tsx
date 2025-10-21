'use client';
import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { User } from 'lucide-react';

import ProfileInformation from './ProfileInformation';
import CompanyProfile from './CompanyProfile';
import Security from './Security';
import Subscriptions from './Subscriptions';
import TeamMembers from './TeamMembers';
import Report from './Reports';
import Preferences from './Preferences';

export default function ProfileSettingsPage() {
  const searchParams = useSearchParams();
  const pageParam = searchParams.get('page');

  const [activeTab, setActiveTab] = useState('Profile Information');

  useEffect(() => {
    switch (pageParam) {
      case 'subscription':
        setActiveTab('Subscription & Billing');
        break;
      case 'account':
        setActiveTab('Profile Information');
        break;
      case 'preferences':
        setActiveTab('Alert Preferences');
        break;
      case 'company':
        setActiveTab('Company Profile');
        break;
      default:
        setActiveTab('Profile Information');
    }
  }, [pageParam]);
  return (
    <section className="w-full flex flex-col  px-6 md:px-8 lg:px-4 gap-[16px] max-w-[1440px] mx-auto  py-[70px] lg:py-[3%]">
      {/* Page Title */}
      <h1 className="leading-[0.95] tracking-[-0.02em] text-2xl sm:text-3xl md:text-4xl font-extrabold text-white">
        Profile & Settings
      </h1>

      {/* Content Row */}
      <div className="flex flex-col sm:flex-row justify-start items-start w-full gap-[10px]">
        {/* Left Sidebar Menu */}
        <div className="flex flex-col  justify-start items-center sm:w-[220px] flex-none gap-[4px] w-full ">
          <div
            className={`flex flex-row justify-start items-center w-full gap-[5px] px-[16px] py-[6px] hover:bg-secondary rounded-full cursor-pointer ${activeTab == 'Profile Information' ? 'bg-secondary' : ''}`}
            onClick={() => setActiveTab('Profile Information')}
          >
            <User size={16} className="text-text-muted" />
            <span className="text-[14px] leading-xs text-left text-text-muted">Profile</span>
          </div>

          {/* Menu Items */}
          <div
            className={`flex flex-row justify-start items-center w-full gap-[5px] px-[16px] py-[6px] hover:bg-secondary rounded-full cursor-pointer ${activeTab == 'Company Profile' ? 'bg-secondary' : ''}`}
            onClick={() => setActiveTab('Company Profile')}
          >
            <img
              src="/images/img_icon_outline_office_building.svg"
              alt="Company Profile"
              className="w-[16px] h-auto"
            />
            <span className="text-[14px] leading-xs text-left text-text-muted">
              Company Profile
            </span>
          </div>

          <div
            className={`flex flex-row justify-start items-center w-full gap-[5px] px-[16px] py-[6px] hover:bg-secondary rounded-full cursor-pointer ${activeTab == 'Alert Preferences' ? 'bg-secondary' : ''}`}
            onClick={() => setActiveTab('Alert Preferences')}
          >
            <img
              src="/images/img_icon_outline_bell_blue_gray_400.svg"
              alt="Alert Preferences"
              className="w-[16px] h-auto"
            />
            <span className="text-[14px] leading-xs text-left text-text-muted">
              Alert Preferences
            </span>
          </div>

          {/* <div
						className={`flex flex-row justify-start items-center w-full gap-[5px] px-[16px] py-[6px] hover:bg-secondary rounded-full cursor-pointer ${activeTab == 'Team Members' ? 'bg-secondary' : ''}`}
						onClick={() => setActiveTab("Team Members")}>
						<img
							src="/images/img_icon_outline_user_group.svg"
							alt="Team Members"
							className="w-[16px] h-auto"
						/>
						<span className="text-[14px] leading-xs text-left text-text-muted">
							Team Members
						</span>
					</div> */}

          <div
            className={`flex flex-row justify-start items-center w-full gap-[5px] px-[16px] py-[6px] hover:bg-secondary rounded-full cursor-pointer ${activeTab == 'Subscription & Billing' ? 'bg-secondary' : ''}`}
            onClick={() => setActiveTab('Subscription & Billing')}
          >
            <img
              src="/images/img_icon_outline_credit_card.svg"
              alt="Subscriptions & Billing"
              className="w-[16px] h-auto"
            />
            <span className="text-[14px] leading-xs text-left text-text-muted">
              Subscriptions & Billing
            </span>
          </div>

          <div
            className={`flex flex-row justify-start items-center w-full gap-[5px] px-[16px] py-[6px] hover:bg-secondary rounded-full cursor-pointer ${activeTab == 'Reports & Exports' ? 'bg-secondary' : ''}`}
            onClick={() => setActiveTab('Reports & Exports')}
          >
            <img
              src="/images/img_icon_outline_document_report.svg"
              alt="Reports & Exports"
              className="w-[16px] h-auto"
            />
            <span className="text-[14px] leading-xs text-left text-text-muted">
              Reports & Exports
            </span>
          </div>

          <div
            className={`flex flex-row justify-start items-center w-full gap-[5px] px-[16px] py-[6px] hover:bg-secondary rounded-full cursor-pointer ${activeTab == 'Security' ? 'bg-secondary' : ''}`}
            onClick={() => setActiveTab('Security')}
          >
            <img src="/images/img_icon_outline_sh.svg" alt="Security" className="w-[16px] h-auto" />
            <span className="text-[14px] leading-xs text-left text-text-muted">Security</span>
          </div>
        </div>
        {activeTab === 'Profile Information' && <ProfileInformation />}
        {activeTab === 'Company Profile' && <CompanyProfile />}
        {activeTab === 'Security' && <Security />}
        {activeTab === 'Subscription & Billing' && <Subscriptions />}
        {activeTab === 'Team Members' && <TeamMembers />}
        {activeTab === 'Reports & Exports' && <Report />}
        {activeTab === 'Alert Preferences' && <Preferences />}
      </div>
    </section>
  );
}
