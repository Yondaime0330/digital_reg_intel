import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Loader from '../ui/Loader';
import Button from '../ui/Button';
import toast from 'react-hot-toast';

export default function Report() {
  const [search, setSearch] = useState('');
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasCompanyProfile, setHasCompanyProfile] = useState(false);
  const [username, setUsername] = useState('');
  const router = useRouter();

  // Check company profile and handle assessment navigation
  const handleClick = async () => {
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

  useEffect(() => {
    const fetchReportsAndUser = async () => {
      const storedUser = localStorage.getItem('user');
      const session = storedUser ? { user: JSON.parse(storedUser) } : null;
      const sessionError = !session;

      if (sessionError || !session?.user) {
        console.error('Session error or user not found');
        router.replace('/auth/login');
        return;
      }

      const user = session.user;
      const userId = user.id;

      // Fetch profile
      const profileData = user;

      if (!profileData) {
        console.error('Profile fetch error: no user data');
        router.replace('/auth/login');
        return;
      }

      setUsername(profileData.username || '');

      // Fetch compliance reports
      const token = localStorage.getItem('access_token');
      const response = await fetch(`/api/dashboard/reports?userId=${user.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = response.ok ? await response.json() : [];

      if (!response.ok) {
        console.error('Error fetching reports');
      } else {
        setReports(data || []);
      }

      setLoading(false);
    };

    fetchReportsAndUser();
  }, []);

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

  useEffect(() => {
    const fetchSessionAndCheckProfile = async () => {
      try {
        const storedUser = localStorage.getItem('user');
        if (!storedUser) {
          router.push('/auth/login');
          return;
        }

        const user = JSON.parse(storedUser);
        const token = localStorage.getItem('access_token');

        const response = await fetch(`/api/company-profile?userId=${user.id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        let data = null;
        let error = null;
        if (response.ok) {
          data = await response.json();
        }

        if (data && !error) {
          setHasCompanyProfile(true);
        } else {
          setHasCompanyProfile(false);
        }
      } catch (error) {
        setHasCompanyProfile(false);
      } finally {
        setLoading(false);
      }
    };

    fetchSessionAndCheckProfile();
  }, [router]);

  const filteredReports = reports.filter((item) =>
    (item.company_name || username || '').toLowerCase().includes(search.toLowerCase())
  );

  const handleViewClick = (id: string) => {
    router.push(`/scorecard/details?id=${id}`);
  };

  const getRiskLevel = (score: number) => {
    if (score <= 3) return { label: 'Low Risk', color: 'bg-[#34D3991A] text-[#34D399]' };
    if (score <= 6) return { label: 'Medium Risk', color: 'bg-[#FBBF241A] text-[#FBBF24]' };
    if (score <= 10) return { label: 'High Risk', color: 'bg-[#FF4C511A] text-[#FF4C51]' };
    return { label: 'Unknown Risk', color: 'bg-gray-200 text-muted' };
  };

  const formatDateShort = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="w-full max-w-full">
        <div className="bg-secondary rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <span className="ml-3 text-muted-light">Loading ...</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Responsive Card Component for Mobile
  const ReportCard = ({ item, index }: { item: any; index: number }) => {
    const riskLevel = getRiskLevel(Number(item?.compliance_score ?? 0));

    return (
      <div className="bg-secondary border border-[#E0E0E0] rounded-lg p-4 space-y-3 shadow-sm hover:shadow-md transition-shadow duration-200">
        <div className="flex justify-between items-start">
          <div className="flex-1 min-w-0">
            <h3 className="text-[14px] font-medium text-white truncate">{username}</h3>
            <p className="text-xs text-muted mt-1">{formatDateShort(item.timestamp)}</p>
          </div>
          <span
            className={`font-medium text-xs rounded-full px-2 py-1 whitespace-nowrap ml-2 ${riskLevel.color}`}
          >
            {riskLevel.label}
          </span>
        </div>
        <div className="flex justify-end">
          <Button
            leftImage={{
              src: '/images/scorecard/eye.svg',
              width: 13,
              height: 13,
            }}
            onClick={() => handleViewClick(item.id)}
            className="bg-secondary gap-2 text-black border border-gray-300 hover:bg-gray-50 transition-colors duration-200 text-[14px] px-3 py-2"
          >
            View
          </Button>
        </div>
      </div>
    );
  };

  return (
    <div className="w-full flex flex-1 flex-col bg-secondary rounded-xl overflow-hidden">
      {/* Header Section - Responsive */}
      <div className="px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
        <div className="flex flex-col space-y-4">
          {/* Title Section */}
          <div className="flex flex-col space-y-1">
            <h1 className="text-lg sm:text-xl font-bold text-white">Reports & Exports</h1>
            <p className="text-[14px] text-muted-light">Export your regulatory compliance data</p>
          </div>

          {/* Divider */}
          <div className="w-full h-px bg-gray-200"></div>

          {/* Action Bar - Responsive */}
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center space-y-3 sm:space-y-0">
            <div className="flex flex-col space-y-1">
              <h2 className="text-[14px] sm:text-base font-semibold text-white">
                Compliance Assessments
              </h2>
              <p className="text-[14px] text-muted">
                View your saved compliance assessment results.
              </p>
            </div>
            <div className="flex-shrink-0">
              <Button
                size="small"
                onClick={handleClick}
                className="w-full sm:w-auto justify-center sm:justify-start"
              >
                New Assessment
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Content Section - Responsive */}
      <div className="flex-1 px-4 sm:px-6 lg:px-8 pb-4 sm:pb-6">
        {filteredReports.length > 0 ? (
          <>
            {/* Desktop/Tablet Table View - Hidden on mobile */}
            <div className="hidden md:block">
              <div className="bg-secondary border border-[#E0E0E0] rounded-xl overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[600px]">
                    <thead className="bg-gray-50 border-b border-[#E0E0E0]">
                      <tr className="text-xs font-medium text-muted uppercase tracking-wide">
                        <th className="py-3 px-4 text-left">Name</th>
                        <th className="py-3 px-4 text-left">Risk Level</th>
                        <th className="py-3 px-4 text-left">Date & Time</th>
                        <th className="py-3 px-4 text-left">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {filteredReports.map((item, index) => {
                        const riskLevel = getRiskLevel(Number(item?.compliance_score ?? 0));
                        return (
                          <tr
                            key={item.id}
                            className={`hover:bg-gray-50 transition-colors duration-150 ${
                              index % 2 === 0 ? 'bg-secondary' : 'bg-gray-50/50'
                            }`}
                          >
                            <td className="px-4 py-4 text-[16px] text-white max-w-[200px] truncate font-medium">
                              {username}
                            </td>
                            <td className="px-4 py-4">
                              <span
                                className={`font-medium text-[16px] rounded-full px-3 py-1 ${riskLevel.color}`}
                              >
                                {riskLevel.label}
                              </span>
                            </td>
                            <td className="px-4 py-4 text-[16px] text-white whitespace-nowrap">
                              {item.timestamp ? formatDate(item.timestamp) : 'N/A'}
                            </td>
                            <td className="px-4 py-4">
                              <Button
                                leftImage={{
                                  src: '/images/scorecard/eye.svg',
                                  width: 13,
                                  height: 13,
                                }}
                                onClick={() => handleViewClick(item.id)}
                                className="bg-secondary gap-2 text-black border border-gray-300 hover:bg-gray-50 transition-colors duration-200 text-[16px]"
                              >
                                View
                              </Button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Mobile Card View - Visible only on mobile */}
            <div className="md:hidden space-y-3">
              {filteredReports.map((item, index) => (
                <ReportCard key={item.id} item={item} index={index} />
              ))}
            </div>
          </>
        ) : (
          /* Empty State - Responsive */
          <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <svg
                className="w-8 h-8 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            </div>
            <h3 className="text-[16px] font-medium text-white mb-1">No reports found</h3>
            <p className="text-[14px] text-muted mb-4">
              Get started by creating your first compliance assessment.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
