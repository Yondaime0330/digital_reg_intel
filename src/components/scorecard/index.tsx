'use client';

import { useEffect, useMemo, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link'
import Image from 'next/image';

import { Input } from '../ui/input';
import Button from '../ui/Button';
import { supabase } from '@/lib/supabaseClient';

type CompliancePageProps = {
    username: string;
};

interface ReportItem {
    id: string;
    title: string;
    urgency_label: string;
    domain: string;
    jurisdiction: string;
    agency: string;
    updated_at: string;
    regulation_id: string;
    user_id: string;
    summary: string;
    why_this_matters: string;
    added_at?: string;
    tags?: string | null;
}

const filterOptions: Record<string, string[] | 'date-range'> = {
    Urgency: ['High', 'Medium', 'Low'],
    Domain: ['AI', 'Blockchain', 'Crypto', 'DeFi'],
    Jurisdiction: ['US', 'EU', 'Others'],
    Agency: ['SEC', 'EUR-lux', 'CFTC', 'Others'],
    Date: 'date-range',
};

// Mapping filter labels to actual data field names
const filterFieldMapping: Record<string, string> = {
    'Urgency': 'urgency_label',
    'Domain': 'domain',
    'Jurisdiction': 'jurisdiction',
    'Agency': 'agency',
    'Date': 'updated_at',
};

type SelectedFilters = {
    [key: string]: string[] | { from?: string; to?: string };
};

export default function Scorecard() {
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [reports, setReports] = useState<any[]>([]);
    const [username, setUsername] = useState('');
    const router = useRouter();
    const searchParams = useSearchParams();
    const [isLoading, setIsLoading] = useState(false);
    const [activeTab, setActiveTab] = useState<'scorecard' | 'report'>('scorecard');
    const [reportData, setReportData] = useState<ReportItem[]>([]);
    const [entriesPerPage, setEntriesPerPage] = useState(10);
    const [currentPage, setCurrentPage] = useState(1);
    const [selectedFilters, setSelectedFilters] = useState<SelectedFilters>({});
    const [openDropdown, setOpenDropdown] = useState<string | null>(null);
    const [isShowFilter, setFilterVisibility] = useState(false);
    const filterRef = useRef<HTMLDivElement>(null);

    // Fetch user data and set username
    useEffect(() => {
        const fetchUser = async () => {

            const {
                data: { session },
                error: sessionError,
            } = await supabase.auth.getSession();

            if (sessionError || !session?.user) {
                console.error("Session error or user not found:", sessionError?.message);
                router.replace("/auth/login");
                return;
            }

            const userId = session.user.id;

            // Fetch profile
            const { data: profileData, error: profileError } = await supabase
                .from("profiles")
                .select("username, email, has_paid")
                .eq("id", userId)
                .maybeSingle();

            if (profileError || !profileData) {
                console.error("Profile fetch error:", profileError?.message);
                router.replace("/auth/login");
                return;
            }

            setUsername(profileData.username || '');
        };
        fetchUser();
    }, []);

    // Click outside handler to close dropdowns
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (filterRef.current && !filterRef.current.contains(event.target as Node)) {
                setOpenDropdown(null);
            }
        }

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    // Fetch data when activeTab changes 
    useEffect(() => {
        if (activeTab === 'report') {
            const fetchReportData = async () => {
                const { data: user } = await supabase.auth.getUser();
                if (!user?.user) return;

                const { data, error } = await supabase
                    .from('scorecard_items')
                    .select('*')
                    .eq('user_id', user.user.id);

                if (!error && data) {
                    setReportData(data);
                }
                setLoading(false);
            };
            fetchReportData();
        } else {
            const fetchReports = async () => {
                const { data: { user }, error: userError } = await supabase.auth.getUser();
                if (userError || !user) {
                    setLoading(false);
                    return;
                }

                const { data, error } = await supabase
                    .from('compliance_reports')
                    .select('*')
                    .eq('user_id', user.id)
                    .order('created_at', { ascending: false });

                if (!error) {
                    setReports(data || []);
                }
                setLoading(false);
            };

            fetchReports();
        }
    }, [activeTab]);

    // Filter logic with proper field mapping
    const filteredData = useMemo(() => {
        console.log(selectedFilters, "filteredData")

        return reportData.filter((item) => {
            console.log(item, "item")
            const matchesSearch = item.title.toLowerCase().includes(search.toLowerCase());

            const matchesFilters = Object.entries(selectedFilters).every(([key, value]) => {
                if (!value) return true;

                if (key === 'Date' && !Array.isArray(value)) {
                    const fromDate = value.from ? new Date(value.from) : null;
                    const toDate = value.to ? new Date(value.to) : null;
                    const itemDate = new Date(item.updated_at);
                    return (
                        (!fromDate || itemDate >= fromDate) &&
                        (!toDate || itemDate <= toDate)
                    );
                }

                // Use proper field mapping
                const fieldName = filterFieldMapping[key];
                if (!fieldName) return true;

                const itemValue = item[fieldName as keyof ReportItem];
                return Array.isArray(value) && value.length > 0
                    ? value.includes(String(itemValue))
                    : true;
            });

            return matchesSearch && matchesFilters;
        });
    }, [search, selectedFilters, reportData]);

    // Filter scorecards by search term matching against report title/content
    const filteredReports = useMemo(() => {
        return reports.filter((item) =>
            item.report_name?.toLowerCase().includes(search.toLowerCase()) ||
            item.report_title?.toLowerCase().includes(search.toLowerCase()) ||
            username.toLowerCase().includes(search.toLowerCase())
        );
    }, [reports, search, username]);

    // Pagination logic for reports
    const totalPages = Math.ceil(filteredReports.length / entriesPerPage);
    const paginatedReports = filteredReports.slice(
        (currentPage - 1) * entriesPerPage,
        currentPage * entriesPerPage
    );

    // Pagination logic for report data
    const totalReportPages = Math.ceil(filteredData.length / entriesPerPage);
    const paginatedData = filteredData.slice(
        (currentPage - 1) * entriesPerPage,
        currentPage * entriesPerPage
    );

    // Reset current page when entriesPerPage or filters change
    useEffect(() => {
        setCurrentPage(1);
    }, [entriesPerPage, selectedFilters]);

    // Handle dropdown change for entries per page
    const handleEntriesChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setEntriesPerPage(Number(e.target.value));
    };

    // Handle filter checkbox changes
    const handleCheckboxChange = (category: string, option: string) => {
        setSelectedFilters((prev) => {
            const existing = (prev[category] as string[]) || [];
            const isChecked = existing.includes(option);
            return {
                ...prev,
                [category]: isChecked
                    ? existing.filter((item) => item !== option)
                    : [...existing, option],
            };
        });
    };

    // Handle date filter changes
    const handleDateChange = (category: string, field: 'from' | 'to', value: string) => {
        setSelectedFilters((prev) => {
            const existing = (prev[category] as { from?: string; to?: string }) || {};
            return {
                ...prev,
                [category]: {
                    ...existing,
                    [field]: value,
                },
            };
        });
    };

    // Reset filters
    const resetFilters = () => {
        setSelectedFilters({});
        setOpenDropdown(null);
    };

    // Toggle dropdown with proper event handling
    const toggleDropdown = (label: string, e: React.MouseEvent) => {
        e.stopPropagation();
        setOpenDropdown(openDropdown === label ? null : label);
    };

    // Format date for display
    const formatDate = (timestamp: string) => {
        const date = new Date(timestamp);
        return date.toLocaleString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: true,
        });
    };

    // Handle navigation
    const handleViewClick = (id: string) => {
        router.push(`/scorecard/details?id=${id}`);
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <section className="w-full max-w-[1440px] mx-auto flex flex-col gap-4 md:gap-6 px-4 sm:px-6 lg:px-8 py-4 md:py-6 lg:py-8">
            {/* Page Title */}
            <div className="flex flex-col gap-1 md:gap-2">
                <h1 className="text-lg md:text-xl lg:text-2xl font-semibold text-white leading-tight">
                    Compliance Readiness Scorecard
                </h1>
                <p className="text-sm md:text-base text-muted">
                    Manage your Scorecard and Regulation reports here.
                </p>
            </div>

            {/* Tab Navigation */}
            <div className="w-full flex flex-row justify-start items-center">
                <Button
                    className={`px-4 py-2 cursor-pointer text-[10px] gap-[5px] border-[1px] border-[#E3EAF0] font-normal transition-all  rounded-tr-[0px] rounded-br-[0px] hover:bg-white hover:text-black ${activeTab === 'scorecard'
                        ? 'bg-secondary text-black'
                        : 'bg-[#f3f7fb] text-[#8494A4]'
                        }`}
                    onClick={() => setActiveTab('scorecard')}
                >
                    <Image src="/images/scorecard/search_book.svg" alt="Scorecards" width={16} height={16} />
                    <span className="hidden sm:inline">My Scorecards</span>
                    <span className="sm:hidden">Scorecards</span>
                </Button>
                <Button
                    className={`px-4 py-2 cursor-pointer text-[10px] gap-[5px] border-[1px] border-[#E3EAF0] font-normal transition-all rounded-tl-[0px] rounded-bl-[0px] hover:bg-white hover:text-black ${activeTab === 'report'
                        ? 'bg-secondary text-black'
                        : 'bg-[#f3f7fb] text-[#8494A4]'
                        }`}
                    onClick={() => setActiveTab('report')}
                >
                    <Image src="/images/scorecard/book.svg" alt="Reports" width={16} height={16} />
                    <span className="hidden sm:inline">Regulation Report</span>
                    <span className="sm:hidden">Reports</span>
                </Button>
            </div>

            {/* Scorecard Tab Content */}
            {activeTab === 'scorecard' && (
                <div className="bg-secondary rounded-xl border border-gray-200 overflow-hidden">
                    {/* Header with Search and Action Button */}
                    <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 p-4 md:p-6 border-b border-gray-100">
                        <div className="flex-1 max-w-md">
                            <Input
                                placeholder="Search scorecards..."
                                className="w-full text-sm pl-10"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                leftElement={
                                    <Image src="/images/scorecard/search.svg" alt="Search" width={16} height={16} />
                                }
                            />
                        </div>
                        <Link
                            href="/scorecard/assessment"
                            className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-[#ffffff] text-xs md:text-sm font-medium px-4 py-2.5 rounded-lg transition-colors duration-200 whitespace-nowrap"
                        >
                            <Image src="/images/play.svg" alt="Run assessment" width={16} height={16} />
                            Run Readiness Scorecard
                        </Link>
                    </div>

                    {/* Desktop Table */}
                    <div className="hidden md:block overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 border-b border-gray-200 bg-secondary" >
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                                        SL.No
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                                        Name
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                                        Risk Level
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                                        Date & Time
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {paginatedReports.length > 0 ? (
                                    paginatedReports.map((item, index) => (
                                        <tr key={item.id} className="transition-colors duration-150">
                                            <td className="px-4 py-4 text-sm text-white">
                                                {(currentPage - 1) * entriesPerPage + index + 1}
                                            </td>
                                            <td className="px-4 py-4 text-sm text-white font-medium">
                                                {username}
                                            </td>
                                            <td className="px-4 py-4">
                                                <span
                                                    className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium ${Number(item?.compliance_score ?? 0) <= 3
                                                        ? 'bg-green-100 text-green-800'
                                                        : Number(item?.compliance_score ?? 0) <= 6
                                                            ? 'bg-yellow-100 text-yellow-800'
                                                            : 'bg-red-100 text-red-800'
                                                        }`}
                                                >
                                                    <div
                                                        className={`w-2 h-2 rounded-full ${Number(item?.compliance_score ?? 0) <= 3
                                                            ? 'bg-green-500'
                                                            : Number(item?.compliance_score ?? 0) <= 6
                                                                ? 'bg-yellow-500'
                                                                : 'bg-red-500'
                                                            }`}
                                                    />
                                                    {Number(item?.compliance_score ?? 0) <= 3
                                                        ? 'Low Risk'
                                                        : Number(item?.compliance_score ?? 0) <= 6
                                                            ? 'Medium Risk'
                                                            : 'High Risk'}
                                                </span>
                                            </td>
                                            <td className="px-4 py-4 text-sm text-white">
                                                {item.timestamp ? formatDate(item.timestamp) : 'N/A'}
                                            </td>
                                            <td className="px-4 py-4">
                                                <Button
                                                    leftImage={{
                                                        src: "/images/scorecard/eye.svg",
                                                        width: 16,
                                                        height: 16
                                                    }}
                                                    onClick={() => handleViewClick(item.id)}
                                                    className="bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 text-sm px-3 py-1.5"
                                                >
                                                    View
                                                </Button>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={5} className="px-4 py-12 text-center text-gray-500">
                                            <div className="flex flex-col items-center gap-2">
                                                <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                                                    <Image src="/images/scorecard/search_book.svg" alt="No data" width={24} height={24} />
                                                </div>
                                                <p className="text-sm font-medium">No scorecards found</p>
                                                <p className="text-xs text-gray-400">Start by running your first assessment</p>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Mobile Cards */}
                    <div className="md:hidden">
                        {paginatedReports.length > 0 ? (
                            <div className="p-4 space-y-4">
                                {paginatedReports.map((item, index) => (
                                    <div key={item.id} className="bg-gray-50 rounded-lg p-4 space-y-3">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <p className="text-sm font-medium text-white">{username}</p>
                                                <p className="text-xs text-gray-500">#{(currentPage - 1) * entriesPerPage + index + 1}</p>
                                            </div>
                                            <span
                                                className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${Number(item?.compliance_score ?? 0) <= 3
                                                    ? 'bg-green-100 text-green-800'
                                                    : Number(item?.compliance_score ?? 0) <= 6
                                                        ? 'bg-yellow-100 text-yellow-800'
                                                        : 'bg-red-100 text-red-800'
                                                    }`}
                                            >
                                                <div
                                                    className={`w-1.5 h-1.5 rounded-full ${Number(item?.compliance_score ?? 0) <= 3
                                                        ? 'bg-green-500'
                                                        : Number(item?.compliance_score ?? 0) <= 6
                                                            ? 'bg-yellow-500'
                                                            : 'bg-red-500'
                                                        }`}
                                                />
                                                {Number(item?.compliance_score ?? 0) <= 3
                                                    ? 'Low Risk'
                                                    : Number(item?.compliance_score ?? 0) <= 6
                                                        ? 'Medium Risk'
                                                        : 'High Risk'}
                                            </span>
                                        </div>
                                        <div className="text-xs text-muted">
                                            {item.timestamp ? formatDate(item.timestamp) : 'N/A'}
                                        </div>
                                        <Button
                                            leftImage={{
                                                src: "/images/scorecard/eye.svg",
                                                width: 16,
                                                height: 16
                                            }}
                                            onClick={() => handleViewClick(item.id)}
                                            className="w-full bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 text-sm"
                                        >
                                            View Details
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="p-8 text-center">
                                <div className="flex flex-col items-center gap-3">
                                    <div className="w-16 h-16 bg-gray-100 rounded-xl flex items-center justify-center">
                                        <Image src="/images/scorecard/search_book.svg" alt="No data" width={32} height={32} />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-white">No scorecards found</p>
                                        <p className="text-xs text-gray-500 mt-1">Start by running your first assessment</p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Pagination Footer */}
                    {filteredReports.length > 0 && (
                        <div className="flex flex-col sm:flex-row justify-between items-center gap-3 px-4 md:px-6 py-4 border-t border-gray-100 text-xs md:text-sm text-muted">
                            <div className="flex items-center gap-2">
                                <span>Show</span>
                                <select
                                    value={entriesPerPage}
                                    onChange={handleEntriesChange}
                                    className="border border-gray-300 rounded-md px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                                >
                                    <option value="10">10</option>
                                    <option value="12">12</option>
                                    <option value="20">20</option>
                                </select>
                                <span>entries</span>
                            </div>
                            <div>
                                Showing {(currentPage - 1) * entriesPerPage + 1} to{' '}
                                {Math.min(currentPage * entriesPerPage, filteredReports.length)} of{' '}
                                {filteredReports.length} entries
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Report Tab Content - keeping existing code unchanged */}
            {activeTab === 'report' && (
                <div className="bg-secondary rounded-xl border border-gray-200 overflow-hidden">
                    {/* Header with Search and Filter */}
                    <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 p-4 md:p-6 border-b border-gray-100">
                        <div className="flex-1 max-w-md">
                            <Input
                                placeholder="Search reports..."
                                className="w-full text-sm pl-10"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                leftElement={
                                    <Image src="/images/scorecard/search.svg" alt="Search" width={16} height={16} />
                                }
                            />
                        </div>
                        <Button
                            leftImage={{
                                src: "/images/scorecard/search.svg",
                                width: 16,
                                height: 16
                            }}
                            className="bg-white border border-blue-500 text-blue-600 hover:bg-blue-50 text-sm"
                            onClick={() => setFilterVisibility(!isShowFilter)}
                        >
                            Filter
                        </Button>
                    </div>

                    {/* Filters Section */}
                    {isShowFilter && (
                        <div ref={filterRef} className="p-4 md:p-6 border-b border-gray-100 bg-secondary">
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
                                {Object.entries(filterOptions).map(([label, options]) => (
                                    <div key={label} className="relative ">
                                        <label className="block text-xs font-medium text-gray-700 mb-2">
                                            {label}
                                        </label>
                                        <div
                                            className="relative w-full bg-secondary border border-gray-300 rounded-md px-3 py-2 cursor-pointer hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            onClick={(e) => toggleDropdown(label, e)}
                                        >
                                            <span className="block text-sm text-white truncate">
                                                {(() => {
                                                    const value = selectedFilters[label];
                                                    if (Array.isArray(value)) {
                                                        return value.length > 0 ? value.join(', ') : 'Select';
                                                    } else if (value && typeof value === 'object') {
                                                        return `${value.from || 'From'} - ${value.to || 'To'}`;
                                                    }
                                                    return 'Select';
                                                })()}
                                            </span>
                                            <Image
                                                src="/images/img_arrow_down.svg"
                                                alt="Dropdown"
                                                width={16}
                                                height={16}
                                                className="absolute right-3 top-1/2 transform -translate-y-1/2"
                                            />
                                        </div>
                                        {openDropdown === label && (
                                            <div className="absolute z-50 mt-1 w-full bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-y-auto">
                                                <div className="p-2">
                                                    {options === 'date-range' ? (
                                                        <div className="space-y-3">
                                                            <div>
                                                                <label className="block text-xs font-medium text-gray-700 mb-1">
                                                                    From:
                                                                </label>
                                                                <input
                                                                    type="date"
                                                                    value={!Array.isArray(selectedFilters[label]) ? selectedFilters[label]?.from || '' : ''}
                                                                    onChange={(e) => handleDateChange(label, 'from', e.target.value)}
                                                                    className="w-full border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                                    onClick={(e) => e.stopPropagation()}
                                                                />
                                                            </div>
                                                            <div>
                                                                <label className="block text-xs font-medium text-gray-700 mb-1">
                                                                    To:
                                                                </label>
                                                                <input
                                                                    type="date"
                                                                    value={!Array.isArray(selectedFilters[label]) ? selectedFilters[label]?.to || '' : ''}
                                                                    onChange={(e) => handleDateChange(label, 'to', e.target.value)}
                                                                    className="w-full border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                                    onClick={(e) => e.stopPropagation()}
                                                                />
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        (options as string[]).map((option) => (
                                                            <label
                                                                key={option}
                                                                className="flex items-center gap-2 p-2 hover:bg-gray-50 rounded cursor-pointer"
                                                                onClick={(e) => e.stopPropagation()}
                                                            >
                                                                <input
                                                                    type="checkbox"
                                                                    checked={Array.isArray(selectedFilters[label]) && selectedFilters[label].includes(option)}
                                                                    onChange={() => handleCheckboxChange(label, option)}
                                                                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                                                />
                                                                <span className="text-sm text-gray-700">{option}</span>
                                                            </label>
                                                        ))
                                                    )}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ))}
                                <div className="flex items-end">
                                    <Button
                                        onClick={resetFilters}
                                        className="w-full bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-300 text-sm"
                                    >
                                        Reset Filters
                                    </Button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Desktop Table */}
                    <div className="hidden lg:block overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-secondary border-b border-gray-200 text-white">
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider">
                                        Name
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider">
                                        Urgency
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider">
                                        Domain
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider">
                                        Jurisdiction
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider">
                                        Agency
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider">
                                        Updated Date
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {reportData.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="px-4 py-12 text-center text-gray-500">
                                            <div className="flex flex-col items-center gap-2">
                                                <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                                                    <Image src="/images/scorecard/book.svg" alt="No data" width={24} height={24} />
                                                </div>
                                                <p className="text-sm font-medium">No reports found</p>
                                                <p className="text-xs text-gray-400">Reports will appear here when available</p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : filteredData.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="px-4 py-12 text-center text-gray-500">
                                            <div className="flex flex-col items-center gap-2">
                                                <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                                                    <Image src="/images/scorecard/search.svg" alt="No results" width={24} height={24} />
                                                </div>
                                                <p className="text-sm font-medium">No matching reports</p>
                                                <p className="text-xs text-gray-400">Try adjusting your search or filters</p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    paginatedData.map((item) => (
                                        <tr key={item.id} className="transition-colors duration-150">
                                            <td className="px-4 py-4 text-sm text-white font-medium max-w-xs">
                                                <div className="truncate" title={item.title}>
                                                    {item.title.length > 50 ? `${item.title.substring(0, 50)}...` : item.title}
                                                </div>
                                            </td>
                                            <td className="px-4 py-4">
                                                <div className="flex items-center gap-2">
                                                    <div
                                                        className={`w-2 h-2 rounded-full ${item.urgency_label === 'High'
                                                            ? 'bg-red-500'
                                                            : item.urgency_label === 'Low'
                                                                ? 'bg-green-500'
                                                                : 'bg-yellow-500'
                                                            }`}
                                                    />
                                                    <span className="text-sm text-white">{item.urgency_label}</span>
                                                </div>
                                            </td>
                                            <td className="px-4 py-4 text-sm text-white">{item.domain || 'N/A'}</td>
                                            <td className="px-4 py-4 text-sm text-white">{item.jurisdiction}</td>
                                            <td className="px-4 py-4 text-sm text-white">{item.agency}</td>
                                            <td className="px-4 py-4 text-sm text-white">
                                                {new Date(item.updated_at).toLocaleDateString('en-GB', {
                                                    day: '2-digit',
                                                    month: '2-digit',
                                                    year: 'numeric',
                                                })}
                                            </td>
                                            <td className="px-4 py-4">
                                                <Button
                                                    leftImage={{
                                                        src: "/images/scorecard/eye.svg",
                                                        width: 16,
                                                        height: 16
                                                    }}
                                                    onClick={() => router.push(`/dashboard/carddetailspanel?id=${item.regulation_id}`)}
                                                    className="bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 text-sm px-3 py-1.5"
                                                >
                                                    View
                                                </Button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Mobile/Tablet Cards */}
                    <div className="lg:hidden">
                        {reportData.length === 0 ? (
                            <div className="p-8 text-center">
                                <div className="flex flex-col items-center gap-3">
                                    <div className="w-16 h-16 bg-gray-100 rounded-xl flex items-center justify-center">
                                        <Image src="/images/scorecard/book.svg" alt="No data" width={32} height={32} />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-white">No reports found</p>
                                        <p className="text-xs text-gray-500 mt-1">Reports will appear here when available</p>
                                    </div>
                                </div>
                            </div>
                        ) : filteredData.length === 0 ? (
                            <div className="p-8 text-center">
                                <div className="flex flex-col items-center gap-3">
                                    <div className="w-16 h-16 bg-gray-100 rounded-xl flex items-center justify-center">
                                        <Image src="/images/scorecard/search.svg" alt="No results" width={32} height={32} />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-white">No matching reports</p>
                                        <p className="text-xs text-gray-500 mt-1">Try adjusting your search or filters</p>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="p-4 space-y-4">
                                {paginatedData.map((item) => (
                                    <div key={item.id} className="bg-gray-50 rounded-lg p-4 space-y-3">
                                        <div className="space-y-2">
                                            <h3 className="text-sm font-medium text-white line-clamp-2">
                                                {item.title}
                                            </h3>
                                            <div className="flex items-center gap-2">
                                                <div
                                                    className={`w-2 h-2 rounded-full ${item.urgency_label === 'High'
                                                        ? 'bg-red-500'
                                                        : item.urgency_label === 'Low'
                                                            ? 'bg-green-500'
                                                            : 'bg-yellow-500'
                                                        }`}
                                                />
                                                <span className="text-xs text-muted">{item.urgency_label} Priority</span>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs text-muted">
                                            <div>
                                                <span className="font-medium">Domain:</span> {item.domain || 'N/A'}
                                            </div>
                                            <div>
                                                <span className="font-medium">Jurisdiction:</span> {item.jurisdiction}
                                            </div>
                                            <div>
                                                <span className="font-medium">Agency:</span> {item.agency}
                                            </div>
                                            <div>
                                                <span className="font-medium">Updated:</span>{' '}
                                                {new Date(item.updated_at).toLocaleDateString('en-GB', {
                                                    day: '2-digit',
                                                    month: '2-digit',
                                                    year: 'numeric',
                                                })}
                                            </div>
                                        </div>

                                        <Button
                                            leftImage={{
                                                src: "/images/scorecard/eye.svg",
                                                width: 16,
                                                height: 16
                                            }}
                                            onClick={() => router.push(`/dashboard/carddetailspanel?id=${item.regulation_id}`)}
                                            className="w-full bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 text-sm"
                                        >
                                            View Details
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Pagination Footer */}
                    {filteredData.length > 0 && (
                        <div className="flex flex-col sm:flex-row justify-between items-center gap-3 px-4 md:px-6 py-4 border-t border-gray-100 text-xs md:text-sm text-muted">
                            <div className="flex items-center gap-2">
                                <span>Show</span>
                                <select
                                    value={entriesPerPage}
                                    onChange={handleEntriesChange}
                                    className="border border-gray-300 rounded-md px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                                >
                                    <option value="10">10</option>
                                    <option value="12">12</option>
                                    <option value="20">20</option>
                                </select>
                                <span>entries</span>
                            </div>
                            <div>
                                Showing {(currentPage - 1) * entriesPerPage + 1} to{' '}
                                {Math.min(currentPage * entriesPerPage, filteredData.length)} of{' '}
                                {filteredData.length} entries
                            </div>
                        </div>
                    )}
                </div>
            )}
        </section>
    );
}