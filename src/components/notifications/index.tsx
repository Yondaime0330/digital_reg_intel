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
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [error, setError] = useState<string | null>(null);
    const [unreadCount, setUnreadCount] = useState(0);
    const [isConnected, setIsConnected] = useState(false);

    useEffect(() => {
        loadNotifications();
        setupRealTimeUpdates();
        
        // Cleanup on unmount
        return () => {
            if (eventSource) {
                eventSource.close();
            }
        };
    }, [activeFilter, currentPage]);

    let eventSource: EventSource | null = null;

    const setupRealTimeUpdates = () => {
        const user = localStorage.getItem('user');
        const userId = user ? JSON.parse(user).id : '';
        
        if (eventSource) {
            eventSource.close();
        }

        eventSource = new EventSource(`/api/notifications/stream?userId=${userId}`);
        
        eventSource.onopen = () => {
            setIsConnected(true);
            console.log('Connected to notification stream');
        };

        eventSource.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data);
                
                if (data.type === 'notification_update') {
                    setUnreadCount(data.unreadCount);
                    
                    // If there's a new notification and we're on the first page, refresh
                    if (data.latestNotification && currentPage === 1) {
                        loadNotifications();
                    }
                }
            } catch (error) {
                console.error('Error parsing SSE data:', error);
            }
        };

        eventSource.onerror = (error) => {
            console.error('SSE connection error:', error);
            setIsConnected(false);
        };
    };

    const loadNotifications = async (): Promise<void> => {
        try {
            setLoading(true);
            setError(null);

            // Get user ID from localStorage or session
            const user = localStorage.getItem('user');
            const userId = user ? JSON.parse(user).id : '';
            const params = new URLSearchParams({
                userId,
                category: activeFilter,
                page: currentPage.toString(),
                limit: '10'
            });

            const response = await fetch(`/api/notifications?${params}`);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            
            if (data.success) {
                setNotifications(data.notifications);
                setTotalPages(data.pagination.totalPages);
            } else {
                throw new Error(data.error || 'Failed to load notifications');
            }
        } catch (error) {
            console.error('Failed to load notifications:', error);
            setError(error instanceof Error ? error.message : 'Failed to load notifications');
            // Fallback to empty array on error
            setNotifications([]);
        } finally {
            setLoading(false);
        }
    };

    const handleMarkAllAsRead = async (): Promise<void> => {
        try {
            const user = localStorage.getItem('user');
            const userId = user ? JSON.parse(user).id : '';
            
            const response = await fetch('/api/notifications/mark-all-read', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    userId,
                    category: activeFilter
                })
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            
            if (data.success) {
                // Update local state
                setNotifications(prev =>
                    prev.map(notification => ({ ...notification, isRead: true }))
                );
                
                // Dispatch custom event to update notification badge
                window.dispatchEvent(new CustomEvent('notificationsUpdated'));
            } else {
                throw new Error(data.error || 'Failed to mark notifications as read');
            }
        } catch (error) {
            console.error('Failed to mark notifications as read:', error);
            setError(error instanceof Error ? error.message : 'Failed to mark notifications as read');
        }
    };

    const handleFilterChange = (filter: keyof NotificationFilters): void => {
        setActiveFilter(filter);
        setCurrentPage(1); // Reset to first page when changing filter
    };

    const handleActionClick = async (notificationId: string): Promise<void> => {
        try {
            const user = localStorage.getItem('user');
            const userId = user ? JSON.parse(user).id : '';
            
            const response = await fetch(`/api/notifications/${notificationId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    userId,
                    actionCompleted: true,
                    actionText: 'Added to Assessment'
                })
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            
            if (data.success) {
                // Update local state
                setNotifications(prev =>
                    prev.map(notification =>
                        notification.id === notificationId
                            ? { ...notification, actionCompleted: true, actionText: 'Added to Assessment' }
                            : notification
                    )
                );
            } else {
                throw new Error(data.error || 'Failed to update notification');
            }
        } catch (error) {
            console.error('Failed to update notification:', error);
            setError(error instanceof Error ? error.message : 'Failed to update notification');
        }
    };

    const handleNotificationClick = async (notificationId: string): Promise<void> => {
        try {
            const user = localStorage.getItem('user');
            const userId = user ? JSON.parse(user).id : '';
            
            const response = await fetch(`/api/notifications/${notificationId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    userId,
                    isRead: true
                })
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            
            if (data.success) {
                // Update local state
                setNotifications(prev =>
                    prev.map(notification =>
                        notification.id === notificationId
                            ? { ...notification, isRead: true }
                            : notification
                    )
                );
                
                // Dispatch custom event to update notification badge
                window.dispatchEvent(new CustomEvent('notificationsUpdated'));
            } else {
                throw new Error(data.error || 'Failed to mark notification as read');
            }
        } catch (error) {
            console.error('Failed to mark notification as read:', error);
            setError(error instanceof Error ? error.message : 'Failed to mark notification as read');
        }
    };

    // Pagination handlers
    const handleNextPage = () => {
        if (currentPage < totalPages) {
            setCurrentPage(prev => prev + 1);
        }
    };

    const handlePrevPage = () => {
        if (currentPage > 1) {
            setCurrentPage(prev => prev - 1);
        }
    };

    const handleRefresh = () => {
        loadNotifications();
    };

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
                <div className="flex items-center gap-3">
                    <h1 className="leading-[0.95] tracking-[-0.02em] text-2xl sm:text-3xl md:text-4xl font-extrabold text-white">
                        Notifications
                    </h1>
                    {unreadCount > 0 && (
                        <span className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                            {unreadCount}
                        </span>
                    )}
                    <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} 
                         title={isConnected ? 'Connected' : 'Disconnected'} />
                </div>
                <div className="flex gap-2">
                    <Button
                        className={`px-4 py-3 cursor-pointer text-[14px] gap-[5px] border-[1px] border-[#E3EAF0] font-normal transition-all hover:bg-white text-black bg-white`}
                        leftImage={{
                            src: "/images/scorecard/search_book.svg",
                            width: 10,
                            height: 10
                        }}
                        size={'small'}
                        onClick={handleMarkAllAsRead}
                    >
                        Mark All as Read
                    </Button>
                    <Button
                        className={`px-4 py-3 cursor-pointer text-[14px] gap-[5px] border-[1px] border-[#E3EAF0] font-normal transition-all hover:bg-white text-black bg-white`}
                        leftImage={{
                            src: "/images/img_search.svg",
                            width: 10,
                            height: 10
                        }}
                        size={'small'}
                        onClick={handleRefresh}
                    >
                        Refresh
                    </Button>
                </div>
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
                {error && (
                    <div className="w-full bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
                        <p className="text-red-600 text-sm">{error}</p>
                        <Button
                            className="mt-2 px-3 py-1 text-xs bg-red-100 hover:bg-red-200 text-red-700"
                            onClick={handleRefresh}
                        >
                            Try Again
                        </Button>
                    </div>
                )}
                
                {loading ? (
                    <div className="flex flex-col  gap-[8px] w-full bg-secondary">
                        {[...Array(4)].map((_, i) => (
                            <div key={i} className="h-32 bg-background-main animate-pulse rounded-lg" />
                        ))}
                    </div>
                ) : (
                    <>
                        {
                            notifications.length > 0 ? notifications.map((item) => (
                                <div 
                                    key={item.id} 
                                    className="bg-secondary flex flex-row justify-start items-start w-full bg-white rounded-lg border-b border-solid border-background-main p-[16px] cursor-pointer hover:bg-gray-50 transition-colors"
                                    onClick={() => !item.isRead && handleNotificationClick(item.id)}
                                >
                                    <div className="flex justify-start items-start w-full rounded-[12px] p-[12px] gap-[15px]">
                                        <div className='relative'>
                                            {!item.isRead && (
                                                <div className='absolute bg-blue-500 w-[10px] h-[10px] rounded-[10px] -left-[10px] -top-[10px]'></div>
                                            )}
                                            <Image
                                                src="/images/notifications/alram.png"
                                                alt="Notification indicator"
                                                width={32}
                                                height={32}
                                            />
                                        </div>
                                        {renderNotificationContent(item)}
                                    </div>
                                </div>
                            )) : (
                                <div className="w-full text-center py-8 text-gray-500">
                                    No notifications found
                                </div>
                            )
                        }
                        
                        {/* Pagination Controls */}
                        {totalPages > 1 && (
                            <div className="flex justify-center items-center gap-4 mt-6">
                                <Button
                                    className={`px-4 py-2 text-sm border border-gray-300 rounded hover:bg-gray-50 ${
                                        currentPage === 1 ? 'opacity-50 cursor-not-allowed' : ''
                                    }`}
                                    onClick={handlePrevPage}
                                    disabled={currentPage === 1}
                                >
                                    Previous
                                </Button>
                                
                                <span className="text-sm text-gray-600">
                                    Page {currentPage} of {totalPages}
                                </span>
                                
                                <Button
                                    className={`px-4 py-2 text-sm border border-gray-300 rounded hover:bg-gray-50 ${
                                        currentPage === totalPages ? 'opacity-50 cursor-not-allowed' : ''
                                    }`}
                                    onClick={handleNextPage}
                                    disabled={currentPage === totalPages}
                                >
                                    Next
                                </Button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </section>
    )
}