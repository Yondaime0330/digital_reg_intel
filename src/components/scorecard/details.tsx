'use client';

import { useEffect, useState } from 'react';
import { Loader2, ArrowLeft, CheckCircle, AlertTriangle, Info } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';

// Simple Markdown renderer component for better display
const MarkdownSection = ({ title, content }: { title: string; content: string | string[] }) => {
  if (!content) return null;

  const contentArray = Array.isArray(content) ? content : [content];

  return (
    <div className="mb-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-3">{title}</h3>
      <div className="space-y-2">
        {contentArray.map((item, index) => (
          <div key={index} className="text-gray-700 leading-relaxed">
            {item.split('\n').map((line, lineIndex) => {
              // Handle bullet points
              if (line.startsWith('- ') || line.startsWith('• ')) {
                return (
                  <li key={lineIndex} className="ml-4 list-disc">
                    {line.substring(2)}
                  </li>
                );
              }
              // Handle numbered items
              if (/^\d+\./.test(line)) {
                return (
                  <li key={lineIndex} className="ml-4 list-decimal">
                    {line.replace(/^\d+\.\s*/, '')}
                  </li>
                );
              }
              // Handle bold text
              const boldPattern = /\*\*(.*?)\*\*/g;
              const parts = line.split(boldPattern);
              return (
                <p key={lineIndex} className="mb-2">
                  {parts.map((part, partIndex) =>
                    partIndex % 2 === 1 ? (
                      <strong key={partIndex}>{part}</strong>
                    ) : (
                      <span key={partIndex}>{part}</span>
                    )
                  )}
                </p>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
};

export default function ComplianceReport() {
  const [loading, setLoading] = useState(true);
  const [report, setReport] = useState<any>(null);
  const [error, setError] = useState<string>('');
  const router = useRouter();
  const searchParams = useSearchParams();
  const reportId = searchParams.get('id');

  useEffect(() => {
    const fetchReport = async () => {
      setLoading(true);
      setError('');

      const storedUser = localStorage.getItem('user');
      if (!storedUser) {
        setError('Please log in to view this report');
        setLoading(false);
        return;
      }

      const user = JSON.parse(storedUser);
      const token = localStorage.getItem('access_token');

      if (!reportId) {
        setError('No report ID provided');
        setLoading(false);
        return;
      }

      try {
        // Fetch the specific report by ID with user authorization
        const response = await fetch(`/api/compliance-report/${reportId}?userId=${user.id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (response.ok) {
          const reportData = await response.json();
          setReport(reportData);
        } else {
          const errorData = await response.json();
          setError(errorData.error || 'Failed to fetch report');
        }
      } catch (error) {
        console.error('Error fetching report:', error);
        setError('An error occurred while fetching the report');
      }

      setLoading(false);
    };

    fetchReport();
  }, [reportId]);

  // Helper function to get risk level styling
  const getRiskLevelStyle = (level: string) => {
    switch (level?.toLowerCase()) {
      case 'high':
        return 'bg-red-100 text-red-800 border-red-300';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'low':
        return 'bg-green-100 text-green-800 border-green-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  // Helper function to get urgency level icon
  const getUrgencyIcon = (level: string) => {
    switch (level?.toLowerCase()) {
      case 'act now':
        return <AlertTriangle className="w-5 h-5 text-red-600" />;
      case 'plan ahead':
        return <Info className="w-5 h-5 text-yellow-600" />;
      default:
        return <CheckCircle className="w-5 h-5 text-green-600" />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {loading ? (
          <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Compliance Readiness Scorecard
            </h2>
            <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
              Analyzing regulatory requirements for your business...
            </p>
            <div className="flex flex-col items-center justify-center gap-4 py-12">
              <Loader2 className="h-12 w-12 animate-spin text-blue-600" />
              <p className="text-gray-600">Loading your compliance assessment...</p>
            </div>
          </div>
        ) : error ? (
          <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
            <div className="py-12">
              <AlertTriangle className="w-16 h-16 text-red-500 mx-auto mb-4" />
              <p className="text-xl text-red-600 mb-2">{error}</p>
              {reportId && <p className="text-sm text-gray-500">Report ID: {reportId}</p>}
            </div>
          </div>
        ) : report ? (
          <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
            {/* Header Section */}
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-8">
              <h1 className="text-3xl font-bold mb-2">Compliance Readiness Scorecard</h1>
              <p className="text-xl opacity-90">{report.company_name}</p>
              <div className="flex items-center gap-6 mt-6">
                {report.result?.compliance_score && (
                  <div className="flex items-center gap-2">
                    <span className="text-sm opacity-75">Compliance Score:</span>
                    <span className="text-2xl font-bold">{report.result.compliance_score}/10</span>
                  </div>
                )}
                {report.result?.risk_level && (
                  <div
                    className={`px-4 py-2 rounded-lg font-semibold ${getRiskLevelStyle(report.result.risk_level)}`}
                  >
                    {report.result.risk_level} Risk
                  </div>
                )}
                {report.result?.urgency_level && (
                  <div className="flex items-center gap-2">
                    {getUrgencyIcon(report.result.urgency_level)}
                    <span className="font-semibold">{report.result.urgency_level}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Main Content */}
            <div className="p-8">
              {/* Risk Summary */}
              {report.result?.risk_summary && (
                <div className="mb-8 p-6 bg-blue-50 rounded-xl border border-blue-200">
                  <h2 className="text-xl font-bold text-blue-900 mb-4 flex items-center gap-2">
                    <Info className="w-5 h-5" />
                    Executive Summary
                  </h2>
                  <MarkdownSection title="" content={report.result.risk_summary} />
                </div>
              )}

              {/* Key Regulatory Areas */}
              {report.result?.key_regulatory_areas_of_concern &&
                report.result.key_regulatory_areas_of_concern.length > 0 && (
                  <div className="mb-8">
                    <h2 className="text-2xl font-bold text-gray-900 mb-6">
                      Key Regulatory Areas of Concern
                    </h2>
                    <div className="grid gap-4">
                      {report.result.key_regulatory_areas_of_concern.map(
                        (area: any, index: number) => (
                          <div
                            key={index}
                            className="p-6 bg-gray-50 rounded-xl border border-gray-200 hover:shadow-md transition-shadow"
                          >
                            <div className="flex items-start gap-4">
                              <div className="flex-shrink-0">
                                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                                  <span className="text-blue-600 font-bold">{index + 1}</span>
                                </div>
                              </div>
                              <div className="flex-1">
                                <div className="mb-2">
                                  <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                                    {area.region}
                                  </span>
                                </div>
                                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                                  {area.area}
                                </h3>
                                <p className="text-gray-700 leading-relaxed">{area.content}</p>
                              </div>
                            </div>
                          </div>
                        )
                      )}
                    </div>
                  </div>
                )}

              {/* Recommended Actions */}
              {report.result?.recommended_actions &&
                report.result.recommended_actions.length > 0 && (
                  <div className="mb-8">
                    <h2 className="text-2xl font-bold text-gray-900 mb-6">Recommended Actions</h2>
                    <div className="bg-green-50 rounded-xl border border-green-200 p-6">
                      <MarkdownSection title="" content={report.result.recommended_actions} />
                    </div>
                  </div>
                )}

              {/* New Since Last Assessment */}
              {report.result?.new_since_last &&
                Object.values(report.result.new_since_last).some(
                  (v) => v && v !== 'First Assessment'
                ) && (
                  <div className="mb-8">
                    <h2 className="text-2xl font-bold text-gray-900 mb-6">
                      Changes Since Last Assessment
                    </h2>
                    <div className="bg-yellow-50 rounded-xl border border-yellow-200 p-6">
                      <div className="space-y-4">
                        {Object.entries(report.result.new_since_last).map(
                          ([key, value]: [string, any]) => {
                            if (value && value !== 'First Assessment') {
                              const formattedKey = key
                                .replace(/_/g, ' ')
                                .split(' ')
                                .map(
                                  (word) =>
                                    word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
                                )
                                .join(' ');

                              // If urgency_level contains markdown formatting, render it properly
                              if (key === 'urgency_level' && typeof value === 'string') {
                                return (
                                  <div key={key} className="mb-4">
                                    <h4 className="text-md font-semibold text-yellow-800 mb-2">
                                      {formattedKey}
                                    </h4>
                                    <MarkdownSection title="" content={value} />
                                  </div>
                                );
                              }

                              // For other fields, check if they contain markdown indicators
                              const hasMarkdown =
                                typeof value === 'string' &&
                                (value.includes('**') ||
                                  value.includes('- ') ||
                                  value.includes('\n'));

                              if (hasMarkdown) {
                                return (
                                  <div key={key} className="mb-4">
                                    <h4 className="text-md font-semibold text-yellow-800 mb-2">
                                      {formattedKey}
                                    </h4>
                                    <MarkdownSection title="" content={value} />
                                  </div>
                                );
                              }

                              // For simple text, use the original display
                              return (
                                <div key={key} className="mb-4">
                                  <h4 className="text-md font-semibold text-yellow-800 mb-2">
                                    {formattedKey}
                                  </h4>
                                  <p className="text-gray-700">{value}</p>
                                </div>
                              );
                            }
                            return null;
                          }
                        )}
                      </div>
                    </div>
                  </div>
                )}

              {/* Report Metadata */}
              <div className="mt-8 pt-6 border-t border-gray-200">
                <div className="flex justify-between items-center text-sm text-gray-500">
                  <span>Report ID: {report.id}</span>
                  <span>
                    Generated:{' '}
                    {new Date(report.created_at).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {/* Footer */}
        <div className="mt-8 flex justify-center">
          <button
            onClick={() => router.push('/scorecard')}
            className="flex items-center gap-3 px-6 py-3 bg-white rounded-xl shadow-md hover:shadow-lg transition-all duration-200 text-gray-700 hover:text-blue-600 font-medium"
          >
            <ArrowLeft className="w-5 h-5" />
            Return to Scorecard Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}
