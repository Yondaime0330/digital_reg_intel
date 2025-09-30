'use client';

import { useState, useMemo, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';

import Image from 'next/image';
import Button from '../ui/Button';
import Loader from '../ui/Loader';

// Define types for the data items
interface RegulationItem {
  id: string;
  title: string;
  summary: string | null;
  urgency_label: 'High' | 'Medium' | 'Low';
  jurisdiction: string;
  jurisdictionFlag?: string; // New field for flag emoji
  agency: string; // Keep for backward compatibility
  agencies?: string[]; // New field for multiple agencies
  tags: string | string[] | null | undefined;
  why_this_matters: string | null;
  updated_at: string;
  read?: boolean;
  urgency_score: number;
  matter?: string;
  source?: string;
  keywords?: string | string[];
}

const filterOptions: Record<string, string[]> = {
  Domain: [
    'crypto currency',
    'risk classification',
    'ai system',
    'artificial intelligence',
    'cryptocurrency',
    'digital asset',
    'token',
    'amm',
    'crypto',
    'crypto exchange',
    'dao',
    'decentralized finance',
    'defi',
    'dex',
    'liquidity pool',
    'non-custodial',
    'qualified custodian',
    'stablecoin',
    'staking',
    'wallet',
    'yield farming',
  ],
  Jurisdiction: ['US 🇺🇸', 'EU 🇪🇺', 'Others'],
  Agency: [
    'Centers for Medicare&Medicaid Services',
    'Department of Health and Human Services',
    'European Commission',
    'Internal Revenue Service',
    'Federal Reserve System',
    'omptroller of the Currency',
    'SEC',
    'EUR-lux',
    'CFTC',
    'Others',
  ],
  'Sort by Desc': ['Urgency', 'Date'],
  Urgency: ['High', 'Medium', 'Low'],
  Status: ['All', 'Unread Only', 'Read Only'],
};

export default function Regmonitor() {
  const router = useRouter();

  const [showFilters, setShowFilters] = useState(false);
  const [selectedFilters, setSelectedFilters] = useState<Record<string, string[]>>({});
  const [data, setData] = useState<RegulationItem[]>([]);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [scorecardIds, setScorecardIds] = useState<string[]>([]);
  const [addingToScorecard, setAddingToScorecard] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [showPopup, setShowPopup] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // Fetch regulations for RegMonitor
        const res = await fetch('/api/regmonitor');
        const json = await res.json();
        let items = json as RegulationItem[];

        // Deduplicate items based on id
        const uniqueItems = Array.from(
          new Map(items.map((item: RegulationItem) => [item.id, item])).values()
        ) as RegulationItem[];

        // Fetch existing scorecard items and read statuses for this user
        const token = localStorage.getItem('access_token');
        const user = localStorage.getItem('user');

        if (token && user) {
          const parsedUser = JSON.parse(user);

          // Fetch scorecard items from external API
          try {
            const scoreResponse = await fetch(`/api/selected-scorecards?userId=${parsedUser.id}`);
            if (scoreResponse.ok) {
              const selectedIds = await scoreResponse.json();
              setScorecardIds(selectedIds);
              console.log('Successfully fetched selected scorecards:', selectedIds);
            }
          } catch (error) {
            console.error('Error fetching selected scorecards:', error);
            // Fallback to local API if external API fails
            try {
              const localResponse = await fetch(
                `/api/user/scorecard-items?userId=${parsedUser.id}`,
                {
                  headers: { Authorization: `Bearer ${token}` },
                }
              );
              if (localResponse.ok) {
                const scoreData = await localResponse.json();
                setScorecardIds(scoreData.map((s: any) => s.regulation_id));
              }
            } catch (fallbackError) {
              console.error('Error fetching local scorecard items:', fallbackError);
            }
          }

          // Fetch read statuses
          try {
            const readResponse = await fetch(`/api/user/regulation-reads?userId=${parsedUser.id}`, {
              headers: { Authorization: `Bearer ${token}` },
            });
            if (readResponse.ok) {
              const readData = await readResponse.json();
              const readIds = readData.map((r: any) => r.regulation_id);
              setData(
                uniqueItems.map((item) => ({
                  ...item,
                  read: readIds.includes(item.id),
                }))
              );
            } else {
              setData(uniqueItems.map((item) => ({ ...item, read: false })));
            }
          } catch (error) {
            console.error('Error fetching read statuses:', error);
            setData(uniqueItems.map((item) => ({ ...item, read: false })));
          }
        } else {
          setData(uniqueItems.map((item) => ({ ...item, read: false })));
        }
      } catch (err) {
        console.error('Fetch error:', err);
        setData([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleCheckboxChange = (category: string, option: string) => {
    setSelectedFilters((prev) => {
      const existing = prev[category] || [];
      const isChecked = existing.includes(option);
      return {
        ...prev,
        [category]: isChecked ? existing.filter((item) => item !== option) : [...existing, option],
      };
    });
  };

  const handleSingleSelect = (category: string, option: string) => {
    setSelectedFilters((prev) => ({
      ...prev,
      [category]: [option],
    }));
    setOpenDropdown(null);
  };

  const availableFilterOptions = useMemo(() => {
    // return getAvailableFilterOptions(data);
    return data;
  }, [data]);

  const handleAddToScorecard = async (item: RegulationItem) => {
    setAddingToScorecard(item.id);
    try {
      const token = localStorage.getItem('access_token');
      const user = localStorage.getItem('user');

      if (!token || !user) {
        alert('Please login to save to Scorecard');
        return;
      }

      const parsedUser = JSON.parse(user);
      const isInScorecard = scorecardIds.includes(item.id);
      const updatedAtValue = item.updated_at || new Date().toISOString();

      // Call the new select-doc API
      const response = await fetch('/api/scorecard/select-doc', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          document_id: item.id,
          user_id: parsedUser.id,
          selected: !isInScorecard, // Toggle selection
          // Include additional data for local storage
          title: item.title,
          summary: item.summary,
          urgency_label: item.matter,
          jurisdiction:
            item.source == 'Federal Register'
              ? 'US 🇺🇸'
              : item.source == 'EUR-LEX'
                ? 'EU 🇪🇺'
                : 'Others',
          agency: item.agency,
          why_this_matters: item.why_this_matters,
          updated_at: updatedAtValue,
        }),
      });

      if (!response.ok) throw new Error('Failed to update scorecard');

      const result = await response.json();

      // Update local state based on action
      if (!isInScorecard) {
        setScorecardIds((prev) => [...prev, item.id]);
        setShowPopup(true);
        setTimeout(() => {
          setShowPopup(false);
        }, 3000);
      } else {
        // Remove from scorecard
        setScorecardIds((prev) => prev.filter((id) => id !== item.id));
      }
    } catch (err) {
      console.error('Error updating scorecard:', err);
      alert('Failed to update Scorecard');
    } finally {
      setAddingToScorecard(null);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const user = localStorage.getItem('user');

      if (!token || !user) {
        alert('Please login to mark all as read');
        return;
      }

      const parsedUser = JSON.parse(user);
      const unreadItems = data.filter((item) => !item.read);

      const response = await fetch('/api/user/mark-as-read', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_id: parsedUser.id,
          regulation_ids: unreadItems.map((item) => item.id),
        }),
      });

      if (!response.ok) throw new Error('Failed to mark as read');

      setData((prev) => prev.map((item) => ({ ...item, read: true })));
    } catch (err) {
      console.error('Error marking all as read:', err);
      alert('Failed to mark all as read');
    }
  };

  const normalizeTags = (tags: string[] | string | null | undefined): string[] => {
    if (Array.isArray(tags)) {
      return tags.flatMap((tagStr) =>
        tagStr
          .split(',')
          .map((t) => t.trim().toLowerCase())
          .filter(Boolean)
      );
    } else if (typeof tags === 'string') {
      return tags
        .split(',')
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean);
    }
    return [];
  };

  // Add reset filter function
  const resetFilters = () => {
    setSelectedFilters({});
    setOpenDropdown(null);
  };

  const filteredData = useMemo(() => {
    let filtered = data.filter((item) => {
      const tags = normalizeTags(item.tags);

      // Domain filter
      if (selectedFilters.Domain?.length) {
        const selectedDomains = selectedFilters.Domain.map((d) => d.toLowerCase());
        const hasDomainMatch = tags.some((tag) => selectedDomains.includes(tag));
        if (!hasDomainMatch) return false;
      }

      // Jurisdiction filter
      if (selectedFilters.Jurisdiction?.length) {
        if (!selectedFilters.Jurisdiction.includes(item.jurisdiction)) {
          return false;
        }
      }

      // Agency filter
      if (selectedFilters.Agency?.length) {
        if (!selectedFilters.Agency.includes(item.agency)) {
          return false;
        }
      }

      // Urgency filter
      if (selectedFilters.Urgency?.length) {
        if (!selectedFilters.Urgency.includes(item.urgency_label)) {
          return false;
        }
      }

      // Status filter
      if (selectedFilters.Status?.length) {
        const statusFilter = selectedFilters.Status[0]; // Single select
        if (statusFilter === 'Unread Only' && item.read) {
          return false;
        }
        if (statusFilter === 'Read Only' && !item.read) {
          return false;
        }
        // 'All' shows everything, so no filtering needed
      }

      return true;
    });

    // Sort functionality
    if (selectedFilters['Sort by Desc']?.length) {
      const sortBy = selectedFilters['Sort by Desc'][0]; // Single select
      if (sortBy === 'Urgency') {
        // Sort by urgency: High -> Medium -> Low
        const urgencyOrder = { High: 3, Medium: 2, Low: 1 };
        filtered.sort((a, b) => {
          const aOrder = urgencyOrder[a.urgency_label] || 0;
          const bOrder = urgencyOrder[b.urgency_label] || 0;
          return bOrder - aOrder; // Descending order
        });
      } else if (sortBy === 'Date') {
        // Sort by date: newest first
        filtered.sort((a, b) => {
          const dateA = new Date(a.updated_at);
          const dateB = new Date(b.updated_at);
          return dateB.getTime() - dateA.getTime(); // Descending order
        });
      }
    } else {
      // Default sort by urgency if no sort selected
      const urgencyOrder = { High: 3, Medium: 2, Low: 1 };
      filtered.sort((a, b) => {
        const aOrder = urgencyOrder[a.urgency_label] || 0;
        const bOrder = urgencyOrder[b.urgency_label] || 0;
        return bOrder - aOrder;
      });
    }

    return filtered;
  }, [data, selectedFilters]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedFilters]);

  // Pagination calculations
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedData = filteredData.slice(startIndex, endIndex);
  console.log('paginatedData', paginatedData.slice(0, 5));

  // Pagination handlers
  const goToPage = (page: number) => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleItemsPerPageChange = (value: number) => {
    setItemsPerPage(value);
    setCurrentPage(1);
  };

  return (
    <section className="w-full flex flex-col px-6 gap-[24px] max-w-[1080px] mx-auto  py-[70px] lg:py-[20px]">
      {/* Page Title */}
      <div className="flex flex-wrap justify-between items-center gap-[10px] sm:gap-[5px]">
        <div className="flex flex-col gap-[4px] min-w-0">
          <h1 className="text-xl font-semibold text-[20px] sm:text-[22px] md:text-[24px] text-left text-white truncate">
            My RegMonitor
          </h1>
          <p className="text-muted text-[12px] sm:text-[14px]">
            Manage your Regmonitor at any time.{' '}
          </p>
        </div>
        <div className="flex gap-[8px] w-full sm:w-auto">
          <Button
            className={`flex-1 sm:flex-none px-4 py-2 cursor-pointer text-[10px] gap-[5px] border-[1px] border-[#E3EAF0] font-normal transition-all hover:bg-white text-black bg-secondary`}
            leftImage={{
              src: '/images/scorecard/search_book.svg',
              width: 10,
              height: 10,
            }}
            size={'small'}
            onClick={() => setShowFilters(!showFilters)}
          >
            Filters
          </Button>
          <Button
            className={`flex-1 sm:flex-none px-4 py-2 cursor-pointer text-[10px] gap-[5px] border-[1px] border-[#E3EAF0] font-normal transition-all hover:bg-white text-black bg-secondary`}
            leftImage={{
              src: '/images/scorecard/search_book.svg',
              width: 10,
              height: 10,
            }}
            size={'small'}
            onClick={handleMarkAllAsRead}
          >
            Mark All as Read
          </Button>
        </div>
      </div>

      {/* Filters */}
      {showFilters && (
        <div className="flex flex-wrap items-end gap-[8px] sm:gap-[5px] px-[12px] sm:px-[16px] py-[12px] sm:py-[16px] w-full bg-white rounded-[12px]  border border-[#D4D4D466] ">
          {Object.entries(filterOptions).map(([label, options], idx) => (
            <div key={idx} className="relative text-xs text-gray-600 min-w-[148px] flex-shrink-0">
              <label className="mb-1 block font-medium text-gray-700 text-sm">{label}</label>
              <div
                className="w-full relative appearance-none cursor-pointer border rounded-[50px] text-white bg-white text-[10px] px-[12px] py-[6px]"
                onClick={() => setOpenDropdown(openDropdown === label ? null : label)}
              >
                <span className="text-sm text-gray-700">
                  {selectedFilters[label]?.length
                    ? selectedFilters[label].join(', ')
                    : label === 'Sort by Desc'
                      ? 'Urgency'
                      : label === 'Status'
                        ? 'All'
                        : 'Select'}
                </span>
                <Image
                  src="/images/img_arrow_down.svg"
                  alt="arrow_down"
                  width={10}
                  height={10}
                  className="absolute right-[10px] top-1/2 -translate-y-1/2 h-[15px] w-[15px] text-white pointer-events-none"
                />
              </div>

              {openDropdown === label && (
                <div className="absolute z-10 mt-1 w-[calc(100vw-3rem)] sm:w-full max-w-[320px] border border-gray-300 rounded shadow bg-white max-h-40 overflow-y-auto p-2">
                  {['Jurisdiction', 'Domain', 'Agency', 'Urgency'].includes(label)
                    ? options.map((option) => (
                        <label
                          key={option}
                          className="flex items-start gap-2 mb-1 text-sm text-gray-700"
                        >
                          <input
                            type="checkbox"
                            checked={selectedFilters[label]?.includes(option) || false}
                            onChange={() => handleCheckboxChange(label, option)}
                            className="accent-blue-500 w-4 h-4 mt-[2px] flex-shrink-0"
                          />
                          <span className="leading-snug break-words">{option}</span>
                        </label>
                      ))
                    : options.map((option) => (
                        <div
                          key={option}
                          className="mb-1 px-2 py-1 rounded hover:bg-gray-100 cursor-pointer text-sm text-gray-700"
                          onClick={() => handleSingleSelect(label, option)}
                        >
                          {option}
                        </div>
                      ))}
                </div>
              )}
            </div>
          ))}
          <Button
            className="cursor-pointer border-[D4D4D466] rounded-[50px] text-white bg-white text-[10px] px-[12px] py-[6px] bg-gray-100 hover:bg-white"
            onClick={resetFilters}
          >
            Reset Filter
          </Button>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center mx-4 max-h-screen py-28 bg-secondary">
          <Loader />
        </div>
      ) : data.length == 0 ? (
        <div className="flex flex-col min-h-[300px]">
          <p className="text-muted text-[14px]">Result 0 assessments</p>
          <div className="mx-auto my-auto flex flex-col gap-[10px]">
            <Image
              src={'/images/regmonitor/noResults.svg'}
              alt="No Results image"
              width={200}
              height={200}
            />
            <p className="text-muted text-[14px] mx-auto text-center">No result found</p>
          </div>
        </div>
      ) : filteredData.length === 0 ? (
        <div className="flex flex-col min-h-[300px] bg-secondary">
          <p className="text-muted text-[14px]">Result 0 assessments</p>
          <div className="mx-auto my-auto flex flex-col gap-[10px]">
            <Image
              src={'/images/regmonitor/noResults.svg'}
              alt="No Results image"
              width={200}
              height={200}
            />
            <p className="text-muted text-[14px] mx-auto text-center">
              No regulations match your filters
            </p>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-[16px]">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
            <p className="text-muted text-[12px] sm:text-[14px]">
              Showing {startIndex + 1}-{Math.min(endIndex, filteredData.length)} of{' '}
              {filteredData.length.toLocaleString()} assessments
            </p>
            <div className="flex items-center gap-2">
              <label className="text-muted text-[12px] sm:text-[14px]">Items per page:</label>
              <select
                value={itemsPerPage}
                onChange={(e) => handleItemsPerPageChange(Number(e.target.value))}
                className="px-2 py-1 bg-white border border-[#D4D4D466] rounded text-[12px] text-gray-700"
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </div>
          </div>
          {paginatedData.map((item, i) => (
            <div
              key={item.id}
              className=" px-[12px] sm:px-[16px] py-[12px] sm:py-[16px] w-full bg-secondary rounded-[12px]  border border-[#D4D4D466]"
            >
              <div className="flex flex-col sm:flex-row items-start gap-[12px] sm:gap-[16px]">
                {/* image */}
                <div className="relative px-[10px] py-[10px] flex-shrink-0 border border-[#80808066] rounded-sm flex items-center justify-center">
                  <Image
                    src={'/images/regmonitor/image_d82kdx2.png'}
                    alt="Agency Logo"
                    width={20}
                    height={20}
                    className="object-contain"
                  />
                </div>

                <div className="flex-1 flex flex-col gap-[16px] sm:gap-[24px]">
                  <div className="flex flex-col items-start gap-[8px]">
                    <div className="w-full flex flex-col sm:flex-row gap-2 sm:gap-0 justify-between items-start sm:items-end">
                      <div
                        className={`flex items-center gap-[5px] px-[8px] py-[4px] rounded-[24px] ${
                          item.matter === 'HIGH'
                            ? 'bg-red-300'
                            : item.matter === 'LOW'
                              ? 'bg-green-300'
                              : 'bg-yellow-100'
                        }`}
                      >
                        <span
                          className={`w-[5px] h-[5px] rounded-full ${
                            item.matter === 'HIGH'
                              ? 'bg-red-500'
                              : item.matter === 'LOW'
                                ? 'bg-green-500'
                                : 'bg-yellow-500'
                          }`}
                        ></span>
                        <span
                          className={`text-[10px] font-normal ${
                            item.matter === 'HIGH'
                              ? 'text-red-500'
                              : item.matter === 'LOW'
                                ? 'text-green-500'
                                : 'text-yellow-500'
                          }`}
                        >
                          {item.matter || 'N/A'}
                        </span>
                      </div>
                      <p className="text-[12px]  text-muted flex">
                        <Image
                          src="/images/img_arrow_down.svg"
                          alt="arrow_down"
                          width={10}
                          height={10}
                          className="mr-[3px]"
                        />
                        Updated:{' '}
                        <span className="font-normal">
                          {(() => {
                            try {
                              // let dateObj: Date;

                              // if (typeof item.updated_at === "string" && item.updated_at.includes(".")) {
                              //     const [day, month, year] = item.updated_at.split(".");
                              //     dateObj = new Date(`${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}T00:00:00Z`);
                              // } else {
                              //     dateObj = new Date(item.updated_at);
                              // }

                              // return isNaN(dateObj.getTime())
                              //     ? "Invalid date"
                              //     : dateObj.toLocaleDateString("en-US", {
                              //         year: "numeric",
                              //         month: "long",
                              //         day: "numeric",
                              //     });
                              return item.updated_at.substring(0, 10);
                            } catch {
                              return 'Invalid date';
                            }
                          })()}
                        </span>
                      </p>
                    </div>
                    <h2 className="text-[14px] sm:text-[16px] font-medium text-white">
                      {item.title}
                    </h2>
                    <p className="text-[13px] sm:text-[14px] text-muted font-normal">
                      {item.summary || 'No summary available.'}
                    </p>
                  </div>

                  <div className="w-full flex flex-col sm:flex-row gap-3 justify-between items-start sm:items-end">
                    <div className="flex flex-col gap-[6px] sm:gap-[4px] w-full">
                      <span className="text-[10px] text-muted flex flex-wrap items-center gap-1">
                        Domain:{' '}
                        {Array.isArray(item.keywords) ? (
                          item.keywords.map((_it) => (
                            <span className="px-[6px] py-[2px] text-center rounded-full bg-[#28C76F1A] text-[#28C76F]">
                              {_it}
                            </span>
                          ))
                        ) : (
                          <span className="px-[6px] py-[2px] text-center rounded-full bg-[#28C76F1A] text-[#28C76F]">
                            {item.keywords || 'N/A'}
                          </span>
                        )}
                      </span>
                      <span className="text-[10px] text-muted">
                        Jurisdiction:{' '}
                        <span className="px-[6px] py-[2px] text-center rounded-full bg-[#FF9F431A] text-orange-600">
                          {item.jurisdiction}{' '}
                          {item.jurisdictionFlag && (
                            <span style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}>
                              {item.jurisdictionFlag}
                            </span>
                          )}
                        </span>
                      </span>
                      <span className="text-[10px] text-muted flex flex-wrap items-center gap-1">
                        Agency:{' '}
                        {item.agencies && item.agencies.length > 0 ? (
                          item.agencies.map((agency, idx) => (
                            <span
                              key={idx}
                              className="px-[6px] py-[2px] text-center rounded-full bg-[#2A5BD71A] text-blue-600"
                            >
                              {agency}
                            </span>
                          ))
                        ) : (
                          <span className="px-[6px] py-[2px] text-center rounded-full bg-[#2A5BD71A] text-blue-600">
                            {item.agency || 'N/A'}
                          </span>
                        )}
                      </span>
                    </div>
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 w-full">
                      <div className="flex flex-wrap lg:flex-nowrap  gap-2 w-full  justify-end ">
                        <Button
                          leftImage={{
                            src: '/images/scorecard/eye.svg',
                            width: 13,
                            height: 13,
                            // onClick={() => handleroute(item)}
                          }}
                          // onClick={() => handleroute(item)}
                          onClick={() => router.push('/regmonitor/details?id=' + item.id)}
                          className="bg-white gap-[5px] text-black border-gray hover:bg-gray-100 w-full sm:w-auto bg-secondary"
                        >
                          View
                        </Button>
                        <Button
                          className={`w-full sm:w-auto rounded-lg text-sm ${
                            scorecardIds.includes(item.id)
                              ? 'bg-red-600 hover:bg-red-700 text-white'
                              : 'bg-[#2A5BD7] hover:bg-blue-700 text-white'
                          }`}
                          disabled={addingToScorecard === item.id}
                          onClick={() => handleAddToScorecard(item)}
                        >
                          {addingToScorecard === item.id
                            ? 'Processing...'
                            : scorecardIds.includes(item.id)
                              ? 'Remove from Scorecard'
                              : 'Add to Scorecard'}
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-4 border-t border-[#D4D4D466]">
              <div className="text-muted text-[12px] sm:text-[14px]">
                Page {currentPage} of {totalPages}
              </div>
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
                              ? 'bg-[#2A5BD7] text-white'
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
      {showPopup && (
        <div style={styles.popup}>
          <div style={styles.icon}>✓</div>
          <h4 style={styles.title}>Congratulations!</h4>
          <p style={styles.message}>Your Assessment has been saved to Compliance Scorecard!</p>
        </div>
      )}
    </section>
  );
}

const styles: { [key: string]: React.CSSProperties } = {
  popup: {
    position: 'fixed',
    bottom: '20px',
    right: '20px',
    backgroundColor: '#fff',
    borderRadius: '8px',
    boxShadow: '0px 4px 10px rgba(0,0,0,0.2)',
    padding: '16px',
    width: '280px',
    textAlign: 'center',
    zIndex: 9999,
    animation: 'fadeIn 0.3s ease-in-out',
  },
  icon: {
    width: '40px',
    height: '40px',
    backgroundColor: '#4CAF50',
    borderRadius: '50%',
    color: '#fff',
    fontSize: '20px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    margin: '0 auto 10px',
  },
  title: {
    margin: '0 0 6px',
    fontWeight: 'bold',
  },
  message: {
    margin: 0,
    fontSize: '14px',
    color: '#333',
  },
};
