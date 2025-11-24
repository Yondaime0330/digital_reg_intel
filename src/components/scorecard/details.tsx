'use client';

import { useEffect, useState } from 'react';
import { Loader2, ArrowLeft, CheckCircle, AlertTriangle, Info } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { logScorecardViewActivity } from '@/lib/activity-logger';

// Simple Markdown renderer component for better display
const MarkdownSection = ({ title, content }: { title: string; content: string | string[] }) => {
  if (!content) return null;

  const contentArray = Array.isArray(content) ? content : [content];

  // Helper function to split text into sentences
  const splitIntoSentences = (text: string): string[] => {
    // First, split by newlines if they exist
    if (text.includes('\n')) {
      return text.split('\n').filter(line => line.trim().length > 0);
    }
    
    // Split by sentence endings (period, exclamation, question mark followed by space and capital letter, or end of string)
    const sentenceEndings = /([.!?])\s+(?=[A-Z])|([.!?])(?=\s*$)/g;
    const sentences: string[] = [];
    let lastIndex = 0;
    let match;
    
    while ((match = sentenceEndings.exec(text)) !== null) {
      const sentence = text.substring(lastIndex, match.index + match[0].length).trim();
      if (sentence) {
        sentences.push(sentence);
      }
      lastIndex = match.index + match[0].length;
    }
    
    // Add remaining text
    const remaining = text.substring(lastIndex).trim();
    if (remaining) {
      sentences.push(remaining);
    }
    
    // If no sentence endings found, return the original text
    return sentences.length > 0 ? sentences : [text];
  };

  return (
    <div className="mb-6">
      {title && <h3 className="text-xl font-semibold text-gray-800 mb-3">{title}</h3>}
      <div className="space-y-2">
        {contentArray.map((item, index) => {
          const lines = splitIntoSentences(item);
          return (
            <div key={index} className="text-base text-gray-700 leading-relaxed">
              {lines.map((line, lineIndex) => {
                const trimmedLine = line.trim();
                if (!trimmedLine) return null;
                
                // Handle bullet points
                if (trimmedLine.startsWith('- ') || trimmedLine.startsWith('• ')) {
                  return (
                    <li key={lineIndex} className="ml-4 list-disc text-base text-gray-700 mb-2">
                      {trimmedLine.substring(2)}
                    </li>
                  );
                }
                // Handle numbered items
                if (/^\d+\./.test(trimmedLine)) {
                  return (
                    <li key={lineIndex} className="ml-4 list-decimal text-base text-gray-700 mb-2">
                      {trimmedLine.replace(/^\d+\.\s*/, '')}
                    </li>
                  );
                }
                // Handle bold text and render as paragraph with text-justify
                const boldPattern = /\*\*(.*?)\*\*/g;
                const parts = trimmedLine.split(boldPattern);
                return (
                  <p key={lineIndex} className="mb-3 text-base text-gray-700 leading-relaxed text-justify">
                    {parts.map((part, partIndex) =>
                      partIndex % 2 === 1 ? (
                        <strong key={partIndex} className="text-gray-900 font-semibold">
                          {part}
                        </strong>
                      ) : (
                        <span key={partIndex} className="text-[12px] sm:text-[13px] md:text-[16px]">{part}</span>
                      )
                    )}
                  </p>
                );
              })}
            </div>
          );
        })}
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
  const from = searchParams.get('from');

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
          // Log scorecard view activity
          if (reportData && reportData.company_name) {
            await logScorecardViewActivity(user.id, reportId, reportData.company_name);
          }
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
        return 'bg-red-50 text-red-600 border-red-200';
      case 'medium':
        return 'bg-yellow-50 text-yellow-600 border-yellow-200';
      case 'low':
        return 'bg-green-50 text-green-600 border-green-200';
      default:
        return 'bg-gray-50 text-gray-600 border-gray-200';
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
    <section className="w-full flex flex-col px-6 gap-[24px] max-w-[1440px] mx-auto py-[70px] lg:py-[20px] bg-gradient-to-b from-gray-50 to-white min-h-screen">
      {/* Page Title */}
      <div className="flex flex-col gap-[4px]">
        <h1 className="text-2xl font-semibold text-left text-gray-900">
          Compliance Readiness Report
        </h1>
        <p className="text-lg text-gray-600">
          View your detailed compliance assessment results
        </p>
      </div>
      {loading ? (
        <div className="bg-white rounded-xl shadow-lg p-8 text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Compliance Readiness Scorecard</h2>
          <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
            Analyzing regulatory requirements for your business...
          </p>
          <div className="flex flex-col items-center justify-center gap-4 py-12">
            <Loader2 className="h-12 w-12 animate-spin text-blue-600" />
            <p className="text-lg text-gray-600">Loading your compliance assessment...</p>
          </div>
        </div>
      ) : error ? (
        <div className="bg-white rounded-xl shadow-lg p-8 text-center">
          <div className="py-12">
            <AlertTriangle className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <p className="text-2xl text-red-600 mb-2">{error}</p>
            {reportId && <p className="text-base text-gray-500">Report ID: {reportId}</p>}
          </div>
        </div>
      ) : report ? (
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          {/* Header Section */}
          <div className="bg-gradient-to-r from-[#295FD8]/10 to-[#3FB1EA]/10 border-b border-[#295FD8]/20 p-8 relative overflow-hidden">
            {/* Decorative gradient orb */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-[#295FD8]/10 to-[#3FB1EA]/10 rounded-full blur-3xl" />
            <h1 className="text-3xl font-bold mb-2 text-gray-900 relative z-10">
              Compliance Readiness Scorecard
            </h1>
            <p className="text-xl text-gray-600 relative z-10">{report.company_name == 'Company' ? '-' : report.company_name}</p>
            <div className="flex items-center gap-6 mt-6 relative z-10">
              {report.result?.compliance_score && (
                <div className="flex items-center gap-2">
                  <span className="text-base text-gray-600">Compliance Score:</span>
                  <span className="text-2xl font-bold bg-gradient-to-r from-[#295FD8] to-[#3FB1EA] bg-clip-text text-transparent">
                    {report.result.compliance_score}/10 {report.result?.score_meaning ? ` - ${report.result.score_meaning}` : ''}
                  </span>
                </div>
              )}
              {report.result?.risk_level && (
                <div
                  className={`px-4 py-2 rounded-lg font-semibold border text-base ${getRiskLevelStyle(report.result.risk_level)}`}
                >
                  {report.result.risk_level} Risk
                </div>
              )}
              {report.result?.urgency_level && (
                <div className="flex items-center gap-2">
                  {getUrgencyIcon(report.result.urgency_level)}
                  <span className="font-semibold text-base text-gray-700">{report.result.urgency_level}</span>
                </div>
              )}
            </div>
          </div>

          {/* Main Content */}
          <div className="p-8">
            {/* Risk Summary */}
            {report.result?.risk_summary && (
              <div className="mb-8 p-6 bg-gradient-to-r from-[#295FD8]/5 to-[#3FB1EA]/5 rounded-xl border border-[#295FD8]/20">
                <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Info className="w-6 h-6 text-[#295FD8]" />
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
                          className="p-6 bg-white rounded-xl border border-gray-200 hover:border-[#295FD8] transition-all hover:shadow-md"
                        >
                          <div className="flex items-start gap-4">
                            <div className="flex-shrink-0">
                              <div className="w-12 h-12 bg-gradient-to-r from-[#295FD8]/20 to-[#3FB1EA]/20 rounded-full flex items-center justify-center border border-[#295FD8]/30">
                                <span className="text-[#295FD8] font-bold text-lg">{index + 1}</span>
                              </div>
                            </div>
                            <div className="flex-1">
                              <div className="mb-2">
                                <span className="text-sm font-medium text-gray-500 uppercase tracking-wide">
                                  {area.region}
                                </span>
                              </div>
                              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                                {area.area}
                              </h3>
                              <p className="text-base text-gray-700 leading-relaxed text-[12px] sm:text-[13px] md:text-[16px]">{area.content}</p>
                            </div>
                          </div>
                        </div>
                      )
                    )}
                  </div>
                </div>
              )}

            {/* Recommended Actions */}
            {report.result?.recommended_actions && report.result.recommended_actions.length > 0 && (
              <div className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Recommended Actions</h2>
                <div className="bg-green-50/50 rounded-xl border border-green-200 p-6">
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
                  <div className="bg-yellow-50/50 rounded-xl border border-yellow-200 p-6">
                    <div className="space-y-4">
                      {Object.entries(report.result.new_since_last).map(
                        ([key, value]: [string, any]) => {
                          if (value && value !== 'First Assessment') {
                            const formattedKey = key
                              .replace(/_/g, ' ')
                              .split(' ')
                              .map(
                                (word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
                              )
                              .join(' ');

                            // If urgency_level contains markdown formatting, render it properly
                            if (key === 'urgency_level' && typeof value === 'string') {
                              return (
                                <div key={key} className="mb-4">
                                  <h4 className="text-lg font-semibold text-yellow-800 mb-2">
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
                                  <h4 className="text-lg font-semibold text-yellow-800 mb-2">
                                    {formattedKey}
                                  </h4>
                                  <MarkdownSection title="" content={value} />
                                </div>
                              );
                            }

                            // For simple text, use the original display
                            return (
                              <div key={key} className="mb-4">
                                <h4 className="text-lg font-semibold text-yellow-800 mb-2">
                                  {formattedKey}
                                </h4>
                                <p className="text-base text-gray-700">{value}</p>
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
              <div className="flex justify-between items-center text-base text-gray-500">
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
          onClick={() => {
            if (from === 'scorecard-history') {
              router.push('/scorecard-history');
            } else {
              router.push('/scorecard');
            }
          }}
          className="group flex items-center gap-3 px-6 py-3 bg-gradient-to-r from-[#295FD8] to-[#3FB1EA] rounded-xl shadow-md hover:shadow-lg transition-all duration-200 text-[#FFFFFF] font-medium hover:opacity-90 text-base"
        >
          <ArrowLeft className="w-5 h-5 transition-transform group-hover:-translate-x-1" />
          {from === 'scorecard-history' ? 'Return to Scorecard History' : 'Return to Scorecard Dashboard'}
        </button>
      </div>
    </section>
  );
}
