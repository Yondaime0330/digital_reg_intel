'use client';

import { useEffect, useState } from 'react';
import { Loader2, AlertTriangle, Info } from 'lucide-react';
import { useParams, useRouter } from 'next/navigation';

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

export default function PublicScorecardView() {
  const [loading, setLoading] = useState(true);
  const [report, setReport] = useState<any>(null);
  const [error, setError] = useState<string>('');
  const params = useParams();
  const router = useRouter();
  const reportId = params?.id as string;

  useEffect(() => {
    const fetchReport = async () => {
      setLoading(true);
      setError('');

      if (!reportId) {
        setError('No report ID provided');
        setLoading(false);
        return;
      }

      try {
        // Fetch the specific report by ID without authentication (public access)
        const response = await fetch(`/api/public/scorecard/${reportId}`);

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
        return <Info className="w-5 h-5 text-green-600" />;
    }
  };

  return (
    <main className="w-full min-h-screen bg-third">
      <section className="w-full flex flex-col px-6 gap-[24px] max-w-[1440px] mx-auto py-[70px] lg:py-[20px] bg-gradient-to-b  min-h-screen">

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

              {/* Note: "Changes Since Last Assessment" section is intentionally excluded from public view */}

              {/* Call to Action Section */}
              <div className="mt-8 mb-8 p-8 bg-gradient-to-r from-[#295FD8] to-[#3FB1EA] rounded-xl shadow-lg">
                <div className="text-center">
                  <h3 className="text-2xl font-bold text-[#FFFFFF] mb-3">
                    Watch Your Risk Score Change – 30 Days Free
                  </h3>
                  <p className="text-white/90 mb-6 text-lg">
                    Sign up now to track your compliance score over time and get personalized regulatory updates
                  </p>
                  <button
                    onClick={() => router.push('/auth/sign-up')}
                    className="bg-white text-[#295FD8] px-8 py-4 rounded-lg font-semibold text-lg hover:bg-gray-100 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105"
                  >
                    Start Your Free Trial
                  </button>
                </div>
              </div>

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
      </section>
    </main>
  );
}

