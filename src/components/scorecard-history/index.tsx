'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Input } from '../ui/input';
import Button from '../ui/Button';
import toast from 'react-hot-toast';

interface ScorecardItem {
  id: string;
  company_name: string;
  risk_level: string;
  compliance_score: number;
  urgency_level: string;
  score_meaning: string;
  timestamp: string;
  user_type: 'registered' | 'unregistered';
  user_info: {
    id?: string;
    username?: string;
    email: string;
  } | null;
}

export default function ScorecardHistory() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [scorecards, setScorecards] = useState<ScorecardItem[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [search, setSearch] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [userTypeFilter, setUserTypeFilter] = useState<'all' | 'registered' | 'unregistered'>('all');

  // Fetch scorecard history
  const fetchScorecardHistory = async () => {
    setLoading(true);
    const token = localStorage.getItem('access_token');

    try {
      const params = new URLSearchParams();
      params.append('page', currentPage.toString());
      params.append('limit', itemsPerPage.toString());

      if (searchQuery) {
        params.append('search', searchQuery);
      }

      if (userTypeFilter !== 'all') {
        params.append('userType', userTypeFilter);
      }

      const response = await fetch(`/api/admin/scorecard-history?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const result = await response.json();
        if (result.data) {
          setScorecards(result.data);
          setTotalCount(result.pagination.totalCount);
          setTotalPages(result.pagination.totalPages);
        }
      } else {
        const errorData = await response.json();
        toast.error(errorData.error || 'Failed to fetch scorecard history');
        setScorecards([]);
        setTotalCount(0);
        setTotalPages(0);
      }
    } catch (error) {
      console.error('Error fetching scorecard history:', error);
      toast.error('An error occurred while fetching scorecard history');
      setScorecards([]);
      setTotalCount(0);
      setTotalPages(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchScorecardHistory();
  }, [currentPage, itemsPerPage, searchQuery, userTypeFilter]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, userTypeFilter]);

  // Handle entries per page change
  const handleEntriesChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setCurrentPage(1);
    setItemsPerPage(Number(e.target.value));
  };

  // Pagination handlers
  const goToPage = (page: number) => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)));
    window.scrollTo({ top: 0, behavior: 'smooth' });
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

  // Handle view click
  const handleViewClick = (id: string) => {
    router.push(`/scorecard/details?id=${id}&from=scorecard-history`);
  };

  // Get risk level color
  const getRiskLevelColor = (level: string) => {
    switch (level?.toLowerCase()) {
      case 'low':
        return 'bg-green-100 text-green-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'high':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <section className="w-full flex flex-col px-6 md:px-8 lg:px-4 gap-[16px] max-w-[1080px] mx-auto py-[70px] lg:py-[3%]">
      {/* Page Title */}
      <div className="flex flex-col gap-1 md:gap-2">
        <h1 className="leading-[0.95] tracking-[-0.02em] text-2xl sm:text-3xl md:text-4xl font-extrabold text-white">
          Scorecard History
        </h1>
        <p className="text-sm md:text-base text-muted">
          View all scorecards created by registered and unregistered users
        </p>
      </div>

      {/* Filters and Search */}
      <div className="bg-secondary rounded-xl border border-gray-200 overflow-hidden">
        <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 p-4 md:p-6 border-b border-gray-100">
          <div className="flex-1 max-w-md flex gap-2">
            <Input
              placeholder="Search"
              className="w-full text-[14px] pl-10 py-3"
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
          <div className="flex gap-2">
            <select
              value={userTypeFilter}
              onChange={(e) => setUserTypeFilter(e.target.value as 'all' | 'registered' | 'unregistered')}
              className="border border-gray-300 rounded-md px-3 py-2 text-[14px] bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Users</option>
              <option value="registered">Registered Users</option>
              <option value="unregistered">Unregistered Users</option>
            </select>
          </div>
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
                  Company Name
                </th>
                <th className="px-4 py-3 text-left text-[14px] font-medium text-white uppercase tracking-wider">
                  User
                </th>
                <th className="px-4 py-3 text-left text-[14px] font-medium text-white uppercase tracking-wider">
                  Risk Level
                </th>
                <th className="px-4 py-3 text-left text-[14px] font-medium text-white uppercase tracking-wider">
                  Score
                </th>
                <th className="px-4 py-3 text-left text-[14px] font-medium text-white uppercase tracking-wider">
                  Date & Time
                </th>
                <th className="px-4 py-3 text-left text-[14px] font-medium text-white uppercase tracking-wider">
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
                      <p className="text-[14px] text-muted">Loading scorecard history...</p>
                    </div>
                  </td>
                </tr>
              ) : scorecards.length > 0 ? (
                scorecards.map((item, index) => (
                  <tr key={item.id} className="transition-colors duration-150">
                    <td className="px-4 py-4 text-[16px] text-white">
                      {(currentPage - 1) * itemsPerPage + index + 1}
                    </td>
                    <td className="px-4 py-4 text-[16px] text-white font-medium">
                      {item.company_name === 'Company' ? '-' : item.company_name}
                    </td>
                    <td className="px-4 py-4 text-[16px] text-white">
                      {item.user_type === 'registered' ? (
                        <div className="flex flex-col">
                          <span className="text-gray-400 text-white text-[16px]">{item.company_name === 'Company' ? '-' : item.company_name}</span>
                          <span className="font-medium">{item.user_info?.username || 'N/A'}</span>
                        </div>
                      ) : (
                        <div className="flex flex-col">
                          <span className="text-gray-400 text-white text-[16px]">{item.company_name === 'Company' ? '-' : item.company_name}</span>
                          <span className="text-sm text-gray-400 italic">Unregistered</span>
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-4 text-[16px]">
                      <span
                        className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-[16px] font-medium ${getRiskLevelColor(
                          item.risk_level
                        )}`}
                      >
                        <div
                          className={`w-2 h-2 rounded-full ${
                            item.risk_level === 'Low'
                              ? 'bg-green-500'
                              : item.risk_level === 'Medium'
                              ? 'bg-yellow-500'
                              : item.risk_level === 'High'
                              ? 'bg-red-500'
                              : 'bg-gray-500'
                          }`}
                        />
                        {item.risk_level}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-[16px] text-white">
                      {item.compliance_score}/10
                    </td>
                    <td className="px-4 py-4 text-[16px] text-white">
                      {item.timestamp ? formatDate(item.timestamp) : 'N/A'}
                    </td>
                    <td className="px-4 py-4">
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
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-gray-500">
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
                        {searchQuery || userTypeFilter !== 'all'
                          ? 'Try adjusting your search or filters'
                          : 'No scorecards have been created yet'}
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
                <p className="text-[14px] text-muted">Loading scorecard history...</p>
              </div>
            </div>
          ) : scorecards.length > 0 ? (
            <div className="p-4 space-y-4">
              {scorecards.map((item, index) => (
                <div key={item.id} className="bg-gray-50 rounded-lg p-4 space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-[16px] font-medium text-white">{item.company_name}</p>
                      <p className="text-[14px] text-gray-500">
                        #{(currentPage - 1) * itemsPerPage + index + 1}
                      </p>
                      <div className="mt-2">
                        {item.user_type === 'registered' ? (
                          <div>
                            <p className="text-[14px] text-white font-medium">
                              {item.user_info?.username || 'N/A'}
                            </p>
                            <p className="text-[12px] text-gray-400">{item.company_name === 'Company' ? '-' : item.company_name}</p>
                          </div>
                        ) : (
                          <div>
                            <p className="text-[12px] text-gray-400 italic">Unregistered</p>
                            <p className="text-[12px] text-gray-400">{item.company_name === 'Company' ? '-' : item.company_name}</p>
                          </div>
                        )}
                      </div>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-[14px] font-medium ${getRiskLevelColor(
                        item.risk_level
                      )}`}
                    >
                      <div
                        className={`w-1.5 h-1.5 rounded-full ${
                          item.risk_level === 'Low'
                            ? 'bg-green-500'
                            : item.risk_level === 'Medium'
                            ? 'bg-yellow-500'
                            : item.risk_level === 'High'
                            ? 'bg-red-500'
                            : 'bg-gray-500'
                        }`}
                      />
                      {item.risk_level}
                    </span>
                  </div>
                  <div className="text-[13px] text-muted">
                    <p>Score: {item.compliance_score}/10</p>
                    <p>{item.timestamp ? formatDate(item.timestamp) : 'N/A'}</p>
                  </div>
                  <Button
                    leftImage={{
                      src: '/images/scorecard/eye.svg',
                      width: 16,
                      height: 16,
                    }}
                    onClick={() => handleViewClick(item.id)}
                    className="w-full bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 py-3 text-[14px]"
                  >
                    View
                  </Button>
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
                    {searchQuery || userTypeFilter !== 'all'
                      ? 'Try adjusting your search or filters'
                      : 'No scorecards have been created yet'}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Pagination Footer */}
        {scorecards.length > 0 && (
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
              of {totalCount} entries
            </div>
            {totalPages > 1 && (
              <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-4">
                <div className="flex items-center gap-2">
                  <Button
                    onClick={() => goToPage(1)}
                    disabled={currentPage === 1}
                    className={`px-3 py-1 text-[12px] ${
                      currentPage === 1
                        ? 'bg-gray-300 cursor-not-allowed text-gray-500'
                        : 'bg-white text-black hover:bg-gray-100'
                    }`}
                  >
                    First
                  </Button>
                  <Button
                    onClick={() => goToPage(currentPage - 1)}
                    disabled={currentPage === 1}
                    className={`px-3 py-1 text-[12px] ${
                      currentPage === 1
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
                      let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

                      if (endPage - startPage < maxVisiblePages - 1) {
                        startPage = Math.max(1, endPage - maxVisiblePages + 1);
                      }

                      for (let i = startPage; i <= endPage; i++) {
                        pages.push(
                          <button
                            key={i}
                            onClick={() => goToPage(i)}
                            className={`px-3 py-1 rounded text-[12px] ${
                              currentPage === i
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
                    disabled={currentPage === totalPages}
                    className={`px-3 py-1 text-[12px] ${
                      currentPage === totalPages
                        ? 'bg-gray-300 cursor-not-allowed text-gray-500'
                        : 'bg-white text-black hover:bg-gray-100'
                    }`}
                  >
                    Next
                  </Button>
                  <Button
                    onClick={() => goToPage(totalPages)}
                    disabled={currentPage === totalPages}
                    className={`px-3 py-1 text-[12px] ${
                      currentPage === totalPages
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
    </section>
  );
}

