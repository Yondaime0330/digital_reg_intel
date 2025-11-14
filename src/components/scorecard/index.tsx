'use client';

import { useEffect, useMemo, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';

import { Input } from '../ui/input';
import Button from '../ui/Button';
import toast from 'react-hot-toast';

type CompliancePageProps = {
  username: string;
};

interface ReportItem {
  id: string;
  title: string;
  urgency_label: string;
  domain?: string; // Keep for backward compatibility
  keywords?: string | string[];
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

// Initial empty filter options, will be populated from API
const defaultFilterOptions: Record<string, string[] | 'date-range'> = {
  Urgency: [],
  Domain: [],
  Jurisdiction: [],
  Agency: [],
  Date: 'date-range',
};

// Mapping filter labels to actual data field names
const filterFieldMapping: Record<string, string> = {
  Urgency: 'urgency_label',
  Domain: 'keywords', // Changed to use keywords field
  Jurisdiction: 'jurisdiction',
  Agency: 'agency',
  Date: 'updated_at',
};

type SelectedFilters = {
  [key: string]: string[] | { from?: string; to?: string };
};

export default function Scorecard() {
  const [search, setSearch] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [reports, setReports] = useState<any[]>([]);
  const [username, setUsername] = useState('');
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'scorecard' | 'report'>('scorecard');
  const [reportData, setReportData] = useState<ReportItem[]>([]);
  const [selectedDocuments, setSelectedDocuments] = useState<any[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedFilters, setSelectedFilters] = useState<SelectedFilters>({});
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [isShowFilter, setFilterVisibility] = useState(false);
  const filterRef = useRef<HTMLDivElement>(null);
  const dropdownRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const [filterOptions, setFilterOptions] =
    useState<Record<string, string[] | 'date-range'>>(defaultFilterOptions);
  const [totalReportCount, setTotalReportCount] = useState(0);
  const [totalReportPages, setTotalReportPages] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Fetch user data and set username
  useEffect(() => {
    const fetchUser = async () => {
      const storedUser = localStorage.getItem('user');
      if (!storedUser) {
        console.error('No active session');
        router.replace('/auth/login');
        return;
      }

      const user = JSON.parse(storedUser);
      setUsername(user.username || '');

      // Fetch filter options for report tab
      if (user?.id) {
        try {
          const response = await fetch(`/api/user/selected-regulations/filters?userId=${user.id}`);
          if (response.ok) {
            const data = await response.json();
            const { counts, ...options } = data;
            // Merge with existing filter structure
            setFilterOptions({
              ...defaultFilterOptions,
              ...options,
              Date: 'date-range', // Keep date range as is
            });
          }
        } catch (error) {
          console.error('Failed to fetch filter options:', error);
        }
      }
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

  // Fetch report data function with server-side pagination
  const fetchReportData = async () => {
    setLoading(true);
    const storedUser = localStorage.getItem('user');
    if (!storedUser) {
      setLoading(false);
      return;
    }
    const user = JSON.parse(storedUser);
    if (!user?.id) {
      setLoading(false);
      return;
    }

    const token = localStorage.getItem('access_token');

    try {
      // Build URL with pagination and filters
      const params = new URLSearchParams();
      params.append('userId', user.id);
      params.append('page', currentPage.toString());
      params.append('limit', itemsPerPage.toString());

      // Add search parameter
      if (search) {
        params.append('search', search);
      }

      // Add filter params
      Object.entries(selectedFilters).forEach(([key, value]) => {
        if (key === 'Date' && !Array.isArray(value)) {
          // Skip date filters for now (handle separately if needed)
        } else if (key === 'Domain' && Array.isArray(value)) {
          value.forEach((v) => params.append('domain', v));
        } else if (key === 'Urgency' && Array.isArray(value)) {
          value.forEach((v) => params.append('urgency', v));
        } else if (key === 'Jurisdiction' && Array.isArray(value)) {
          value.forEach((v) => params.append('jurisdiction', v));
        } else if (key === 'Agency' && Array.isArray(value)) {
          value.forEach((v) => params.append('agency', v));
        }
      });

      // Default sort by date
      params.append('sortBy', 'date');

      // Fetch selected regulations with pagination from API
      const response = await fetch(`/api/user/selected-regulations?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const result = await response.json();
        // Handle paginated response
        if (result.data) {
          setReportData(result.data);
          setSelectedDocuments(result.data);
          setTotalReportCount(result.pagination.totalCount);
          setTotalReportPages(result.pagination.totalPages);
        } else {
          // Fallback for old API format
          setReportData(result);
          setSelectedDocuments(result);
          setTotalReportCount(result.length || 0);
          setTotalReportPages(Math.ceil((result.length || 0) / itemsPerPage));
        }
      } else {
        console.error('Failed to fetch selected regulations');
        setReportData([]);
        setSelectedDocuments([]);
        setTotalReportCount(0);
        setTotalReportPages(0);
      }
    } catch (error) {
      console.error('Error fetching selected regulations:', error);
      setReportData([]);
      setSelectedDocuments([]);
      setTotalReportCount(0);
      setTotalReportPages(0);
    }

    setLoading(false);
  };

  // Fetch data when activeTab changes
  useEffect(() => {
    if (activeTab === 'report') {
      fetchReportData();
    } else if (activeTab === 'scorecard') {
      const fetchReports = async () => {
        setLoading(true);
        const storedUser = localStorage.getItem('user');
        if (!storedUser) {
          setLoading(false);
          return;
        }

        const user = JSON.parse(storedUser);
        const token = localStorage.getItem('access_token');

        try {
          // Build URL with pagination and search parameters
          const params = new URLSearchParams();
          params.append('userId', user.id);
          params.append('page', currentPage.toString());
          params.append('limit', itemsPerPage.toString());

          if (searchQuery) {
            params.append('search', searchQuery);
          }

          // Use local API for fetching scorecards with pagination
          const response = await fetch(`/api/compliance-report?${params.toString()}`, {
            headers: { Authorization: `Bearer ${token}` },
          });

          if (response.ok) {
            const data = await response.json();
            // Handle paginated response
            if (data.data) {
              setReports(data.data);
              setTotalReportCount(data.pagination.totalCount);
              setTotalReportPages(data.pagination.totalPages);
            } else {
              // Fallback for old API format
              setReports(data.scorecards || []);
              setTotalReportCount(data.scorecards?.length || 0);
              setTotalReportPages(Math.ceil((data.scorecards?.length || 0) / itemsPerPage));
            }
          } else {
            console.error('Failed to fetch scorecards');
            setReports([]);
            setTotalReportCount(0);
            setTotalReportPages(0);
          }
        } catch (error) {
          console.error('Error fetching scorecards:', error);
          setReports([]);
          setTotalReportCount(0);
          setTotalReportPages(0);
        }
        setLoading(false);
      };

      fetchReports();
    }
  }, [activeTab, currentPage, itemsPerPage, selectedFilters, searchQuery]);

  // Helper function to normalize keywords
  const normalizeKeywords = (keywords: string[] | string | null | undefined): string[] => {
    if (Array.isArray(keywords)) {
      return keywords.map((k) => k.toLowerCase());
    } else if (typeof keywords === 'string') {
      return [keywords.toLowerCase()];
    }
    return [];
  };

  // Since filtering is now handled server-side for report data, we directly use reportData
  const filteredData = reportData;

  // Since pagination is now handled server-side for scorecard data, we directly use reports
  // No need for client-side filtering or pagination
  const paginatedReports = reports;

  // Since pagination is now handled server-side for report data, we directly use reportData
  // totalReportPages is now set from API response
  const paginatedData = reportData;

  // Reset current page when itemsPerPage, filters, or tab changes
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedFilters, activeTab]);

  // Handle dropdown change for entries per page
  const handleEntriesChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setCurrentPage(1);
    setItemsPerPage(Number(e.target.value));
  };

  // Pagination handlers
  const goToPage = (page: number) => {
    const maxPage = activeTab === 'scorecard' ? totalReportPages : totalReportPages;
    setCurrentPage(Math.max(1, Math.min(page, maxPage)));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleItemsPerPageChange = (value: number) => {
    setItemsPerPage(value);
    // currentPage reset is handled by useEffect
  };

  // Handle filter checkbox changes
  const handleCheckboxChange = (category: string, option: string) => {
    setSelectedFilters((prev) => {
      const existing = (prev[category] as string[]) || [];
      const isChecked = existing.includes(option);
      return {
        ...prev,
        [category]: isChecked ? existing.filter((item) => item !== option) : [...existing, option],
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

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (openDropdown) {
        const dropdownElement = dropdownRefs.current[openDropdown];
        if (dropdownElement && !dropdownElement.contains(event.target as Node)) {
          setOpenDropdown(null);
        }
      }
    };

    if (openDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [openDropdown]);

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

  // Handle share click
  const handleShareClick = async (id: string, companyName: string) => {
    try {
      // Generate shareable link
      const companySlug = companyName && companyName !== 'Company' 
        ? encodeURIComponent(companyName.toLowerCase().replace(/\s+/g, '-'))
        : 'company';
      const shareableLink = `${window.location.origin}/output/${companySlug}/${id}`;
      
      // Copy to clipboard
      await navigator.clipboard.writeText(shareableLink);
      toast.success(
        (t) => (
          <div className="flex flex-col gap-2">
            <div className="font-medium">Link copied to clipboard!</div>
            <div className="text-sm break-all bg-gray-100 p-2 rounded border border-gray-300 text-gray-700 font-mono">
              {shareableLink}
            </div>
          </div>
        ),
        {
          duration: 5000,
          position: 'top-right',
        }
      );
    } catch (error) {
      console.error('Failed to copy link:', error);
      toast.error('Failed to copy link. Please try again.', {
        duration: 3000,
        position: 'top-right',
      });
    }
  };

  // Check company profile and handle assessment navigation
  const handleRunAssessment = async () => {
    try {
      const storedUser = localStorage.getItem('user');
      if (!storedUser) {
        router.replace('/auth/login');
        return;
      }

      const user = JSON.parse(storedUser);
      const token = localStorage.getItem('access_token');

      // Fetch company profile
      const response = await fetch(`/api/company-profile?userId=${user.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const companyData = await response.json();
        const companyName = companyData.company_name;
        
        // Check if company name exists and is not empty
        if (!companyName || companyName.trim() === '' || companyName === 'Company') {
          // Show notification and redirect to company profile page
          toast.error('Please complete your company profile before running the assessment.', {
            duration: 4000,
            position: 'top-right',
          });
          router.push('/profile-settings?page=company');
          return;
        }
      } else {
        // If no company profile exists, show notification and redirect to company profile page
        toast.error('Please complete your company profile before running the assessment.', {
          duration: 4000,
          position: 'top-right',
        });
        router.push('/profile-settings?page=company');
        return;
      }

      // If company profile exists, proceed to assessment
      router.push('/scorecard/assessment');
    } catch (error) {
      console.error('Error checking company profile:', error);
      // On error, show notification and redirect to company profile page to be safe
      toast.error('Please complete your company profile before running the assessment.', {
        duration: 4000,
        position: 'top-right',
      });
      router.push('/profile-settings?page=company');
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <section className="w-full flex flex-col  px-6 md:px-8 lg:px-4 gap-[16px] max-w-[1080px] mx-auto  py-[70px] lg:py-[3%]">
      {/* Page Title */}
      <div className="flex flex-col gap-1 md:gap-2">
        <h1 className="leading-[0.95] tracking-[-0.02em] text-2xl sm:text-3xl md:text-4xl font-extrabold text-white">
          Compliance Readiness Scorecard
        </h1>
        <p className="text-sm md:text-base text-muted">
          Track the regulations you’re monitoring and generate compliance readiness scorecards to measure progress
        </p>
      </div>

      {/* Tab Navigation */}
      <div className="w-full flex flex-row justify-start items-center">
        <Button
          className={`px-4 py-[12px] rounded-[30px] cursor-pointer  gap-[5px] border-[1px] border-[#E3EAF0] font-normal transition-all  rounded-tr-[0px] rounded-br-[0px] hover:bg-white hover:text-black ${activeTab === 'scorecard' ? 'bg-secondary text-black' : 'bg-[#f3f7fb] text-[#8494A4]'
            }`}
          onClick={() => setActiveTab('scorecard')}
        >
          <Image src="/images/scorecard/search_book.svg" alt="Scorecards" width={16} height={16} />
          <span className="hidden sm:inline text-[14px]">My Scorecards</span>
          <span className="sm:hidden text-[14px]">Scorecards</span>
        </Button>
        <Button
          className={`px-4 py-[12px] rounded-[30px] cursor-pointer  gap-[5px] border-[1px] border-[#E3EAF0] font-normal transition-all rounded-tl-[0px] rounded-bl-[0px] hover:bg-white hover:text-black ${activeTab === 'report' ? 'bg-secondary text-black' : 'bg-[#f3f7fb] text-[#8494A4]'
            }`}
          onClick={() => setActiveTab('report')}
        >
          <Image src="/images/scorecard/book.svg" alt="Reports" width={16} height={16} />
          <span className="hidden sm:inline text-[14px]">Tracked Regulations</span>
          <span className="sm:hidden text-[14px] ">Regulations</span>
        </Button>
      </div>

      {/* Scorecard Tab Content */}
      {activeTab === 'scorecard' && (
        <div className="bg-secondary rounded-xl border border-gray-200 overflow-hidden">
          {/* Header with Search and Action Button */}
          <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 p-4 md:p-6 border-b border-gray-100">
            <div className="flex-1 max-w-md flex gap-2">
              <Input
                placeholder="Search scorecards..."
                className="w-full text-[14px] pl-10 py-3"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    setSearchQuery(search); // Set the search query to trigger API call
                    setCurrentPage(1); // Reset to first page when searching
                  }
                }}
                leftElement={
                  <Image src="/images/scorecard/search.svg" alt="Search" width={16} height={16} />
                }
              />
              <Button
                onClick={() => {
                  setSearchQuery(search);
                  setCurrentPage(1);
                }}
                className="px-4 py-3 bg-blue-600 hover:bg-blue-700 text-[#FFFFFF] text-[14px] rounded-md"
              >
                Search
              </Button>
              {searchQuery && (
                <Button
                  onClick={() => {
                    setSearch('');
                    setSearchQuery('');
                    setCurrentPage(1);
                  }}
                  className="px-4 py-3 bg-gray-500 hover:bg-gray-600 text-[#FFFFFF] text-[14px] rounded-md"
                >
                  Clear
                </Button>
              )}
            </div>
            <button
              onClick={handleRunAssessment}
              className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-[#FFFFFF] font-medium px-4 py-2.5 rounded-[30px] transition-colors duration-200 whitespace-nowrap text-[13px] py-3"
            >
              <Image src="/images/play.svg" alt="Run assessment" width={16} height={16} />
              Run Readiness Scorecard
            </button>
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200 bg-secondary">
                <tr>
                  <th className="px-4 py-3 text-left text-[14px] font-medium text-white uppercase tracking-wider">
                    SL.No
                  </th>
                  <th className="px-4 py-3 text-left text-[14px] font-medium text-white uppercase tracking-wider">
                    Name
                  </th>
                  <th className="px-4 py-3 text-left text-[14px] font-medium text-white uppercase tracking-wider">
                    Risk Level
                  </th>
                  <th className="px-4 py-3 text-left text-[14px] font-medium text-white uppercase tracking-wider">
                    Date & Time
                  </th>
                  <th className="px-4 py-3 text-left text-[14px]  font-medium text-white uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-12 text-center">
                      <div className="flex flex-col items-center gap-3">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                        <p className="text-[14px] text-muted">Loading scorecards...</p>
                      </div>
                    </td>
                  </tr>
                ) : paginatedReports.length > 0 ? (
                  paginatedReports.map((item, index) => (
                    <tr key={item.id} className="transition-colors duration-150">
                      <td className="px-4 py-4 text-[16px] text-white">
                        {(currentPage - 1) * itemsPerPage + index + 1}
                      </td>
                      <td className="px-4 py-4 text-[16px] text-white font-medium">
                        {item.company_name == 'Company' ? '-' : item.company_name}
                      </td>
                      <td className="px-4 py-4 text-[16px]">
                        <span
                          className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-[16px] font-medium ${item.risk_level === 'Low'
                            ? 'bg-green-100 text-green-800'
                            : item.risk_level === 'Medium'
                              ? 'bg-yellow-100 text-yellow-800'
                              : item.risk_level === 'High'
                                ? 'bg-red-100 text-red-800'
                                : 'bg-gray-100 text-gray-800'
                            }`}
                        >
                          <div
                            className={`w-2 h-2 rounded-full ${item.risk_level === 'Low'
                              ? 'bg-green-500'
                              : item.risk_level === 'Medium'
                                ? 'bg-yellow-500'
                                : item.risk_level === 'High'
                                  ? 'bg-red-500'
                                  : 'bg-gray-500'
                              }`}
                          />
                          {item.risk_level} Risk
                        </span>
                      </td>
                      <td className="px-4 py-4 text-[16px] text-white">
                        {item.timestamp ? formatDate(item.timestamp) : 'N/A'}
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex gap-2">
                          <Button
                            leftImage={{
                              src: '/images/scorecard/eye.svg',
                              width: 16,
                              height: 16,
                            }}
                            onClick={() => handleViewClick(item.id)}
                            className="bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 text-[14px] px-3 py-3"
                          >
                            View
                          </Button>
                          <Button
                            leftImage={{
                              src: '/images/img_icon_outline_user_group.svg',
                              width: 16,
                              height: 16,
                            }}
                            onClick={() => handleShareClick(item.id, item.company_name)}
                            className="bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 text-[14px] px-3 py-3"
                          >
                            Share
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="px-4 py-12 text-center text-gray-500">
                      <div className="flex flex-col items-center gap-2">
                        <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                          <Image
                            src="/images/scorecard/search_book.svg"
                            alt="No data"
                            width={24}
                            height={24}
                          />
                        </div>
                        <p className="text-sm font-medium">No scorecards found</p>
                        <p className="text-xs text-gray-400">
                          Start by running your first assessment
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="md:hidden">
            {loading ? (
              <div className="p-8 text-center">
                <div className="flex flex-col items-center gap-3">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  <p className="text-[14px] text-muted">Loading scorecards...</p>
                </div>
              </div>
            ) : paginatedReports.length > 0 ? (
              <div className="p-4 space-y-4">
                {paginatedReports.map((item, index) => (
                  <div key={item.id} className="bg-gray-50 rounded-lg p-4 space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-[16px] font-medium text-white">{item.company_name}</p>
                        <p className="text-[14px] text-gray-500">
                          #{(currentPage - 1) * itemsPerPage + index + 1}
                        </p>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-[14px] font-medium ${item.risk_level === 'Low'
                          ? 'bg-green-100 text-green-800'
                          : item.risk_level === 'Medium'
                            ? 'bg-yellow-100 text-yellow-800'
                            : item.risk_level === 'High'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}
                      >
                        <div
                          className={`w-1.5 h-1.5 rounded-full ${item.risk_level === 'Low'
                            ? 'bg-green-500'
                            : item.risk_level === 'Medium'
                              ? 'bg-yellow-500'
                              : item.risk_level === 'High'
                                ? 'bg-red-500'
                                : 'bg-gray-500'
                            }`}
                        />
                        {item.risk_level} Risk
                      </span>
                    </div>
                    <div className="text-[13px] text-muted">
                      {item.timestamp ? formatDate(item.timestamp) : 'N/A'}
                    </div>
                    <div className="flex gap-2">
                      <Button
                        leftImage={{
                          src: '/images/scorecard/eye.svg',
                          width: 16,
                          height: 16,
                        }}
                        onClick={() => handleViewClick(item.id)}
                        className="flex-1 bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 py-3 text-[14px]"
                      >
                        View
                      </Button>
                      <Button
                        leftImage={{
                          src: '/images/img_icon_outline_user_group.svg',
                          width: 16,
                          height: 16,
                        }}
                        onClick={() => handleShareClick(item.id, item.company_name)}
                        className="flex-1 bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 py-3 text-[14px]"
                      >
                        Share
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center">
                <div className="flex flex-col items-center gap-3">
                  <div className="w-16 h-16 bg-gray-100 rounded-xl flex items-center justify-center">
                    <Image
                      src="/images/scorecard/search_book.svg"
                      alt="No data"
                      width={32}
                      height={32}
                    />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">No scorecards found</p>
                    <p className="text-xs text-gray-500 mt-1">
                      Start by running your first assessment
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Pagination Footer */}
          {reports.length > 0 && (
            <div className="flex flex-col sm:flex-row justify-between items-center gap-3 px-4 md:px-6 py-4 border-t border-gray-100 text-xs md:text-sm text-muted">
              <div className="flex items-center gap-2 text-[14px]">
                <span>Show</span>
                <select
                  value={itemsPerPage}
                  onChange={handleEntriesChange}
                  className="border border-gray-300 rounded-md px-2 py-1 text-[14px] focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="10">10</option>
                  <option value="25">25</option>
                  <option value="50">50</option>
                  <option value="100">100</option>
                </select>
                <span>entries</span>
                of{' '}
                {totalReportCount} entries
              </div>
              {totalReportPages > 1 && (
                <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-4">
                  <div className="flex items-center gap-2">
                    <Button
                      onClick={() => goToPage(1)}
                      disabled={currentPage === 1}
                      className={`px-3 py-1 text-[12px] ${currentPage === 1
                        ? 'bg-gray-300 cursor-not-allowed text-gray-500'
                        : 'bg-white text-black hover:bg-gray-100'
                        }`}
                    >
                      First
                    </Button>
                    <Button
                      onClick={() => goToPage(currentPage - 1)}
                      disabled={currentPage === 1}
                      className={`px-3 py-1 text-[12px] ${currentPage === 1
                        ? 'bg-gray-300 cursor-not-allowed text-gray-500'
                        : 'bg-white text-black hover:bg-gray-100'
                        }`}
                    >
                      Previous
                    </Button>

                    {/* Page Numbers */}
                    <div className="flex items-center gap-1">
                      {(() => {
                        const pages = [];
                        const maxVisiblePages = 5;
                        let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
                        let endPage = Math.min(totalReportPages, startPage + maxVisiblePages - 1);

                        if (endPage - startPage < maxVisiblePages - 1) {
                          startPage = Math.max(1, endPage - maxVisiblePages + 1);
                        }

                        for (let i = startPage; i <= endPage; i++) {
                          pages.push(
                            <button
                              key={i}
                              onClick={() => goToPage(i)}
                              className={`px-3 py-1 rounded text-[12px] ${currentPage === i
                                ? 'bg-[#2A5BD7] text-[#FFFFFF]'
                                : 'bg-white text-black hover:bg-gray-100'
                                }`}
                            >
                              {i}
                            </button>
                          );
                        }
                        return pages;
                      })()}
                    </div>

                    <Button
                      onClick={() => goToPage(currentPage + 1)}
                      disabled={currentPage === totalReportPages}
                      className={`px-3 py-1 text-[12px] ${currentPage === totalReportPages
                        ? 'bg-gray-300 cursor-not-allowed text-gray-500'
                        : 'bg-white text-black hover:bg-gray-100'
                        }`}
                    >
                      Next
                    </Button>
                    <Button
                      onClick={() => goToPage(totalReportPages)}
                      disabled={currentPage === totalReportPages}
                      className={`px-3 py-1 text-[12px] ${currentPage === totalReportPages
                        ? 'bg-gray-300 cursor-not-allowed text-gray-500'
                        : 'bg-white text-black hover:bg-gray-100'
                        }`}
                    >
                      Last
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )
      }

      {/* Report Tab Content - keeping existing code unchanged */}
      {
        activeTab === 'report' && (
          <>
            <div className="bg-secondary rounded-xl border border-gray-200 overflow-hidden">
              {/* Header with Search and Filter */}
              <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 p-4 md:p-6 border-b border-gray-100">
                <div className="flex-1 max-w-md flex gap-2">
                  <Input
                    placeholder="Search reports..."
                    className="w-full text-[16px] pl-10"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        setSearchQuery(search);
                        setCurrentPage(1);
                      }
                    }}
                    leftElement={
                      <Image src="/images/scorecard/search.svg" alt="Search" width={16} height={16} />
                    }
                  />
                  <Button
                    onClick={() => {
                      setSearchQuery(search);
                      setCurrentPage(1);
                    }}
                    className="px-4 py-3 bg-blue-600 hover:bg-blue-700 text-[#FFFFFF] text-[14px] rounded-md"
                  >
                    Search
                  </Button>
                  {searchQuery && (
                    <Button
                      onClick={() => {
                        setSearch('');
                        setSearchQuery('');
                        setCurrentPage(1);
                      }}
                      className="px-4 py-3 bg-gray-500 hover:bg-gray-600 text-[#FFFFFF] text-[14px] rounded-md"
                    >
                      Clear
                    </Button>
                  )}
                </div>
                <Button
                  leftImage={{
                    src: '/images/scorecard/search.svg',
                    width: 16,
                    height: 16,
                  }}
                  className="bg-white border border-blue-500 text-blue-600 hover:bg-blue-50 text-[14px]"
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
                      <div 
                        key={label} 
                        className="relative"
                        ref={(el) => {
                          dropdownRefs.current[label] = el;
                        }}
                      >
                        <label className="block text-[14px] font-medium text-gray-700 mb-2">
                          {label}
                        </label>
                        <div
                          className="relative w-full bg-secondary border border-gray-300 rounded-md px-3 py-2 cursor-pointer hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          onClick={(e) => toggleDropdown(label, e)}
                        >
                          <span className="block text-[15px] text-white truncate">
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
                                    <label className="block text-[14px] font-medium text-gray-700 mb-1">
                                      From:
                                    </label>
                                    <input
                                      type="date"
                                      value={
                                        !Array.isArray(selectedFilters[label])
                                          ? selectedFilters[label]?.from || ''
                                          : ''
                                      }
                                      onChange={(e) =>
                                        handleDateChange(label, 'from', e.target.value)
                                      }
                                      className="w-full border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                      onClick={(e) => e.stopPropagation()}
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-[14px] font-medium text-gray-700 mb-1">
                                      To:
                                    </label>
                                    <input
                                      type="date"
                                      value={
                                        !Array.isArray(selectedFilters[label])
                                          ? selectedFilters[label]?.to || ''
                                          : ''
                                      }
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
                                      checked={
                                        Array.isArray(selectedFilters[label]) &&
                                        selectedFilters[label].includes(option)
                                      }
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
                      <th className="px-4 py-3 text-left text-[15px] font-medium uppercase tracking-wider">
                        Name
                      </th>
                      <th className="px-4 py-3 text-left text-[15px] font-medium uppercase tracking-wider">
                        Domain
                      </th>
                      <th className="px-4 py-3 text-left text-[15px] font-medium uppercase tracking-wider">
                        Jurisdiction
                      </th>
                      <th className="px-4 py-3 text-left text-[15px] font-medium uppercase tracking-wider">
                        Agency
                      </th>
                      <th className="px-4 py-3 text-left text-[15px] font-medium uppercase tracking-wider">
                        Date
                      </th>
                      <th className="px-4 py-3 text-left text-[15px] font-medium uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {loading ? (
                      <tr>
                        <td colSpan={7} className="px-4 py-12 text-center">
                          <div className="flex flex-col items-center gap-3">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                            <p className="text-[14px] text-muted">Loading reports...</p>
                          </div>
                        </td>
                      </tr>
                    ) : reportData.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="px-4 py-12 text-center text-gray-500">
                          <div className="flex flex-col items-center gap-2">
                            <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                              <Image
                                src="/images/scorecard/book.svg"
                                alt="No data"
                                width={24}
                                height={24}
                              />
                            </div>
                            <p className="text-[16px] font-medium">No reports found</p>
                            <p className="text-[16px] text-gray-400">
                              Reports will appear here when available
                            </p>
                          </div>
                        </td>
                      </tr>
                    ) : totalReportCount === 0 || reportData.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="px-4 py-12 text-center text-gray-500">
                          <div className="flex flex-col items-center gap-2">
                            <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                              <Image
                                src="/images/scorecard/search.svg"
                                alt="No results"
                                width={24}
                                height={24}
                              />
                            </div>
                            <p className="text-[16px] font-medium">No matching reports</p>
                            <p className="text-[16px] text-gray-400">
                              Try adjusting your search or filters
                            </p>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      paginatedData.map((item) => (
                        <tr key={item.id} className="transition-colors duration-150">
                          <td className="px-4 py-4 text-[16px] text-white font-medium max-w-xs">
                            <div className="truncate" title={item.title}>
                              {item.title.length > 50
                                ? `${item.title.substring(0, 50)}...`
                                : item.title}
                            </div>
                            <div className="flex items-center gap-2">
                              <div
                                className={`w-2 h-2 rounded-full ${item.urgency_label.toLowerCase()?.includes('high')
                                  ? 'bg-red-500'
                                  : item.urgency_label.toLowerCase()?.includes('low')
                                    ? 'bg-green-500'
                                    : 'bg-yellow-500'
                                  }`}
                              />
                              <span className="text-[16px] text-white">({item.urgency_label} Priority)</span>
                            </div>
                          </td>
                          <td className="px-4 py-4 text-[16px] text-white">
                            {Array.isArray(item.keywords) ? (
                              <div className="flex flex-wrap gap-1">
                                {item.keywords.slice(0, 2).map((keyword, idx) => (
                                  <span
                                    key={idx}
                                    className="px-2 py-0.5 text-[16px] rounded-full bg-[#28C76F1A] text-[#28C76F]"
                                  >
                                    {keyword}
                                  </span>
                                ))}
                                {item.keywords.length > 2 && (
                                  <span className="text-[16px] text-gray-400">
                                    +{item.keywords.length - 2}
                                  </span>
                                )}
                              </div>
                            ) : (
                              <span className="px-2 py-0.5 text-[16px] rounded-full bg-[#28C76F1A] text-[#28C76F]">
                                {item.keywords || item.domain || 'N/A'}
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-4 text-[16px] text-white">{item.jurisdiction}</td>
                          <td className="px-4 py-4 text-[16px] text-white">{item.agency}</td>
                          <td className="px-4 py-4 text-[16px] text-white">
                            {new Date(item.updated_at).toLocaleDateString('en-GB', {
                              day: '2-digit',
                              month: '2-digit',
                              year: 'numeric',
                            })}
                          </td>
                          <td className="px-4 py-4">
                            <Button
                              leftImage={{
                                src: '/images/scorecard/eye.svg',
                                width: 16,
                                height: 16,
                              }}
                              onClick={() => {
                                if (item.regulation_id) {
                                  router.push(`/regmonitor/details?id=${item.regulation_id}`);
                                } else {
                                  console.error('No regulation_id found for item:', item);
                                }
                              }}
                              className="bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 text-[16px] px-3 py-3"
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
                {loading ? (
                  <div className="p-8 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                      <p className="text-[14px] text-muted">Loading reports...</p>
                    </div>
                  </div>
                ) : reportData.length === 0 ? (
                  <div className="p-8 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-16 h-16 bg-gray-100 rounded-xl flex items-center justify-center">
                        <Image
                          src="/images/scorecard/book.svg"
                          alt="No data"
                          width={32}
                          height={32}
                        />
                      </div>
                      <div>
                        <p className="text-[16px] font-medium text-white">No reports found</p>
                        <p className="text-[16px] text-gray-500 mt-1">
                          Reports will appear here when available
                        </p>
                      </div>
                    </div>
                  </div>
                ) : totalReportCount === 0 || reportData.length === 0 ? (
                  <div className="p-8 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-16 h-16 bg-gray-100 rounded-xl flex items-center justify-center">
                        <Image
                          src="/images/scorecard/search.svg"
                          alt="No results"
                          width={32}
                          height={32}
                        />
                      </div>
                      <div>
                        <p className="text-[16px] font-medium text-white">No matching reports</p>
                        <p className="text-[16px] text-gray-500 mt-1">
                          Try adjusting your search or filters
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 space-y-4">
                    {paginatedData.map((item) => (
                      <div key={item.id} className="bg-gray-50 rounded-lg p-4 space-y-3">
                        <div className="space-y-2">
                          <h3 className="text-[16px] font-medium text-white line-clamp-2">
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
                            <span className="text-[16px] text-muted">{item.urgency_label} Priority</span>
                          </div>
                        </div>

                        <div className="flex flex-col gap-x-4 gap-y-2 text-[16px] text-muted">
                          <div>
                            <span className="font-medium">Domain:</span>{' '}
                            {Array.isArray(item.keywords) ? (
                              <span className="inline-flex gap-1">
                                {item.keywords.slice(0, 2).map((keyword, idx) => (
                                  <span
                                    key={idx}
                                    className="px-2 py-0.5 text-[16px] rounded-full bg-[#28C76F1A] text-[#28C76F]"
                                  >
                                    {keyword}
                                  </span>
                                ))}
                                {item.keywords.length > 2 && (
                                  <span className="text-[16px] text-gray-400">
                                    +{item.keywords.length - 2}
                                  </span>
                                )}
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 text-[16px] rounded-full bg-[#28C76F1A] text-[#28C76F]">
                                {item.keywords || item.domain || 'N/A'}
                              </span>
                            )}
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
                            src: '/images/scorecard/eye.svg',
                            width: 16,
                            height: 16,
                          }}
                          onClick={() => {
                            if (item.regulation_id) {
                              router.push(`/regmonitor/details?id=${item.regulation_id}`);
                            } else {
                              console.error('No regulation_id found for item:', item);
                            }
                          }}
                          className="w-full bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 text-[16px]"
                        >
                          View Details
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Pagination Footer */}
              {totalReportCount > 0 && (
                <div className="flex flex-col sm:flex-row justify-between items-center gap-3 px-4 md:px-6 py-4 border-t border-gray-100 text-[16px] text-muted">
                  <div className="flex items-center gap-2">
                    <span>Show</span>
                    <select
                      value={itemsPerPage}
                      onChange={handleEntriesChange}
                      className="border border-gray-300 rounded-md px-2 py-1 text-[14px] focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="10">10</option>
                      <option value="25">25</option>
                      <option value="50">50</option>
                      <option value="100">100</option>
                    </select>
                    <span>entries</span>of {totalReportCount}{' '}
                    entries
                  </div>
                  {totalReportPages > 1 && (
                    <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-4 border-t border-[#D4D4D466]">
                      <div className="flex items-center gap-2">
                        <Button
                          onClick={() => goToPage(1)}
                          disabled={currentPage === 1}
                          className={`px-3 py-1 text-[12px] ${currentPage === 1
                            ? 'bg-gray-300 cursor-not-allowed text-gray-500'
                            : 'bg-white text-black hover:bg-gray-100'
                            }`}
                        >
                          First
                        </Button>
                        <Button
                          onClick={() => goToPage(currentPage - 1)}
                          disabled={currentPage === 1}
                          className={`px-3 py-1 text-[12px] ${currentPage === 1
                            ? 'bg-gray-300 cursor-not-allowed text-gray-500'
                            : 'bg-white text-black hover:bg-gray-100'
                            }`}
                        >
                          Previous
                        </Button>

                        {/* Page Numbers */}
                        <div className="flex items-center gap-1">
                          {(() => {
                            const pages = [];
                            const maxVisiblePages = 5;
                            let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
                            let endPage = Math.min(totalReportPages, startPage + maxVisiblePages - 1);

                            if (endPage - startPage < maxVisiblePages - 1) {
                              startPage = Math.max(1, endPage - maxVisiblePages + 1);
                            }

                            for (let i = startPage; i <= endPage; i++) {
                              pages.push(
                                <button
                                  key={i}
                                  onClick={() => goToPage(i)}
                                  className={`px-3 py-1 rounded text-[12px] ${currentPage === i
                                    ? 'bg-[#2A5BD7] text-[#FFFFFF]'
                                    : 'bg-white text-black hover:bg-gray-100'
                                    }`}
                                >
                                  {i}
                                </button>
                              );
                            }
                            return pages;
                          })()}
                        </div>

                        <Button
                          onClick={() => goToPage(currentPage + 1)}
                          disabled={currentPage === totalReportPages}
                          className={`px-3 py-1 text-[12px] ${currentPage === totalReportPages
                            ? 'bg-gray-300 cursor-not-allowed text-gray-500'
                            : 'bg-white text-black hover:bg-gray-100'
                            }`}
                        >
                          Next
                        </Button>
                        <Button
                          onClick={() => goToPage(totalReportPages)}
                          disabled={currentPage === totalReportPages}
                          className={`px-3 py-1 text-[12px] ${currentPage === totalReportPages
                            ? 'bg-gray-300 cursor-not-allowed text-gray-500'
                            : 'bg-white text-black hover:bg-gray-100'
                            }`}
                        >
                          Last
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </>
        )
      }
    </section >
  );
}
