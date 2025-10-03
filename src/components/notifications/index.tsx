'use client';
import { useState, useEffect } from 'react';

import Button from "../ui/Button";
import Tab from '../ui/Tab';
import Line from '../ui/Line';
import Image from 'next/image';

export interface NotificationItem {
    id: string;
    type: 'regulatory' | 'assessment' | 'scorecard';
    title: string;
    description: string;
    timestamp: string;
    isRead: boolean;
    hasAction?: boolean;
    actionText?: string;
    actionCompleted?: boolean;
    attachment?: {
        name: string;
        size: string;
        type: string;
    };
    category: 'all' | 'ai' | 'finance' | 'crypto' | 'jurisdiction';
}

export interface NotificationFilters {
    all: boolean;
    ai: boolean;
    finance: boolean;
    crypto: boolean;
    jurisdiction: boolean;
}

export default function Notifications() {
    const [notifications, setNotifications] = useState<NotificationItem[]>([]);
    const [activeFilter, setActiveFilter] = useState<keyof NotificationFilters>('all');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadNotifications();
    }, []);

    const loadNotifications = async (): Promise<void> => {
        try {
            // Simulate API call
            setTimeout(() => {
                setNotifications([
                    {
                        id: '1',
                        type: 'regulatory',
                        title: 'New Regulatory is out ready to get informations about UNIX directory tree hierarchy... and add it on to your Assessment',
                        description: 'Commission Delegated Regulation (EU) 2025/300 of 10 October 2024 supplementing Regulation (EU) 2023/1114 of the European Parliament and of the Council with regard to regulatory technical standards on information to be exchanged between competent authorities',
                        timestamp: 'Today at 9:42 AM',
                        isRead: false,
                        hasAction: true,
                        actionText: 'Add to Assessment',
                        actionCompleted: false,
                        category: 'all'
                    },
                    {
                        id: '2',
                        type: 'scorecard',
                        title: 'Compliance Readiness Scorecards is goin hight reaching to 10+',
                        description: '',
                        timestamp: 'Last Wednesday at 9:42 AM',
                        isRead: false,
                        category: 'all'
                    },
                    {
                        id: '3',
                        type: 'assessment',
                        title: 'New Assessment is coming, suitable to you filters.',
                        description: 'Commission Delegated Regulation (EU) 2025/300 of 10 October 2024 supplementing Regulation (EU) 2023/1114 of the European Parliament and of the Council with regard to regulatory technical standards on information to be exchanged between competent authorities',
                        timestamp: 'Last Wednesday at 9:42 AM',
                        isRead: true,
                        hasAction: true,
                        actionText: 'Added to Assessment',
                        actionCompleted: true,
                        category: 'all'
                    },
                    {
                        id: '4',
                        type: 'assessment',
                        title: 'New Assessment is coming, suitable to you filters.',
                        description: '',
                        timestamp: 'Last Wednesday at 9:42 AM',
                        isRead: true,
                        attachment: {
                            name: 'EY_review.pdf',
                            size: '2mb',
                            type: 'pdf'
                        },
                        category: 'all'
                    },
                    {
                        id: '5',
                        type: 'assessment',
                        title: 'New Assessment is coming, suitable to you filters.',
                        description: 'Compare the regulatory risk in the U.S. vs EU for token issuers.',
                        timestamp: 'Last Wednesday at 9:42 AM',
                        isRead: true,
                        hasAction: true,
                        actionText: 'Add to Assessment',
                        actionCompleted: false,
                        category: 'all'
                    }
                ]);
                setLoading(false);
            }, 1000);
        } catch (error) {
            console.error('Failed to load notifications:', error);
            setLoading(false);
        }
    };

    const handleMarkAllAsRead = (): void => {
        setNotifications(prev =>
            prev.map(notification => ({ ...notification, isRead: true }))
        );
    };

    const handleFilterChange = (filter: keyof NotificationFilters): void => {
        setActiveFilter(filter);
    };

    const handleActionClick = (notificationId: string): void => {
        setNotifications(prev =>
            prev.map(notification =>
                notification.id === notificationId
                    ? { ...notification, actionCompleted: true, actionText: 'Added to Assessment' }
                    : notification
            )
        );
    };

    const filteredNotifications = notifications.filter(notification => {
        if (activeFilter === 'all') return true;
        return notification.category === activeFilter;
    });

    const renderNotificationContent = (notification: NotificationItem) => {

        return (
            <div className="flex flex-col justify-start items-start w-full gap-[8px]">
                <p className="text-[14px]">
                    {
                        notification.type === 'scorecard' ? (
                            <>
                                <span className="font-semibold  text-[18px]">Compliance Readiness Scorecards</span>
                                <span> is goin hight reaching to </span>
                                <span className="font-bold">10+ </span>
                            </>
                        ) : notification.type === 'assessment' && notification.id === '5' ? (
                            <>
                                <span className="font-bold  text-[18px]">New Assessment is coming,</span>
                                <span> suitable to you filters.</span>
                            </>
                        ) : (
                            <>
                                <span className="font-semibold text-[18px]">New Assessment is coming, </span>
                                <span>suitable to you filters.</span>
                            </>
                        )
                    }
                </p>

                {notification.description && (
                    <div className="flex flex-row justify-start items-center ">
                        <Line
                            width="4px"
                            height="40px"
                            backgroundColor="bg-background-main"
                            borderRadius="rounded-xs"
                        />
                        <p className="text-[16px] font-medium leading-xl text-left text-muted-light">
                            {notification.description}
                        </p>
                    </div>
                )}

                {notification.attachment && (
                    <div className="flex flex-row justify-start items-center w-full ">
                        <div className="flex flex-row justify-start items-center w-full gap-[5px]">
                            <Image
                                src="/images/notifications/attachment.png"
                                alt="File type"
                                className="rounded-sm"
                                width={24}
                                height={24}
                            />
                            <p className="text-[14px] text-left text-primary-dark">
                                {notification.attachment.name}
                            </p>
                            <p className="text-[14px] text-left text-gray-500">
                                {notification.attachment.size}
                            </p>
                        </div>
                    </div>
                )}

                {notification.hasAction && (
                    <div className="">
                        {notification.actionCompleted ? (
                            <div className="gap-[5px] flex flex-row justify-center items-center pt-[6px] pr-[6px] pb-[6px] pl-[16px] border border-solid border-secondary-light rounded-2xl bg-secondary-background">
                                <Image
                                    src="/images/notifications/check.png"
                                    alt="Check"
                                    width={10}
                                    height={10}
                                />
                                <p className="text-[13px] font-semibold  text-left text-primary-dark py-1 px-3">
                                    Added to Assessment
                                </p>
                            </div>
                        ) : (
                            <Button
                                text="Add to Assessment"
                                leftImage={{
                                    src: "/images/img_icon_outline_plussm.svg",
                                    width: 16,
                                    height: 16
                                }}
                                className='text-[13px] py-3'
                                size={'small'}
                                onClick={() => handleActionClick(notification.id)}
                            />
                        )}
                    </div>
                )}

                <p className="font-medium text-left text-muted text-[14px]">
                    {notification.timestamp}
                </p>
            </div>
        );
    };
    return (
        <section className="w-full flex flex-col  px-6 md:px-8 lg:px-4 gap-[16px] max-w-[1080px] mx-auto  py-[70px] lg:py-[3%]">
            {/* Page Title */}
            <div className="flex flex-row flex-wrap justify-between items-center w-full">
                <h1 className="leading-[0.95] tracking-[-0.02em] text-2xl sm:text-3xl md:text-4xl font-extrabold text-white">
                    Notifications
                </h1>
                <Button
                    className={`px-4 py-3 cursor-pointer text-[14px] gap-[5px] border-[1px] border-[#E3EAF0] font-normal transition-all hover:bg-white text-black bg-white`}
                    leftImage={{
                        src: "/images/scorecard/search_book.svg",
                        width: 10,
                        height: 10
                    }}
                    size={'small'}
                >
                    Mark All as Read
                </Button>
            </div>

            <div className="w-full flex flex-row justify-start items-center">
                <Button
                    className={`px-4 py-3 cursor-pointer text-[13px] gap-[5px] border-[1px] border-[#E3EAF0] font-normal transition-all  rounded-tr-[0px] rounded-br-[0px] hover:bg-white hover:text-black ${activeFilter === 'all'
                        ? 'text-[#FFFFFF]'
                        : 'bg-[#f3f7fb] text-[#8494A4]'
                        }`}
                    onClick={() => handleFilterChange('all')}
                    size={'small'}
                >
                    All
                </Button>
                <Button
                    className={`px-4 py-3 cursor-pointer text-[13px] gap-[5px] border-[1px] border-[#E3EAF0] font-normal transition-all rounded-tl-[0px] rounded-bl-[0px] rounded-tr-[0px] rounded-br-[0px] hover:bg-white hover:text-black ${activeFilter === 'ai'
                        ? 'text-[#FFFFFF]'
                        : 'bg-[#f3f7fb] text-[#8494A4]'
                        }`}
                    onClick={() => handleFilterChange('ai')}
                    size={'small'}
                >
                    AI
                </Button>
                <Button
                    className={`px-4 py-3 cursor-pointer text-[13px] gap-[5px] border-[1px] border-[#E3EAF0] font-normal transition-all  rounded-tl-[0px] rounded-bl-[0px] rounded-tr-[0px] rounded-br-[0px] hover:bg-white hover:text-black ${activeFilter === 'finance'
                        ? 'text-[#FFFFFF]'
                        : 'bg-[#f3f7fb] text-[#8494A4]'
                        }`}
                    onClick={() => handleFilterChange('finance')}
                    size={'small'}
                >
                    Finance
                </Button>
                <Button
                    className={`px-4 py-3 cursor-pointer text-[13px] gap-[5px] border-[1px] border-[#E3EAF0] font-normal transition-all rounded-tl-[0px] rounded-bl-[0px]  rounded-tr-[0px] rounded-br-[0px] hover:bg-white hover:text-black ${activeFilter === 'crypto'
                        ? 'text-[#FFFFFF]'
                        : 'bg-[#f3f7fb] text-[#8494A4]'
                        }`}
                    onClick={() => handleFilterChange('crypto')}
                    size={'small'}
                >
                    Crypto
                </Button>
                <Button
                    className={`px-4 py-3 cursor-pointer text-[13px] gap-[5px] border-[1px] border-[#E3EAF0] font-normal transition-all rounded-tl-[0px] rounded-bl-[0px] hover:bg-white hover:text-black ${activeFilter === 'jurisdiction'
                        ? 'text-[#FFFFFF]'
                        : 'bg-[#f3f7fb] text-[#8494A4]'
                        }`}
                    onClick={() => handleFilterChange('jurisdiction')}
                    size={'small'}
                >
                    Jurisdiction
                </Button>
            </div>

            <div className="flex flex-col justify-start items-center w-full gap-[8px]">
                {loading ? (
                    <div className="flex flex-col  gap-[8px] w-full bg-secondary">
                        {[...Array(4)].map((_, i) => (
                            <div key={i} className="h-32 bg-background-main animate-pulse rounded-lg" />
                        ))}
                    </div>
                ) : (
                    <>
                        {
                            filteredNotifications.length > 0 ? filteredNotifications.map((item) => (
                                <div className="bg-secondary flex flex-row justify-start items-start w-full bg-white rounded-lg border-b border-solid border-background-main p-[16px]">
                                    <div className="flex justify-start items-start w-full rounded-[12px] p-[12px] gap-[15px]">
                                        <div className='relative'>
                                            <div className='absolute bg-blue-500 w-[10px] h-[10px] rounded-[10px] -left-[10px] -top-[10px]'></div>
                                            <Image
                                                src="/images/notifications/alram.png"
                                                alt="Unread indicator"
                                                width={32}
                                                height={32}
                                            />
                                        </div>
                                        {renderNotificationContent(item)}
                                    </div>
                                </div>
                            )) : "No result "
                        }
                    </>
                )}
            </div>
        </section>
    )
}