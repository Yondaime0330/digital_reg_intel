'use client';
import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import Image from 'next/image';

import Button from '../ui/Button';
import { useRouter } from 'next/navigation';
import { formatDate } from 'date-fns';
import { useAuth } from '@/lib/context/User.context';

interface DRSRSummary {
  _id: string;
  company_name: string;
  record_id?: string;
  purpose: string;
  record_date: string;
  created_at: string;
  sector_variant?: string;
  section1_content?: any;
}

const STATUS_DOT: Record<string, string> = {
  Compliant: 'bg-green-500',
  'In Review': 'bg-yellow-500',
  'Action Required': 'bg-red-500',
  Pending: 'bg-yellow-500',
};

function DRSRDashboardCard({ userId, router }: { userId: string | null; router: any }) {
  const [drsrs, setDrsrs] = useState<DRSRSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);

  useEffect(() => {
    if (!userId) return;
    const fetchDRSRs = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem('access_token');
        const res = await fetch(`/api/drsr?userId=${userId}&limit=4`, { headers: { Authorization: `Bearer ${token}` } });
        if (res.ok) {
          const result = await res.json();
          setDrsrs(result.data || []);
          setTotalCount(result.pagination?.totalCount || 0);
        }
      } catch { /* ignore */ }
      finally { setLoading(false); }
    };
    fetchDRSRs();
  }, [userId]);

  const getRecordId = (d: DRSRSummary) => d.record_id || `DRSR-${new Date(d.created_at).getFullYear()}-${d._id.slice(-5).toUpperCase()}`;

  const getStatus = (d: DRSRSummary): string => {
    if (!d.section1_content) return 'Pending';
    const escalated = d.section1_content?.postureAtAGlance?.find((p: any) => p.status === 'ESCALATED');
    if (escalated) return 'Action Required';
    return 'Compliant';
  };

  const fmtDate = (d: string) => {
    try { return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); }
    catch { return d; }
  };

  const pendingCount = drsrs.filter(d => getStatus(d) === 'Pending' || getStatus(d) === 'In Review').length;
  const actionCount = drsrs.filter(d => getStatus(d) === 'Action Required').length;
  const activeCount = totalCount;

  return (
    <div className="bg-white rounded-[16px] p-6 shadow-sm border border-gray-100 flex flex-col justify-between">
      <div className='flex flex-col'>
        <div className="flex items-center gap-2 mb-1">
          <h2 className="text-[18px] font-bold text-gray-900">Digital Regulatory Supervision Record</h2>
          <span className="bg-blue-600 text-[#FFFFFF] text-[11px] font-bold px-2 py-0.5 rounded">DRSR</span>
        </div>
        <p className="text-[13px] text-gray-500 mb-4">Active supervision records and compliance status across monitored entities.</p>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-3 mb-5">
          <div className="bg-gray-50 rounded-xl p-3 text-center">
            <p className="text-[22px] font-bold text-blue-600">{loading ? '-' : activeCount}</p>
            <p className="text-[11px] text-gray-500 font-medium">Active Records</p>
          </div>
          <div className="bg-gray-50 rounded-xl p-3 text-center">
            <p className="text-[22px] font-bold text-yellow-600">{loading ? '-' : pendingCount}</p>
            <p className="text-[11px] text-gray-500 font-medium">Pending Review</p>
          </div>
          <div className="bg-gray-50 rounded-xl p-3 text-center">
            <p className="text-[22px] font-bold text-red-600">{loading ? '-' : actionCount}</p>
            <p className="text-[11px] text-gray-500 font-medium">Action Required</p>
          </div>
        </div>

        {/* Records table */}
        {loading ? (
          <div className="text-center py-6"><p className="text-gray-400 text-sm">Loading records...</p></div>
        ) : drsrs.length === 0 ? (
          <div className="text-center py-6">
            <p className="text-gray-400 text-sm mb-3">No DRSR records yet</p>
            <Button onClick={() => router.push('/drsr/create')} className="text-sm">Create your first DRSR</Button>
          </div>
        ) : (
          <>
            <table className="w-full text-left mb-3">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider pb-2">Entity / Matter</th>
                  <th className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider pb-2">Regulator</th>
                  <th className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider pb-2">Status</th>
                  <th className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider pb-2">Updated</th>
                </tr>
              </thead>
              <tbody>
                {drsrs.map((d) => {
                  const status = getStatus(d);
                  const dotColor = STATUS_DOT[status] || 'bg-gray-400';
                  return (
                    <tr key={d._id} className="border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors" onClick={() => router.push(`/drsr/${d._id}`)}>
                      <td className="py-2.5 pr-2">
                        <p className="text-[13px] font-medium text-gray-900 truncate max-w-[200px]">{d.company_name}</p>
                      </td>
                      <td className="py-2.5 pr-2">
                        <p className="text-[13px] text-gray-600">{d.sector_variant === 'ai' ? 'FTC / EU' : d.sector_variant === 'crypto' ? 'SEC / FinCEN' : d.sector_variant === 'baas' ? 'FDIC / FRB' : 'Multi'}</p>
                      </td>
                      <td className="py-2.5 pr-2">
                        <span className="flex items-center gap-1.5">
                          <span className={`w-2 h-2 rounded-full ${dotColor}`} />
                          <span className={`text-[13px] font-medium ${status === 'Compliant' ? 'text-green-700' : status === 'Action Required' ? 'text-red-700' : 'text-yellow-700'}`}>{status}</span>
                        </span>
                      </td>
                      <td className="py-2.5"><p className="text-[13px] text-gray-500">{fmtDate(d.record_date)}</p></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <p className="text-[12px] text-gray-400 mb-3">{Math.min(drsrs.length, 4)} of {totalCount} records shown</p>
          </>
        )}
      </div>

      <Button onClick={() => router.push('/drsr')} className="w-full">
        View all DRSR records →
      </Button>
    </div>
  );
}

export default function Dashboard() {
  const router = useRouter();
  const [userName, setUserName] = useState<string>('');
  const [userId, setUserId] = useState<string | null>(null);
  const [complianceScore, setComplianceScore] = useState(0);
  const [lastScorecardDate, setLastScorecardDate] = useState('No scorecard found');
  const [highRiskAreas, setHighRiskAreas] = useState(0);
  const [riskLevel, setRiskLevel] = useState('Unknown');
  const [complianceDataLoading, setComplianceDataLoading] = useState(false);
  const [complianceDataError, setComplianceDataError] = useState<string | null>(null);
  const [criticalUpdates, setCriticalUpdates] = useState<any[]>([]);
  const [loadingChanges, setLoadingChanges] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Mini feed state
  const [miniFeedUpdates, setMiniFeedUpdates] = useState<any[]>([]);
  const [loadingMiniFeed, setLoadingMiniFeed] = useState(false);
  const [miniFeedError, setMiniFeedError] = useState<string | null>(null);
  const [activeFilters, setActiveFilters] = useState<string[]>([]);

  // User alerts state
  const [userAlerts, setUserAlerts] = useState<any[]>([]);
  const [loadingAlerts, setLoadingAlerts] = useState(false);
  const [alertsError, setAlertsError] = useState<string | null>(null);

  // Recent activity state
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [loadingActivity, setLoadingActivity] = useState(false);
  const [activityError, setActivityError] = useState<string | null>(null);

  // Chatbot state
  const [chatbotQuery, setChatbotQuery] = useState('');
  const [chatbotResponse, setChatbotResponse] = useState('');
  const [chatbotSource, setChatbotSource] = useState('');
  const [loadingChatbot, setLoadingChatbot] = useState(false);
  const [chatbotError, setChatbotError] = useState<string | null>(null);
  const [isMultiline, setIsMultiline] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const { refreshUserProfile } = useAuth();

  const fetchComplianceScore = async (userId: string) => {
    try {
      setComplianceDataLoading(true);
      setComplianceDataError(null);
      const token = localStorage.getItem('access_token');

      const response = await fetch(`/api/dashboard/compliance-score?userId=${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        setComplianceScore(data.complianceScore * 10 || 0);
        setHighRiskAreas(data.highRiskAreas || 0);
        setLastScorecardDate(data.lastScorecardDate || 'No scorecard found');
        setRiskLevel(data.riskLevel || 'Unknown');
        setComplianceDataError(null);
      } else {
        const errorData = await response.json();
        setComplianceDataError(errorData.error || 'Failed to fetch compliance score');
        console.error('Error fetching compliance score:', errorData);
        // Keep default values on error
      }
    } catch (error) {
      console.error('Error fetching compliance score:', error);
      setComplianceDataError('Network error. Using default values.');
    } finally {
      setComplianceDataLoading(false);
    }
  };

  const fetchRecentChanges = async (userId: string) => {
    try {
      setLoadingChanges(true);
      setErrorMessage(null);
      const token = localStorage.getItem('access_token');
      const storedUser = localStorage.getItem('user');
      const user = storedUser ? JSON.parse(storedUser) : null;
      const lastLoginDate = user?.last_login || localStorage.getItem('lastLoginDate') || new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

      const response = await fetch(`/api/dashboard/recent-changes?userId=${userId}&lastLoginDate=${lastLoginDate}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        setCriticalUpdates(data.changes || []);
        setErrorMessage(null);
      } else {
        const errorData = await response.json();
        setErrorMessage(errorData.error || 'Failed to fetch recent changes');
        console.error('Error fetching recent changes:', errorData);
        // Fallback to mock data if API fails
        setCriticalUpdates([
          {
            title: "SEC custody rule finalized — impacts U.S. crypto exchanges",
            severity: "High",
            impact: "Effective Jan 2026",
            cta: "View in Feed"
          },
          {
            title: "EU AI Act implementation guidelines updated",
            severity: "Medium",
            impact: "Affects AI system classifications",
            cta: "Open in RegIntelX"
          }
        ]);
      }
    } catch (error) {
      console.error('Error fetching recent changes:', error);
      setErrorMessage('Network error. Showing sample data.');
      // Fallback to mock data
      setCriticalUpdates([
        {
          title: "SEC custody rule finalized — impacts U.S. crypto exchanges",
          severity: "High",
          impact: "Effective Jan 2026",
          cta: "View in Feed"
        },
        {
          title: "EU AI Act implementation guidelines updated",
          severity: "Medium",
          impact: "Affects AI system classifications",
          cta: "Open in RegIntelX"
        }
      ]);
    } finally {
      setLoadingChanges(false);
    }
  };

  const fetchMiniFeed = async (userId: string, filters: string[] = []) => {
    try {
      setLoadingMiniFeed(true);
      setMiniFeedError(null);
      const token = localStorage.getItem('access_token');
      const storedUser = localStorage.getItem('user');
      const user = storedUser ? JSON.parse(storedUser) : null;
      const lastLoginDate = user?.last_login || localStorage.getItem('lastLoginDate') || new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();


      const filtersParam = filters.length > 0 ? filters.join(',') : '';
      const response = await fetch(`/api/dashboard/mini-feed?userId=${userId}&lastLoginDate=${lastLoginDate}&filters=${filtersParam}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        setMiniFeedUpdates(data.updates || []);
        setMiniFeedError(null);
      } else {
        const errorData = await response.json();
        setMiniFeedError(errorData.error || 'Failed to fetch mini feed');
        console.error('Error fetching mini feed:', errorData);
        // Fallback to mock data if API fails
        setMiniFeedUpdates([
          { title: "New SEC guidance on crypto custody", region: "U.S.", category: "Crypto", isNew: true },
          { title: "EU MiCA regulation updates", region: "EU", category: "Crypto", isNew: true },
          { title: "AI Act compliance requirements", region: "EU", category: "AI", isNew: false },
          { title: "DeFi regulatory framework proposal", region: "U.S.", category: "DeFi", isNew: false },
          { title: "Blockchain data protection rules", region: "EU", category: "Crypto", isNew: false }
        ]);
      }
    } catch (error) {
      console.error('Error fetching mini feed:', error);
      setMiniFeedError('Network error. Showing sample data.');
      // Fallback to mock data
      setMiniFeedUpdates([
        { title: "New SEC guidance on crypto custody", region: "U.S.", category: "Crypto", isNew: true },
        { title: "EU MiCA regulation updates", region: "EU", category: "Crypto", isNew: true },
        { title: "AI Act compliance requirements", region: "EU", category: "AI", isNew: false },
        { title: "DeFi regulatory framework proposal", region: "U.S.", category: "DeFi", isNew: false },
        { title: "Blockchain data protection rules", region: "EU", category: "Crypto", isNew: false }
      ]);
    } finally {
      setLoadingMiniFeed(false);
    }
  };

  const fetchUserAlerts = async (userId: string) => {
    try {
      setLoadingAlerts(true);
      setAlertsError(null);
      const token = localStorage.getItem('access_token');

      const response = await fetch(`/api/dashboard/user-alerts?userId=${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        setUserAlerts(data.alerts || []);
        setAlertsError(null);
      } else {
        const errorData = await response.json();
        setAlertsError(errorData.error || 'Failed to fetch user alerts');
        console.error('Error fetching user alerts:', errorData);
        // Fallback to mock data if API fails
        setUserAlerts([
          { topic: "Crypto Regulations", frequency: "Daily", nextAlert: "Tomorrow 9:00 AM" },
          { topic: "AI Compliance", frequency: "Weekly", nextAlert: "Friday 2:00 PM" },
          { topic: "DeFi Updates", frequency: "Daily", nextAlert: "Today 6:00 PM" }
        ]);
      }
    } catch (error) {
      console.error('Error fetching user alerts:', error);
      setAlertsError('Network error. Showing sample data.');
      // Fallback to mock data
      setUserAlerts([
        { topic: "Crypto Regulations", frequency: "Daily", nextAlert: "Tomorrow 9:00 AM" },
        { topic: "AI Compliance", frequency: "Weekly", nextAlert: "Friday 2:00 PM" },
        { topic: "DeFi Updates", frequency: "Daily", nextAlert: "Today 6:00 PM" }
      ]);
    } finally {
      setLoadingAlerts(false);
    }
  };

  const fetchUserActivity = async (userId: string) => {
    try {
      setLoadingActivity(true);
      setActivityError(null);
      const token = localStorage.getItem('access_token');

      const response = await fetch(`/api/dashboard/user-activity?userId=${userId}&limit=5`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        setRecentActivity(data.activities || []);
        setActivityError(null);
      } else {
        const errorData = await response.json();
        setActivityError(errorData.error || 'Failed to fetch user activity');
        console.error('Error fetching user activity:', errorData);
        // Fallback to mock data if API fails
        setRecentActivity([
          { action: "Ran DigitalReg Scorecard", timestamp: "2 hours ago", link: "/scorecard" },
          { action: "Viewed SEC crypto updates", timestamp: "4 hours ago", link: "/regmonitor" },
          { action: "Asked about AI Act compliance", timestamp: "Yesterday", link: "/regintelx" },
          { action: "Saved DeFi regulation query", timestamp: "2 days ago", link: "/regintelx" },
          { action: "Updated alert preferences", timestamp: "3 days ago", link: "/profile-settings" }
        ]);
      }
    } catch (error) {
      console.error('Error fetching user activity:', error);
      setActivityError('Network error. Showing sample data.');
      // Fallback to mock data
      setRecentActivity([
        { action: "Ran DigitalReg Scorecard", timestamp: "2 hours ago", link: "/scorecard" },
        { action: "Viewed SEC crypto updates", timestamp: "4 hours ago", link: "/regmonitor" },
        { action: "Asked about AI Act compliance", timestamp: "Yesterday", link: "/regintelx" },
        { action: "Saved DeFi regulation query", timestamp: "2 days ago", link: "/regintelx" },
        { action: "Updated alert preferences", timestamp: "3 days ago", link: "/profile-settings" }
      ]);
    } finally {
      setLoadingActivity(false);
    }
  };

  const fetchChatbotResponse = async (query: string) => {
    if (!query.trim()) return;

    try {
      setLoadingChatbot(true);
      setChatbotError(null);

      const response = await fetch('https://api.digitalregintel.com/api/v1/assistant-simple', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: [
            {
              role: 'user',
              content: query
            }
          ]
        })
      });

      if (response.ok) {
        const data = await response.json();
        if (data.status === 'success') {
          setChatbotResponse(data.response);
          setChatbotSource('DigitalReg API');
        } else {
          setChatbotError('Failed to get response from DigitalReg API');
        }
      } else {
        setChatbotError('Failed to connect to DigitalReg API');
      }
    } catch (error) {
      console.error('Error fetching chatbot response:', error);
      setChatbotError('Network error. Please try again.');
    } finally {
      setLoadingChatbot(false);
    }
  };

  const handleFilterToggle = useCallback((filter: string) => {
    const newFilters = activeFilters.includes(filter)
      ? activeFilters.filter(f => f !== filter)
      : [...activeFilters, filter];

    setActiveFilters(newFilters);
    if (userId) {
      fetchMiniFeed(userId, newFilters);
    }
  }, [activeFilters, userId]);

  const handleChatbotSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    if (chatbotQuery.trim()) {
      fetchChatbotResponse(chatbotQuery);
    }
  }, [chatbotQuery]);

  const checkAndUpdateMultilineState = useCallback(() => {
    if (textareaRef.current) {
      const textarea = textareaRef.current;
      const value = textarea.value;

      // Reset height to get accurate scrollHeight
      textarea.style.height = 'auto';
      const scrollHeight = textarea.scrollHeight;

      // Check if text is empty or has no line breaks
      const hasLineBreaks = value.includes('\n');
      const isEmpty = !value.trim();

      // Calculate single line height more accurately
      // Single line height should be around 42px (based on our h-[42px] class)
      // Add a small buffer (5px) to account for any rounding differences
      const singleLineMaxHeight = 50; // 42px height + some buffer

      // Determine if multiline: either has line breaks OR scrollHeight exceeds single line max
      const isMulti = !isEmpty && (hasLineBreaks || scrollHeight > singleLineMaxHeight);

      setIsMultiline(isMulti);

      // Auto-resize textarea
      if (isMulti) {
        textarea.style.height = `${Math.min(scrollHeight, 200)}px`;
      } else {
        textarea.style.height = '42px';
      }
    }
  }, []);

  const handleTextareaChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setChatbotQuery(e.target.value);
    // Use requestAnimationFrame to ensure DOM is updated
    requestAnimationFrame(() => {
      checkAndUpdateMultilineState();
    });
  }, [checkAndUpdateMultilineState]);

  // Sync textarea height and multiline state when query changes
  useEffect(() => {
    // Use requestAnimationFrame to ensure DOM is updated after state change
    requestAnimationFrame(() => {
      checkAndUpdateMultilineState();
    });
  }, [chatbotQuery, checkAndUpdateMultilineState]);

  const handleSuggestedPrompt = useCallback((prompt: string) => {
    setChatbotQuery(prompt);
    fetchChatbotResponse(prompt);
  }, []);

  useEffect(() => {
    refreshUserProfile()
    const fetchUserData = async () => {
      try {
        const storedUser = localStorage.getItem('user');
        const session = storedUser ? { user: JSON.parse(storedUser) } : null;
        if (!session?.user?.id) {
          console.error('No user session found');
          return;
        }

        const userId = session.user.id;
        setUserId(userId);

        if (session.user?.username) {
          setUserName(session.user.username);
        }

        // Fetch compliance score, recent changes, mini feed, user alerts, and user activity for this user
        await Promise.all([
          fetchComplianceScore(userId),
          fetchRecentChanges(userId),
          fetchMiniFeed(userId),
          fetchUserAlerts(userId),
          fetchUserActivity(userId)
        ]);
      } catch (error) {
        console.error('Error in fetchUserData:', error);
      }
    };

    fetchUserData();
  }, []);

  // Debounced resize handler to prevent excessive re-renders
  useEffect(() => {
    let timeoutId: NodeJS.Timeout;

    const handleResize = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        // Force a minimal re-render only when necessary
        // This prevents the component from re-rendering on every resize event
      }, 150);
    };

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      clearTimeout(timeoutId);
    };
  }, []);

  // Memoized utility functions
  const getSeverityColor = useCallback((severity: string) => {
    switch (severity) {
      case 'High': return 'text-red-500 bg-red-100 dark:bg-red-900';
      case 'Medium': return 'text-yellow-500 bg-yellow-100 dark:bg-yellow-900';
      case 'Low': return 'text-green-500 bg-green-100 dark:bg-green-900';
      default: return 'text-gray-500 bg-gray-100 dark:bg-gray-900';
    }
  }, []);

  const getScoreColor = useCallback((score: number) => {
    if (score >= 80) return 'text-green-500';
    if (score >= 60) return 'text-yellow-500';
    return 'text-red-500';
  }, []);

  const getRiskLevelText = useCallback((riskLevel: string, highRiskAreas: number) => {
    const riskLevelLower = riskLevel.toLowerCase();

    if (riskLevelLower === 'high') {
      return `${highRiskAreas} high-risk areas detected`;
    } else if (riskLevelLower === 'moderate') {
      return `${highRiskAreas} moderate-risk areas detected`;
    } else if (riskLevelLower === 'low') {
      return `${highRiskAreas} low-risk areas detected`;
    } else {
      // Fallback to high-risk areas if risk level is unknown
      return `${highRiskAreas} risk areas detected`;
    }
  }, []);

  const formatString = useCallback((str: string) => {
    if (str.length > 100) {
      return str.substring(0, 100) + '...';
    }
    return str;
  }, []);

  // Memoized expensive calculations
  const scoreColor = useMemo(() => getScoreColor(complianceScore), [complianceScore, getScoreColor]);
  const strokeDasharray = useMemo(() => `${complianceScore * 2.51} 251`, [complianceScore]);
  const riskLevelText = useMemo(() => getRiskLevelText(riskLevel, highRiskAreas), [riskLevel, highRiskAreas, getRiskLevelText]);

  // Memoized suggested prompts data
  const suggestedPrompts = useMemo(() => [
    'Latest SEC crypto changes?',
    'Does the AI Act apply to DeFi?',
    'EU MiCA compliance requirements?'
  ], []);

  return (
    <section className="max-w-[1440px] mx-auto px-6 py-[70px] lg:py-[3%]">
      {/* Top Row - Hero Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* DigitalReg GPT Quick Query */}
        <div className="bg-secondary dark:bg-gray-800 rounded-[16px] p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div>
                <h2 className="text-[20px] font-bold text-white">DigitalReg GPT - Quick Query</h2>
                <p className="text-[16px] text-white mt-1">Instant regulatory insight from verified U.S. & EU sources.</p>
              </div>
            </div>
          </div>

          {/* Enhanced input form */}
          <form onSubmit={handleChatbotSubmit} className="mb-6">
            <div className={`flex gap-3 transition-all duration-300 ${isMultiline ? 'items-end' : 'items-center'}`}>
              <div className="relative flex-1">
                {/* Search icon - centered for single line, bottom for multiline */}
                <div className={`absolute mb-[6px] left-4 pointer-events-none transition-all duration-300 ${isMultiline ? 'bottom-3' : 'inset-y-0 flex items-center'}`}>
                  <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>



                <textarea
                  ref={textareaRef}
                  placeholder="Ask a regulatory question…"
                  value={chatbotQuery}
                  onChange={handleTextareaChange}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      if (chatbotQuery.trim()) {
                        fetchChatbotResponse(chatbotQuery);
                      }
                    }
                  }}
                  rows={1}
                  className={`w-full text-white placeholder-slate-400 rounded-xl border border-slate-600/50 dark:border-gray-600/50 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition-all duration-300 resize-none overflow-hidden ${isMultiline
                    ? 'pl-12 pr-12 py-3 min-h-[60px]'
                    : 'pl-12 pr-12 py-[8px] h-[42px] leading-[26px]'
                    }`}
                  style={{
                    minHeight: isMultiline ? '60px' : '42px',
                    maxHeight: '200px'
                  }}
                  disabled={loadingChatbot}
                />
              </div>
            </div>
          </form>

          {/* Enhanced error message */}
          {chatbotError && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 mb-6 ">
              <div className="flex items-center gap-3">
                <div className="w-5 h-5 bg-red-500 rounded-full flex items-center justify-center">
                  <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                </div>
                <p className="text-red-300 text-sm font-medium">{chatbotError}</p>
              </div>
            </div>
          )}

          {/* Enhanced response area */}
          {loadingChatbot ? (
            <div className="rounded-xl p-6 mb-6  border border-slate-600/30 dark:border-gray-600/30">
              <div className="flex items-center gap-4">
                <div className="relative">
                  <div className="w-8 h-8 rounded-full flex items-center justify-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                  </div>
                  <div className="absolute -inset-1   rounded-full opacity-20 animate-pulse"></div>
                </div>
                <div>
                  <p className="text-white font-medium">Analyzing your question...</p>
                  <p className="text-slate-400 text-sm">Searching regulatory databases</p>
                </div>
              </div>
            </div>
          ) : chatbotResponse && (
            <div className="rounded-xl p-6 mb-6  border border-slate-600/30 dark:border-gray-600/30">
              <div className="flex items-start gap-4">
                <div className="w-8 h-8 bg-gradient-to-r from-green-500 to-emerald-600 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                  <svg className="w-4 h-4 text-[#FFFFFF]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="flex-1">
                  <p className="text-white text-base leading-relaxed mb-3">{chatbotResponse}</p>
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>Source: {chatbotSource}</span>
                  </div>
                </div>
              </div>
            </div>
          )}


          {/* Enhanced CTA button */}
          <span className='text-[#295fd8] bold cursor-pointer hover:underline' onClick={() => {
            const question = chatbotQuery.trim();
            if (question) {
              // Pass the question as a URL parameter
              router.push(`/regintelx?question=${encodeURIComponent(question)}`);
            } else {
              router.push('/regintelx');
            }
          }}>View full analysis in DigitalReg GPT →</span>
        </div>

        {/* DigitalReg Compliance Score Snapshot */}
        <div className="bg-secondary dark:bg-gray-800 rounded-[16px] p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-[18px] font-bold text-white">Compliance Readiness Snapshot</h2>
              <p className="text-[16px] text-white mt-1">Your Compliance Readiness Score</p>
            </div>
          </div>

          {complianceDataError && (
            <div className="bg-yellow-100 dark:bg-yellow-900 border border-yellow-300 dark:border-yellow-700 rounded-lg p-3 mb-4">
              <p className="text-yellow-800 dark:text-yellow-200 text-sm">{complianceDataError}</p>
            </div>
          )}

          <div className='flex flex-1 flex-col justify-center items-center'>
            {complianceDataLoading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
                <p className="text-gray-300">Loading compliance score...</p>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-center mb-4">
                  <div className="relative w-32 h-32">
                    <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 100 100">
                      <circle
                        cx="50"
                        cy="50"
                        r="40"
                        stroke="rgb(243 247 251)"
                        strokeWidth="8"
                        fill="none"
                        className="text-gray-700 dark:text-gray-600"
                      />
                      <circle
                        cx="50"
                        cy="50"
                        r="40"
                        stroke="currentColor"
                        strokeWidth="8"
                        fill="none"
                        strokeDasharray={strokeDasharray}
                        className={scoreColor}
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className={`text-2xl font-bold ${scoreColor}`}>
                        {complianceScore}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <p className="text-[16px] text-white">{riskLevelText}</p>
                  </div>
                  <p className="text-[16px] text-gray-300 mb-4">Last updated: {lastScorecardDate}</p>
                </div>
                <Button onClick={() => router.push('/scorecard')} className="w-full rounded-[8px]">
                  {complianceScore === 0 && highRiskAreas === 0 ? 'Create your first Scorecard' : 'View full Scorecard'}
                </Button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Middle Row - Interactive Modules */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">

        {/* Digital Regulatory Supervision Record */}
        <DRSRDashboardCard userId={userId} router={router} />

        {/* Recent Activity */}
        <div className="bg-secondary dark:bg-gray-800 rounded-[16px] p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[20px] font-bold text-white">Recent Activity</h2>
            {/* <Button
              size="small"
              className="text-[12px] py-2 px-3"
              onClick={() => userId && fetchUserActivity(userId)}
              disabled={loadingActivity}
            >
              {loadingActivity ? 'Refreshing...' : 'Refresh'}
            </Button> */}
          </div>

          {activityError && (
            <div className="bg-yellow-100 dark:bg-yellow-900 border border-yellow-300 dark:border-yellow-700 rounded-lg p-3 mb-4">
              <p className="text-yellow-800 dark:text-yellow-200 text-sm">{activityError}</p>
            </div>
          )}

          <div className="space-y-3 mb-4">
            {loadingActivity ? (
              <div className="text-center py-4">
                <p className="text-gray-300">Loading recent activity...</p>
              </div>
            ) : recentActivity.length === 0 ? (
              <div className="text-center py-4">
                <p className="text-gray-300">No recent activity found. Start by running a scorecard or asking a question!</p>
              </div>
            ) : (
              recentActivity.map((activity, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 border border-gray-200 rounded-xl cursor-pointer transition-colors"
                  onClick={() => {
                    if (activity.link) {
                      router.push(activity.link);
                    }
                  }}
                >
                  <div className="flex-1">
                    <p className="text-[16px] text-white  cursor-pointer" title={activity.action || activity.title}>{formatString(activity.action || activity.title)}</p>
                    <p className="text-[13px] text-gray-300  cursor-pointer">{activity.timestamp}</p>
                  </div>
                  <span className="text-[13px] text-blue-400 hover:text-blue-300  cursor-pointer">→</span>
                </div>
              ))
            )}
          </div>
          <Button onClick={() => router.push('/regintelx')} className="w-full">
            View all activity
          </Button>
        </div>
      </div>

      {/* Bottom Row - Personalization & Continuity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* DigitalReg Monitor Preview */}
        <div className="bg-secondary dark:bg-gray-800 rounded-[16px] p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div>
                <h2 className="text-[20px] font-bold text-white">DigitalReg Monitor Preview</h2>
                <p className="text-[14px] text-gray-400 mt-1">Latest regulatory updates across AI, Crypto, Blockchain, and DeFi.</p>
              </div>
            </div>
            {/* <Button
              size="small"
              className="text-[12px] py-2 px-3"
              onClick={() => userId && fetchMiniFeed(userId, activeFilters)}
              disabled={loadingMiniFeed}
            >
              {loadingMiniFeed ? 'Refreshing...' : 'Refresh'}
            </Button> */}
          </div>

          {/* Filter chips */}
          <div className="flex flex-wrap gap-2 mb-4">
            {['U.S.', 'EU', 'AI', 'Crypto', 'DeFi'].map((filter) => (
              <button
                key={filter}
                onClick={() => handleFilterToggle(filter)}
                className={`px-3 py-1 text-sm rounded-full transition-colors ${activeFilters.includes(filter)
                  ? 'bg-blue-500 text-[#FFFFFF]'
                  : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
                  }`}
              >
                {filter}
              </button>
            ))}
          </div>

          {/* Error message */}
          {miniFeedError && (
            <div className="bg-yellow-100 dark:bg-yellow-900 border border-yellow-300 dark:border-yellow-700 rounded-lg p-3 mb-4">
              <p className="text-yellow-800 dark:text-yellow-200 text-sm">{miniFeedError}</p>
            </div>
          )}

          {/* Mini feed */}
          <div className="space-y-3 mb-4">
            {loadingMiniFeed ? (
              <div className="text-center py-4">
                <p className="text-gray-300">Loading updates...</p>
              </div>
            ) : miniFeedUpdates.length === 0 ? (
              <div className="text-center py-4">
                <p className="text-gray-300">No updates found for the selected filters.</p>
              </div>
            ) : (
              miniFeedUpdates.map((update, index) => {
                const severityColor = getSeverityColor(update.severity);

                const updateDate = update.updated_at
                  ? formatDate(new Date(update.updated_at), 'MMM d, yyyy')
                  : update.effectiveDate
                    ? formatDate(new Date(update.effectiveDate), 'MMM d, yyyy')
                    : 'N/A';

                const agencyName = update.agencies && Array.isArray(update.agencies) && update.agencies.length > 0
                  ? update.agencies[0]
                  : update.source || 'N/A';

                return (
                  <div
                    key={index}
                    onClick={() => router.push(`/regmonitor/details?id=${update.id}`)}
                    className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 rounded-xl cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                  >
                    <div className="flex-1">
                      {/* Severity badge and date */}
                      <div className="flex items-center gap-2 mb-2">
                        <span className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${severityColor}`}>
                          {update.severity || 'Low'}
                        </span>
                        <span className="text-gray-400 dark:text-gray-400">•</span>
                        <span className="text-[12px] text-gray-500 dark:text-gray-400">{updateDate}</span>
                      </div>

                      {/* Headline */}
                      <p className="text-[16px] font-bold text-gray-900 dark:text-white mb-2" title={update.title}>
                        {formatString(update.title)}
                      </p>

                      {/* Agency and tags */}
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[13px] text-gray-600 dark:text-gray-300">{agencyName}</span>
                        <span className="text-gray-400 dark:text-gray-400">•</span>
                        <div className="flex items-center gap-1 flex-wrap">
                          {update?.keywords && update.keywords.length > 0 ? (
                            update.keywords.slice(0, 2).map((keyword: string, idx: number) => (
                              <span
                                key={idx}
                                className="px-2 py-0.5 text-center rounded-full bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300 text-[11px] whitespace-nowrap"
                              >
                                {keyword}
                              </span>
                            ))
                          ) : update.region ? (
                            <span className="px-2 py-0.5 text-center rounded-full bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300 text-[11px] whitespace-nowrap">
                              {update.region}
                            </span>
                          ) : null}
                        </div>
                      </div>
                    </div>

                    {/* Right arrow icon */}
                    <div className="ml-4 flex-shrink-0">
                      <svg className="w-5 h-5 text-gray-400 dark:text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="flex justify-end">
            <Button onClick={() => router.push('/regmonitor')} className="rounded-[8px]">
              View Full Feed →
            </Button>
          </div>
        </div>


        {/* Today's Critical Updates */}
        <div className="bg-secondary dark:bg-gray-800 rounded-[16px] p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-[20px] font-bold text-white">Today's Critical Updates</h2>
              <p className="text-[16px] text-white mt-1">What Changed — and Why It Matters</p>
              <p className="text-[14px] text-gray-400 mt-1">Daily high-impact regulatory moves across U.S. and EU agencies. Each update is tagged by risk level (High, Medium, Low) so you know what deserves immediate attention.</p>
            </div>
            {/* <Button
              size="small"
              className="text-[12px] py-2 px-3"
              onClick={() => userId && fetchRecentChanges(userId)}
              disabled={loadingChanges}
            >
              {loadingChanges ? 'Refreshing...' : 'Refresh'}
            </Button> */}
          </div>
          <div className="space-y-4">
            {errorMessage && (
              <div className="bg-yellow-100 dark:bg-yellow-900 border border-yellow-300 dark:border-yellow-700 rounded-lg p-3 mb-4">
                <p className="text-yellow-800 dark:text-yellow-200 text-sm">{errorMessage}</p>
              </div>
            )}
            {loadingChanges ? (
              <div className="text-center py-4">
                <p className="text-gray-300">Loading recent changes...</p>
              </div>
            ) : criticalUpdates.length === 0 ? (
              <div className="text-center py-4">
                <p className="text-gray-300">No recent changes since your last login.</p>
              </div>
            ) : (
              criticalUpdates.map((update, index) => (
                <div key={index} className="border border-gray-200 rounded-xl cursor-pointer p-3" onClick={() => router.push('/regmonitor/details?id=' + update.id)}>
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="text-[16px] font-semibold text-white flex-1 cursor-pointer" title={update.title}>{formatString(update.title)}</h3>
                  </div>
                  {/* <p className="text-[14px] text-gray-300 mb-3">{update.impact}</p> */}
                  <div className='flex justify-between items-center'>
                    <span className={`px-2 py-1 rounded-full text-[13px] font-medium ${getSeverityColor(update.severity)}`}>
                      {update.severity}
                    </span>
                    <p className="text-[14px] text-gray-300 mb-3 italic">Effective {formatDate(update.updated_at, 'MMM d, yyyy')}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

    </section>
  );
}
