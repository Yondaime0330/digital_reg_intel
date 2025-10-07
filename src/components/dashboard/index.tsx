'use client';
import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';

import Button from '../ui/Button';
import NotificationBadge from '../common/NotificationBadge';
import { useRouter } from 'next/navigation';
import { formatDate } from 'date-fns';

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
          { action: "Ran compliance scorecard", timestamp: "2 hours ago", link: "/scorecard" },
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
        { action: "Ran compliance scorecard", timestamp: "2 hours ago", link: "/scorecard" },
        { action: "Viewed SEC crypto updates", timestamp: "4 hours ago", link: "/regmonitor" },
        { action: "Asked about AI Act compliance", timestamp: "Yesterday", link: "/regintelx" },
        { action: "Saved DeFi regulation query", timestamp: "2 days ago", link: "/regintelx" },
        { action: "Updated alert preferences", timestamp: "3 days ago", link: "/profile-settings" }
      ]);
    } finally {
      setLoadingActivity(false);
    }
  };

  const handleFilterToggle = (filter: string) => {
    const newFilters = activeFilters.includes(filter)
      ? activeFilters.filter(f => f !== filter)
      : [...activeFilters, filter];

    setActiveFilters(newFilters);
    if (userId) {
      fetchMiniFeed(userId, newFilters);
    }
  };

  useEffect(() => {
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

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'High': return 'text-red-500 bg-red-100 dark:bg-red-900';
      case 'Medium': return 'text-yellow-500 bg-yellow-100 dark:bg-yellow-900';
      case 'Low': return 'text-green-500 bg-green-100 dark:bg-green-900';
      default: return 'text-gray-500 bg-gray-100 dark:bg-gray-900';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-500';
    if (score >= 60) return 'text-yellow-500';
    return 'text-red-500';
  };

  const getRiskLevelText = (riskLevel: string, highRiskAreas: number) => {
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
  };

  const formatString = (str: string) => {
    if (str.length > 100) {
      return str.substring(0, 100) + '...';
    }
    return str;
  }
  return (
    <section className="max-w-[1440px] mx-auto px-6 py-[70px] lg:py-[3%]">
      {/* Page Title */}
      <div className="mb-8">
        <h1 className="text-[30px] font-semibold text-white mb-2">
          Hey {userName || 'User'} - here's what's happening with your activities today
        </h1>
      </div>

      {/* Top Row - Hero Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Today's Critical Updates */}
        <div className="bg-secondary dark:bg-gray-800 rounded-[16px] p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[20px] font-bold text-white">Today's Critical Updates</h2>
            <Button
              size="small"
              className="text-[12px] py-2 px-3"
              onClick={() => userId && fetchRecentChanges(userId)}
              disabled={loadingChanges}
            >
              {loadingChanges ? 'Refreshing...' : 'Refresh'}
            </Button>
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
                <div key={index} className="border border-gray-200 rounded-xl p-3">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="text-[16px] font-semibold text-white flex-1 cursor-pointer" title={update.title}>{formatString(update.title)}</h3>
                    <span className={`px-2 py-1 rounded-full text-[13px] font-medium ${getSeverityColor(update.severity)}`}>
                      {update.severity}
                    </span>
                  </div>
                  {/* <p className="text-[14px] text-gray-300 mb-3">{update.impact}</p> */}
                  <p className="text-[14px] text-gray-300 mb-3 italic">Effective {formatDate(update.updated_at, 'MMM d, yyyy')}</p>
                  <div className="flex gap-2">
                    <Button size="small"
                      className='text-[13px] py-3'
                      onClick={() => router.push('/regmonitor')}>
                      View in Feed
                    </Button>
                    <Button size="small"
                      className='text-[13px] py-3 bg-gray-600 hover:bg-gray-700'
                      onClick={() => router.push('/regintelx')}>
                      Open in RegIntelX
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* DigitalReg Compliance Score Snapshot */}
        <div className="bg-secondary dark:bg-gray-800 rounded-[16px] p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[20px] font-bold text-white">DigitalReg Compliance Score Snapshot</h2>
            <Button
              size="small"
              className="text-[12px] py-2 px-3"
              onClick={() => userId && fetchComplianceScore(userId)}
              disabled={complianceDataLoading}
            >
              {complianceDataLoading ? 'Refreshing...' : 'Refresh'}
            </Button>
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
                        strokeDasharray={`${complianceScore * 2.51} 251`}
                        className={getScoreColor(complianceScore)}
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className={`text-2xl font-bold ${getScoreColor(complianceScore)}`}>
                        {complianceScore}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <p className="text-[16px] text-white">{getRiskLevelText(riskLevel, highRiskAreas)}</p>
                  </div>
                  <p className="text-[16px] text-gray-300 mb-4">Date of last Scorecard: {lastScorecardDate}</p>
                  <Button onClick={() => router.push('/scorecard')} className="w-full">
                    {complianceScore === 0 && highRiskAreas === 0 ? 'Create your first Scorecard' : 'View full Scorecard'}
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Middle Row - Interactive Modules */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* DigitalReg Monitor Preview */}
        <div className="bg-secondary dark:bg-gray-800 rounded-[16px] p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <h2 className="text-[20px] font-bold text-white">DigitalReg Monitor Preview</h2>
              <NotificationBadge
                count={miniFeedUpdates.filter(update => update.isNew).length}
                className="ml-2"
              />
            </div>
            <Button
              size="small"
              className="text-[12px] py-2 px-3"
              onClick={() => userId && fetchMiniFeed(userId, activeFilters)}
              disabled={loadingMiniFeed}
            >
              {loadingMiniFeed ? 'Refreshing...' : 'Refresh'}
            </Button>
          </div>

          {/* Filter chips */}
          <div className="flex flex-wrap gap-2 mb-4">
            {['U.S.', 'EU', 'AI', 'Crypto', 'DeFi'].map((filter) => (
              <button
                key={filter}
                onClick={() => handleFilterToggle(filter)}
                className={`px-3 py-1 text-sm rounded-full transition-colors border ${activeFilters.includes(filter)
                  ? 'bg-blue-500 text-[#FFFFFF]'
                  : 'hover:bg-gray-500 hover:text-[#FFFFFF] '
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
              miniFeedUpdates.map((update, index) => (
                <div
                  key={index}
                  onClick={() => router.push(`/regmonitor/details?id=${update.id}`)}
                  className={`flex items-center justify-between p-3 border rounded-xl ${update.isNew ? 'border-green-400 bg-green-50 dark:bg-green-900/20' : 'border-gray-200'
                    }`
                  }
                >
                  <div className="flex-1">
                    <p className="text-[16px] text-white cursor-pointer" title={update.title}>{formatString(update.title)}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[13px] text-gray-300">{update.region}</span>
                      <span className="text-[13px] text-gray-300">•</span>
                      <span className="text-[13px] text-gray-300">{
                        update.keywords.map((_it: string, idx: number) => (
                          <span
                            key={idx}
                            className="px-[6px] py-[2px] ml-[2px] text-center rounded-full bg-[#28C76F1A] text-[#28C76F]"
                          >
                            {_it}
                          </span>
                        ))
                      }</span>
                      {update.isNew && (
                        <span className="text-[13px] text-green-400 font-medium">NEW</span>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          <Button onClick={() => router.push('/regmonitor')} className="w-full">
            View full Feed
          </Button>
        </div>

        {/* DigitalReg GPT Quick Query */}
        <div className="bg-secondary dark:bg-gray-800 rounded-[16px] p-6">
          <h2 className="text-[20px] font-bold text-white mb-4">DigitalReg GPT Quick Query</h2>

          <div className="mb-4">
            <input
              type="text"
              placeholder="Ask a regulatory question…"
              className="w-full p-3 dark:bg-gray-600 text-white rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none"
            />
          </div>

          {/* Preview answer */}
          <div className="dark:bg-gray-600 rounded-lg p-4 mb-4">
            <p className="text-[16px] text-white mb-2">
              The SEC's new custody rule requires crypto exchanges to implement enhanced security measures for customer assets...
            </p>
            <p className="text-[13px] text-gray-300">Source: SEC Release No. 34-98765</p>
          </div>


          {/* Suggested prompts */}
          <div className="space-y-2">
            <p className="text-[16px] text-gray-300">Suggested prompts:</p>
            <div className="space-y-1">
              <p className="text-[13px] text-gray-400">• Latest SEC crypto changes?</p>
              <p className="text-[13px] text-gray-400">• Does the AI Act apply to DeFi?</p>
              <p className="text-[13px] text-gray-400">• EU MiCA compliance requirements?</p>
            </div>
          </div>
          <Button onClick={() => router.push('/regintelx')} className="w-full mb-4">
            View full analysis in RegIntelX
          </Button>
        </div>
      </div>

      {/* Bottom Row - Personalization & Continuity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Your Alerts */}
        <div className="bg-secondary dark:bg-gray-800 rounded-[16px] p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[20px] font-bold text-white">Your Alerts</h2>
            <Button
              size="small"
              className="text-[12px] py-2 px-3"
              onClick={() => userId && fetchUserAlerts(userId)}
              disabled={loadingAlerts}
            >
              {loadingAlerts ? 'Refreshing...' : 'Refresh'}
            </Button>
          </div>

          {alertsError && (
            <div className="bg-yellow-100 dark:bg-yellow-900 border border-yellow-300 dark:border-yellow-700 rounded-lg p-3 mb-4">
              <p className="text-yellow-800 dark:text-yellow-200 text-sm">{alertsError}</p>
            </div>
          )}

          <div className="space-y-3 mb-4">
            {loadingAlerts ? (
              <div className="text-center py-4">
                <p className="text-gray-300">Loading alerts...</p>
              </div>
            ) : userAlerts.length === 0 ? (
              <div className="text-center py-4">
                <p className="text-gray-300">No alerts configured. Set up your preferences to get started.</p>
              </div>
            ) : (
              userAlerts.map((alert, index) => (
                <div key={index} className={`flex items-center justify-between p-3 border rounded-xl ${alert.isNew ? 'border-green-400 bg-green-50 dark:bg-green-900/20' : 'border-gray-200'
                  }`}>
                  <div>
                    <p className="text-[16px] text-white font-medium">{alert.topic}</p>
                    <p className="text-[13px] text-gray-300">{alert.frequency} • {alert.nextAlert}</p>
                    {alert.isNew && (
                      <span className="text-[13px] text-green-400 font-medium">NEW</span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
          <Button onClick={() => router.push('/profile-settings')} className="w-full">
            Edit Preferences
          </Button>
        </div>

        {/* Recent Activity */}
        <div className="bg-secondary dark:bg-gray-800 rounded-[16px] p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[20px] font-bold text-white">Recent Activity</h2>
            <Button
              size="small"
              className="text-[12px] py-2 px-3"
              onClick={() => userId && fetchUserActivity(userId)}
              disabled={loadingActivity}
            >
              {loadingActivity ? 'Refreshing...' : 'Refresh'}
            </Button>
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
    </section>
  );
}
