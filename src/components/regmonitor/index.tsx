'use client';

import { useState, useMemo, useEffect, useRef } from 'react';
import { useRouter, usePathname } from 'next/navigation';

import Image from 'next/image';
import Button from '../ui/Button';
import Loader from '../ui/Loader';
import { logRegMonitorSaveActivity, logRegMonitorRemoveActivity } from '@/lib/activity-logger';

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
  selected?: boolean; // Whether this regulation is selected in scorecard
}

// Initial empty filter options, will be populated from API
const defaultFilterOptions: Record<string, string[]> = {
  'Risk Area': [],
  Jurisdiction: [],
  Agency: [],
  'Sort by Desc': ['Urgency', 'Date'],
  Urgency: [],
  Status: ['All', 'Unread Only', 'Read Only'],
  Core: ['Yes', 'No'], // Added Core filter options
};

export default function Regmonitor() {
  const router = useRouter();

  const [showFilters, setShowFilters] = useState(false);
  const [selectedFilters, setSelectedFilters] = useState<Record<string, string[]>>({});
  const [data, setData] = useState<RegulationItem[]>([]);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [addingToScorecard, setAddingToScorecard] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const dropdownRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const [showPopup, setShowPopup] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [filterOptions, setFilterOptions] =
    useState<Record<string, string[]>>(defaultFilterOptions);
  const [filterCounts, setFilterCounts] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeQuery, setActiveQuery] = useState('');

  const fetchData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const user = localStorage.getItem('user');


      // Build URL with pagination and filters
      const params = new URLSearchParams();

      // Add userId if logged in
      if (token && user) {
        const parsedUser = JSON.parse(user);
        params.append('userId', parsedUser.id);
      }

      // Add pagination params
      params.append('page', currentPage.toString());
      params.append('limit', itemsPerPage.toString());

      // Add search param
      if (activeQuery) {
        params.append('q', activeQuery);
      }

      // Add filter params
      if (selectedFilters['Risk Area']?.length) {
        selectedFilters['Risk Area'].forEach((r) => params.append('riskArea', r));
      }
      if (selectedFilters.Jurisdiction?.length) {
        selectedFilters.Jurisdiction.forEach((j) => params.append('jurisdiction', j));
      }
      if (selectedFilters.Agency?.length) {
        selectedFilters.Agency.forEach((a) => params.append('agency', a));
      }
      if (selectedFilters.Urgency?.length) {
        selectedFilters.Urgency.forEach((u) => params.append('urgency', u));
      }
      if (selectedFilters.Status?.length) {
        params.append('status', selectedFilters.Status[0]);
      }
      if (selectedFilters['Sort by Desc']?.length) {
        params.append('sortBy', selectedFilters['Sort by Desc'][0].toLowerCase());
      }
      if (selectedFilters.Core?.length) {
        selectedFilters.Core.forEach((c) => params.append('core', c));
      }

      const url = `/api/regmonitor?${params.toString()}`;

      // Fetch regulations with pagination
      const res = await fetch(url);
      const json = await res.json();

      if (res.ok && json.data) {
        let items = json.data as RegulationItem[];

        // Update pagination info
        setTotalCount(json.pagination.totalCount);
        setTotalPages(json.pagination.totalPages);

        // Fetch read statuses for this user
        if (token && user) {
          const parsedUser = JSON.parse(user);

          try {
            const readResponse = await fetch(`/api/user/regulation-reads?userId=${parsedUser.id}`, {
              headers: { Authorization: `Bearer ${token}` },
            });
            if (readResponse.ok) {
              const readData = await readResponse.json();
              const readIds = readData.map((r: any) => r.regulation_id);

              // Apply read status filter client-side if needed
              let processedItems = items.map((item) => ({
                ...item,
                read: readIds.includes(item.id),
              }));

              // Apply status filter for read/unread (client-side filtering)
              if (selectedFilters.Status?.length) {
                const statusFilter = selectedFilters.Status[0];
                if (statusFilter === 'Unread Only') {
                  processedItems = processedItems.filter((item) => !item.read);
                } else if (statusFilter === 'Read Only') {
                  processedItems = processedItems.filter((item) => item.read);
                }
                // Update count after client-side filtering
                setTotalCount(processedItems.length);
                setTotalPages(Math.ceil(processedItems.length / itemsPerPage));
              }

              setData(processedItems);
            } else {
              setData(items.map((item) => ({ ...item, read: false })));
            }
          } catch (error) {
            console.error('Error fetching read statuses:', error);
            setData(items);
          }
        } else {
          setData(items.map((item) => ({ ...item, read: false, selected: false })));
        }
      } else {
        setData([]);
        setTotalCount(0);
        setTotalPages(0);
      }
    } catch (err) {
      console.error('Fetch error:', err);
      setData([]);
      setTotalCount(0);
      setTotalPages(0);
    } finally {
      setLoading(false);
    }
  };

  // Fetch filter options on component mount
  useEffect(() => {
    const fetchFilterOptions = async () => {
      try {
        const res = await fetch('/api/regmonitor/filters');
        if (res.ok) {
          const data = await res.json();
          const { counts, ...options } = data;
          setFilterOptions(options);
          setFilterCounts(counts);
        } else {
          console.error('Failed to fetch filter options');
          // Fall back to default options if API fails
          setFilterOptions(defaultFilterOptions);
        }
      } catch (error) {
        console.error('Error fetching filter options:', error);
        setFilterOptions(defaultFilterOptions);
      }
    };

    fetchFilterOptions();
  }, []);

  // Fetch data when page, itemsPerPage, filters, or search change
  useEffect(() => {
    fetchData();
  }, [currentPage, itemsPerPage, selectedFilters, activeQuery]);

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

  // Reset to page 1 when filters, itemsPerPage, or search change
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedFilters, itemsPerPage, activeQuery]);

  // Handle clicking outside dropdown to close it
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
      const isInScorecard = item.selected || false;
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
          keywords: item.keywords,
          updated_at: updatedAtValue,
        }),
      });

      if (!response.ok) throw new Error('Failed to update scorecard');

      const result = await response.json();

      // Update local state based on action
      setData((prevData) =>
        prevData.map((reg) => (reg.id === item.id ? { ...reg, selected: !isInScorecard } : reg))
      );

      if (!isInScorecard) {
        setShowPopup(true);
        setTimeout(() => {
          setShowPopup(false);
        }, 3000);
        
        // Log save activity
        if (parsedUser?.id) {
          await logRegMonitorSaveActivity(parsedUser.id, item.id, item.title);
        }
      } else {
        // Log remove activity
        if (parsedUser?.id) {
          await logRegMonitorRemoveActivity(parsedUser.id, item.id, item.title);
        }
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

  // Since filtering and sorting are now handled server-side,
  // we can directly use the data from the API
  const paginatedData = data;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = Math.min(startIndex + itemsPerPage, totalCount);

  // Pagination handlers
  const goToPage = (page: number) => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleItemsPerPageChange = (value: number) => {
    setItemsPerPage(value);
    // currentPage reset is handled by useEffect
  };

  return (
    <section className="w-full flex flex-col  px-6 md:px-8 lg:px-4 gap-[16px] max-w-[1440px] mx-auto  py-[70px] lg:py-[3%]">
      {/* Page Title */}
      <div className="flex flex-wrap justify-between items-center gap-[10px] sm:gap-[5px]">
        <div className="flex flex-col gap-[4px] min-w-0">
          <h1 className="leading-[0.95] tracking-[-0.02em] text-2xl sm:text-3xl md:text-4xl font-extrabold text-white">
            DigitalReg Monitor
          </h1>
          <p className="text-muted text-[14px]">
            Manage your Regmonitor at any time.{' '}
          </p>
        </div>
        <div className="flex gap-[8px] w-full sm:w-auto items-center">
          {/* Search box */}
          <div className="flex items-center gap-2 bg-white rounded-lg border border-gray-200 px-3 py-2 w-full sm:w-[320px]">
            <Image src="/images/scorecard/search.svg" alt="search" width={16} height={16} />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') setActiveQuery(searchQuery.trim());
              }}
              placeholder="Search title, summary, text, keywords..."
              className="flex-1 outline-none text-[14px] text-gray-800 bg-transparent"
            />
            {searchQuery && (
              <button
                aria-label="Clear search"
                onClick={() => {
                  setSearchQuery('');
                }}
                className="text-gray-500 hover:text-gray-700 text-sm"
              >
                ✕
              </button>
            )}
          </div>
          <Button
            className={`flex-1 sm:flex-none px-4 py-3 cursor-pointer text-[14px] gap-[5px] border-[1px] border-[#E3EAF0] font-normal transition-all hover:bg-white text-black bg-secondary`}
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
            className={`flex-1 sm:flex-none px-4 py-3 cursor-pointer text-[14px] gap-[5px] border-[1px] border-[#E3EAF0] font-normal transition-all hover:bg-white text-black bg-secondary`}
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
        <div className="flex flex-col gap-3 px-3 py-3 w-full bg-white/95 rounded-xl border border-gray-100 shadow max-w-full overflow-x-visible">
          <div className="flex flex-wrap items-end gap-3 overflow-visible">
            {Object.entries(filterOptions).map(([label, options], idx) => (
              label === 'Core' ? null : (
                <div 
                  key={idx} 
                  ref={(el) => (dropdownRefs.current[label] = el)}
                  className="relative min-w-[140px] max-w-[180px] flex-1 overflow-visible"
                >
                  <label className="block text-gray-700 font-medium mb-1 text-sm whitespace-nowrap">{label}</label>
                  <div
                    className="bg-white border border-gray-200 rounded-lg px-2 py-1 cursor-pointer flex items-center justify-between  min-h-[34px] text-[14px]"
                    onClick={() => setOpenDropdown(openDropdown === label ? null : label)}
                  >
                    <span className="truncate text-gray-600">
                      {selectedFilters[label]?.length
                        ? selectedFilters[label].length > 2
                          ? `${selectedFilters[label].slice(0, 2).join(', ')} (+${selectedFilters[label].length - 2})`
                          : selectedFilters[label].join(', ')
                        : label === 'Sort by Desc'
                          ? 'Urgency'
                          : label === 'Status'
                            ? 'All'
                            : 'Select'}
                    </span>
                    <Image
                      src="/images/img_arrow_down.svg"
                      alt="arrow_down"
                      width={14}
                      height={14}
                      className="h-4 w-4 ml-1 text-white pointer-events-none"/>
                  </div>
                  {openDropdown === label && (
                    <div className="absolute left-0 z-50 mt-1 w-max min-w-full border border-gray-200 rounded-lg shadow-lg bg-white max-h-72 overflow-y-auto p-1" style={{boxShadow: '0 4px 20px 0 rgba(0,0,0,0.07)'}}>
                      {['Jurisdiction', 'Risk Area', 'Agency', 'Urgency'].includes(label)
                        ? options.map((option) => (
                            <label key={option} className="flex items-center gap-1.5 mb-0.5 text-gray-700 text-[14px]">
                              <input
                                type="checkbox"
                                checked={selectedFilters[label]?.includes(option) || false}
                                onChange={() => handleCheckboxChange(label, option)}
                                className="accent-blue-500 w-3.5 h-3.5 flex-shrink-0"/>
                              <span>{option}</span>
                            </label>
                        ))
                        : options.map((option) => (
                            <div
                              key={option}
                              className="mb-0.5 px-2 py-0.5 rounded hover:bg-gray-100 cursor-pointer text-gray-700 text-[14px]"
                              onClick={() => handleSingleSelect(label, option)}
                            >
                              {option}
                            </div>
                        ))}
                    </div>
                  )}
                </div>
              )
            ))}

            {/* Core filter as final column, styled lightly */}
            {filterOptions.Core && filterOptions.Core.length > 0 && (
              <div className="min-w-[120px] max-w-[160px] flex-1 bg-gray-50 border border-gray-100 rounded-lg px-2 py-1.5 ml-0 lg:ml-2">
                <label className="block text-gray-700 font-medium mb-1 text-sm">Core Regulation</label>
                <div className="flex flex-row text-xs text-gray-700 gap-[15px]">
                  {filterOptions.Core.map((option) => (
                    <label key={option} className="inline-flex items-center gap-1.5 mb-0.5">
                      <input
                        type="checkbox"
                        checked={selectedFilters.Core?.includes(option) || false}
                        onChange={() => handleCheckboxChange('Core', option)}
                        className="accent-indigo-500 w-3.5 h-3.5 flex-shrink-0"
                      />
                      <span className="text-[14px]">{option === 'Yes' ? 'Yes' : 'No'}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-end border-t pt-2 mt-2 gap-2">
            <Button
              className="cursor-pointer border-gray-200 rounded-lg text-black bg-gray-100 px-3 py-1.5 hover:bg-white text-sm font-normal"
              onClick={resetFilters}
            >
              Reset
            </Button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center mx-4 max-h-screen py-28 bg-secondary">
          <Loader />
        </div>
      ) : totalCount === 0 ? (
        <div className="flex flex-col min-h-[300px]">
          <p className="text-muted text-[14px]">Result 0 assessments</p>
          <div className="mx-auto my-auto flex flex-col gap-[10px]">
            <Image
              src={'/images/regmonitor/noResults.svg'}
              alt="No Results image"
              width={200}
              height={200}
            />
            <p className="text-muted text-[14px] mx-auto text-center">
              {Object.keys(selectedFilters).length > 0
                ? 'No regulations match your filters'
                : 'No result found'}
            </p>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-[16px]">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
            <p className="text-muted text-[14px]">
              Showing {startIndex + 1}-{Math.min(endIndex, totalCount)} of{' '}
              {totalCount.toLocaleString()} assessments
              {/* {filterCounts && ` (Total in database: ${filterCounts.totalRegulations})`} */}
            </p>
            <div className="flex items-center gap-2">
              <label className="text-muted text-[14px]">Items per page:</label>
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
                        className={`flex items-center gap-[5px] px-[8px] py-[4px] rounded-[24px] ${item.matter === 'HIGH'
                            ? 'bg-red-300'
                            : item.matter === 'LOW'
                              ? 'bg-green-300'
                              : 'bg-yellow-100'
                          }`}
                      >
                        <span
                          className={`w-[5px] h-[5px] rounded-full ${item.matter === 'HIGH'
                              ? 'bg-red-500'
                              : item.matter === 'LOW'
                                ? 'bg-green-500'
                                : 'bg-yellow-500'
                            }`}
                        ></span>
                        <span
                          className={`text-[10px] font-normal ${item.matter === 'HIGH'
                              ? 'text-red-500'
                              : item.matter === 'LOW'
                                ? 'text-green-500'
                                : 'text-yellow-500'
                            }`}
                        >
                          {item.matter || 'N/A'}
                        </span>
                      </div>
                      <p className="text-[14px]  text-muted flex">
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
                    <h2 className="font-medium text-white text-[20px]">
                      {item.title}
                    </h2>
                    <p className="text-muted font-normal text-[16px] text-justify indent-4">
                      {item.summary || 'No summary available.'}
                    </p>
                  </div>

                  <div className="w-full flex flex-col sm:flex-row gap-3 justify-between items-start sm:items-end">
                    <div className="flex flex-col gap-[6px] sm:gap-[4px] w-full">
                      <span className="text-[14px] text-muted flex flex-wrap items-center gap-1">
                        Domain:{' '}
                        {Array.isArray(item.keywords) ? (
                          item.keywords.map((_it, idx) => (
                            <span
                              key={idx}
                              className="px-[6px] py-[2px] text-center rounded-full bg-[#28C76F1A] text-[#28C76F]"
                            >
                              {_it}
                            </span>
                          ))
                        ) : (
                          <span className="px-[6px] py-[2px] text-center rounded-full bg-[#28C76F1A] text-[#28C76F]">
                            {item.keywords || 'N/A'}
                          </span>
                        )}
                      </span>
                      <span className="text-[14px] text-muted">
                        Jurisdiction:{' '}
                        <span className="px-[6px] py-[2px] text-center rounded-full bg-[#FF9F431A] text-orange-600">
                          {item.jurisdiction}{' '}
                          {/* {item.jurisdictionFlag && (
                            <span style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}>
                              {item.jurisdictionFlag}
                            </span>
                          )} */}
                        </span>
                      </span>
                      <span className="text-[14px] text-muted flex flex-wrap items-center gap-1">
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
                          className="bg-white gap-[5px] text-black border-gray hover:bg-gray-100 w-full sm:w-auto bg-secondary text-[14px] rounded-[30px] py-3"
                        >
                          View
                        </Button>
                        <Button
                          className={`w-full sm:w-auto rounded-[30px] text-[14px] py-3 ${item.selected
                              ? 'bg-red-600 hover:bg-red-700 text-[#FFFFFF]'
                              : 'bg-[#2A5BD7] hover:bg-blue-700 text-[#FFFFFF]'
                            }`}
                          disabled={addingToScorecard === item.id}
                          onClick={() => handleAddToScorecard(item)}
                        >
                          {addingToScorecard === item.id
                            ? 'Processing...'
                            : item.selected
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
                    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

                    if (endPage - startPage < maxVisiblePages - 1) {
                      startPage = Math.max(1, endPage - maxVisiblePages + 1);
                    }

                    for (let i = startPage; i <= endPage; i++) {
                      pages.push(
                        <button
                          key={i}
                          onClick={() => goToPage(i)}
                          className={`px-3 py-1 rounded text-[12px] ${currentPage === i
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
                  className={`px-3 py-1 text-[12px] ${currentPage === totalPages
                      ? 'bg-gray-300 cursor-not-allowed text-gray-500'
                      : 'bg-white text-black hover:bg-gray-100'
                    }`}
                >
                  Next
                </Button>
                <Button
                  onClick={() => goToPage(totalPages)}
                  disabled={currentPage === totalPages}
                  className={`px-3 py-1 text-[12px] ${currentPage === totalPages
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
          <p style={styles.message}>Your Assessment has been saved to DigitalReg Scorecard!</p>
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
