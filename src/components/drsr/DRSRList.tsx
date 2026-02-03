'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Eye, Calendar, Building2, ClipboardList, Download, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Loader from '../ui/Loader';
import Button from '../ui/Button';

interface DRSRItem {
  _id: string;
  company_name: string;
  purpose: string;
  record_date: string;
  created_at: string;
  submitted_by: string;
}

export default function DRSRList() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [drsrs, setDrsrs] = useState<DRSRItem[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [search, setSearch] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [userId, setUserId] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      const user = JSON.parse(storedUser);
      setUserId(user.id);
    }
  }, []);

  const fetchDRSRs = async () => {
    if (!userId) return;

    setLoading(true);
    const token = localStorage.getItem('access_token');

    try {
      const params = new URLSearchParams();
      params.append('userId', userId);
      params.append('page', currentPage.toString());
      params.append('limit', itemsPerPage.toString());

      if (searchQuery) {
        params.append('search', searchQuery);
      }

      const response = await fetch(`/api/drsr?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const result = await response.json();
        if (result.data) {
          setDrsrs(result.data);
          setTotalCount(result.pagination.totalCount);
          setTotalPages(result.pagination.totalPages);
        }
      } else {
        const errorData = await response.json();
        toast.error(errorData.error || 'Failed to fetch DRSRs');
        setDrsrs([]);
      }
    } catch (error) {
      console.error('Error fetching DRSRs:', error);
      toast.error('An error occurred while fetching DRSRs');
      setDrsrs([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userId) {
      fetchDRSRs();
    }
  }, [userId, currentPage, itemsPerPage, searchQuery]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  const handleSearch = () => {
    setSearchQuery(search);
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const handleViewClick = (id: string) => {
    router.push(`/drsr/${id}`);
  };

  const handleCreateClick = () => {
    router.push('/drsr/create');
  };

  // Generate record ID display
  const generateRecordId = (drsr: DRSRItem) => {
    const year = new Date(drsr.created_at).getFullYear();
    const shortId = drsr._id.slice(-5).toUpperCase();
    return `DRSR-${year}-${shortId}`;
  };

  const handleDownloadPDF = async (drsr: DRSRItem, e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent row click
    
    setDownloadingId(drsr._id);
    try {
      const response = await fetch(`/api/drsr/${drsr._id}/download-pdf`);
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to generate PDF');
      }
      
      // Get PDF blob
      const blob = await response.blob();
      
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${generateRecordId(drsr)}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      
      toast.success('PDF downloaded successfully');
    } catch (error: any) {
      console.error('Download error:', error);
      toast.error(error.message || 'Failed to download PDF');
    } finally {
      setDownloadingId(null);
    }
  };

  const goToPage = (page: number) => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEntriesChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setCurrentPage(1);
    setItemsPerPage(Number(e.target.value));
  };

  if (loading && drsrs.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader />
      </div>
    );
  }

  return (
    <div className="w-full max-w-[1080px] mx-auto px-6 md:px-8 lg:px-4 py-[70px] lg:py-[3%]">
      {/* Header */}
      <div className="mb-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Digital Regulatory Supervision Records
          </h1>
          <p className="text-gray-600">
            Manage and view your regulatory supervision records
          </p>
        </div>

        {/* Search and Create Button */}
        <div className="flex gap-3 items-center">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Search by company name, purpose, or description..."
            className="text-[14px] flex-1 px-4 py-2 border border-gray-300 rounded-[50px]"
          />
          <button
            onClick={handleSearch}
            className="text-[14px] px-6 py-2 bg-blue-600 text-[#FFFFFF] rounded-lg hover:bg-blue-700"
          >
            Search
          </button>
          <Button
            onClick={handleCreateClick}
            className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-[#FFFFFF] font-medium px-4 py-2.5 rounded-[30px] transition-colors duration-200 whitespace-nowrap text-[13px]"
            leftImage={{
              src: '',
              width: 0,
              height: 0,
            }}
          >
            <Plus className="w-5 h-5" />
            Create New DRSR
          </Button>
        </div>
      </div>

      {/* DRSR List */}
      {drsrs.length > 0 ? (
        <div className="space-y-4">
          {drsrs.map((drsr) => (
            <div
              key={drsr._id}
              className="bg-white rounded-lg shadow-md p-6 border border-gray-200 hover:shadow-lg transition-shadow"
            >
              <div className="flex flex-col items-center md:flex-row md:items-end md:justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <Building2 className="w-5 h-5 text-gray-600" />
                    <h3 className="text-xl font-semibold text-gray-900">
                      {drsr.company_name}
                    </h3>
                  </div>
                  <p className="text-gray-600 mb-2">
                    <span className="font-medium">Supervisory Context for Record Creation:</span> {drsr.purpose}
                  </p>
                  <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      <span>Record Date: {formatDate(drsr.record_date)}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      <span>Created: {formatDate(drsr.created_at)}</span>
                    </div>
                    <div>
                      <span>Submitted by: {drsr.submitted_by}</span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    onClick={() => handleViewClick(drsr._id)}
                    className="bg-blue-600 text-[#FFFFFF] hover:bg-blue-700 py-2 px-4 rounded-lg flex items-center gap-2"
                    leftImage={{
                      src: '',
                      width: 0,
                      height: 0,
                    }}
                  >
                    <Eye className="w-4 h-4" />
                    View
                  </Button>
                  <button
                    onClick={(e) => handleDownloadPDF(drsr, e)}
                    disabled={downloadingId === drsr._id}
                    className="bg-gray-100 text-gray-700 hover:bg-gray-200 disabled:bg-gray-50 disabled:text-gray-400 py-2 px-4 rounded-lg flex items-center gap-2 transition-colors duration-200"
                  >
                    {downloadingId === drsr._id ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span className="hidden sm:inline">PDF...</span>
                      </>
                    ) : (
                      <>
                        <Download className="w-4 h-4" />
                        <span className="hidden sm:inline">PDF</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          ))}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6 pt-6 border-t border-gray-200">
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">Show</span>
                <select
                  value={itemsPerPage}
                  onChange={handleEntriesChange}
                  className="px-3 py-1 border border-gray-300 rounded-md text-sm"
                >
                  <option value={10}>10</option>
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                </select>
                <span className="text-sm text-gray-600">entries</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => goToPage(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="px-3 py-1 border border-gray-300 rounded-md text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  Previous
                </button>
                <span className="text-sm text-gray-600">
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  onClick={() => goToPage(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="px-3 py-1 border border-gray-300 rounded-md text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-md p-12 text-center">
          <div className="flex flex-col items-center gap-4">
            <div className="w-16 h-16 bg-gray-100 rounded-xl flex items-center justify-center">
              <ClipboardList className="w-8 h-8 text-gray-400" />
            </div>
            <div>
              <p className="text-lg font-medium text-gray-900 mb-2">
                No DRSRs found
              </p>
              <p className="text-sm text-gray-600 mb-4">
                {searchQuery
                  ? 'Try adjusting your search terms'
                  : 'Create your first Digital Regulatory Supervision Record'}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

