'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import ReactMarkdown from 'react-markdown';
import Image from 'next/image';
import Button from '../ui/Button';
import { logScorecardActivity, logScorecardCreateActivity, logScorecardViewActivity } from '@/lib/activity-logger';

interface ScorecardData {
  _id?: string;
  input?: {
    company?: string;
    industry_focus?: string[];
    jurisdictions?: string[];
    digital_assets?: boolean;
    customer_financial_data?: boolean;
    institutional_investors?: boolean;
    trained_AI_models?: boolean;
    custodial_services_or_crypto_wallets?: boolean;
    decentralized_governance?: boolean;
    financial_regulator?: boolean;
    compliance_audits?: boolean;
    used_docs?: Array<{
      source: string;
      celex: string;
      document_number?: string | null;
    }>;
  };
  result?: {
    risk_summary?: string;
    key_regulatory_areas_of_concern?: Array<{
      region: string;
      area: string;
      content: string;
    }>;
    recommended_actions?: string[];
    update_overview?: string;
    urgency_level?: string;
    compliance_score?: number;
    risk_level?: string;
    new_since_last?: any;
    score_meaning?: string;
  };
  created_at?: string;
  user?: string;
}

export default function StreamingReport() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [scorecardData, setScorecardData] = useState<ScorecardData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);
  const [hasInitialized, setHasInitialized] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Get assessment data from URL params
  const assessmentData = searchParams.get('data');

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      const userData = JSON.parse(storedUser);
      setUser(userData);
    }
  }, []);

  // Generate scorecard when assessment data and user are ready
  useEffect(() => {
    if (assessmentData && user && !hasInitialized) {
      setHasInitialized(true);
      generateScorecard();
    }
  }, [assessmentData, user, hasInitialized]);

  const generateScorecard = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Parse assessment data
      const parsedData = JSON.parse(decodeURIComponent(assessmentData!));

      // Prepare request body
      const requestBody = {
        user_input: {
          company: parsedData.company || 'Company',
          industry_focus: parsedData.industry_focus || [],
          jurisdictions: parsedData.jurisdictions || [],
          digital_assets: parsedData.digital_assets || false,
          customer_financial_data: parsedData.customer_financial_data || false,
          institutional_investors: parsedData.institutional_investors || false,
          trained_AI_models: parsedData.trained_AI_models || false,
          custodial_services_or_crypto_wallets:
            parsedData.custodial_services_or_crypto_wallets || false,
          decentralized_governance: parsedData.decentralized_governance || false,
          financial_regulator: parsedData.financial_regulator || false,
          compliance_audits: parsedData.compliance_audits || false,
        },
        user: user.id,
      };


      // Make API call to non-streaming endpoint
      const response = await fetch('https://api.digitalregintel.com/api/v1/scorecard', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });


      if (!response.ok) {
        const errorText = await response.text();
        console.error('Error response:', errorText);
        throw new Error(`Failed to generate scorecard: ${response.statusText}`);
      }

      const data = await response.json();

      // Handle the response based on the example structure
      if (data.status === 'success' && data.result) {
        setScorecardData(data.result);
        // Log scorecard activity
        if (user?.id && data.result?.result?.compliance_score !== undefined) {
          const scorecardTitle = `DigitalReg Scorecard for ${parsedData.company || 'Company'} (${data.result.result.compliance_score}/10)`;
          await logScorecardCreateActivity(
            user.id,
            data.result._id || 'unknown',
            data.result.result.compliance_score,
            data.result.result.risk_level || 'Unknown',
            scorecardTitle
          );
        }
      } else if (data._id) {
        // Direct scorecard object
        setScorecardData(data);
        // Log scorecard activity
        if (user?.id && data.result?.compliance_score !== undefined) {
          const scorecardTitle = `DigitalReg Scorecard for ${parsedData.company || 'Company'} (${data.result.compliance_score}/10)`;
          await logScorecardCreateActivity(
            user.id,
            data._id,
            data.result.compliance_score,
            data.result.risk_level || 'Unknown',
            scorecardTitle
          );
        }
      } else {
        throw new Error('Invalid response format');
      }
    } catch (err: any) {
      console.error('Error generating scorecard:', err);
      setError(err.message || 'Failed to generate scorecard');
    } finally {
      setIsLoading(false);
    }
  };

  // Effect to handle scrolling when scorecard is loaded
  useEffect(() => {
    if (scrollRef.current && scorecardData) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [scorecardData]);

  const handleBackToScorecard = () => {
    router.push('/scorecard');
  };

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
      timeZone: 'America/New_York', // Convert to EST/EDT
    });
  };

  const getRiskLevelColor = (level: string) => {
    switch (level?.toLowerCase()) {
      case 'low':
        return 'text-green-600 bg-green-100';
      case 'medium':
        return 'text-yellow-600 bg-yellow-100';
      case 'high':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 px-4 sm:px-6 lg:px-8 py-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">
            Compliance Readiness Scorecard Report
          </h1>
          <p className="text-gray-600 mt-2">
            {scorecardData
              ? 'Report generated successfully'
              : isLoading
                ? 'Generating your compliance report...'
                : 'Preparing to generate report...'}
          </p>
        </div>

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <p className="text-red-700">{error}</p>
            <Button
              onClick={handleBackToScorecard}
              className="mt-4 bg-red-600 hover:bg-red-700 text-[#FFFFFF]"
            >
              Back to Scorecard
            </Button>
          </div>
        )}

        {/* Loading State */}
        {isLoading && !error && (
          <div className="bg-white rounded-xl shadow-md p-6 mb-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="flex space-x-1">
                <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"></div>
                <div
                  className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"
                  style={{ animationDelay: '0.1s' }}
                ></div>
                <div
                  className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"
                  style={{ animationDelay: '0.2s' }}
                ></div>
              </div>
              <span className="text-blue-600 font-medium">
                Analyzing compliance requirements...
              </span>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                <span className="text-sm text-gray-600">Evaluating regulatory landscape...</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                <span className="text-sm text-gray-600">
                  Analyzing jurisdiction requirements...
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                <span className="text-sm text-gray-600">Generating risk assessment...</span>
              </div>
            </div>
          </div>
        )}

        {/* Complete Report */}
        {scorecardData && !error && !isLoading && (
          <div className="space-y-6">
            {/* Summary Card */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">
                    {scorecardData.input?.company || 'Company'} Assessment
                  </h2>
                  <p className="text-sm text-gray-500 mt-1">
                    Generated on{' '}
                    {scorecardData.created_at
                      ? (() => {
                          try {
                            // Try to parse the date as-is first
                            const date = new Date(scorecardData.created_at);
                            if (!isNaN(date.getTime())) {
                              return formatDate(scorecardData.created_at);
                            }
                            // If that fails, try with the "000" to "z" replacement
                            const modifiedDate = scorecardData.created_at.replace("000", "z");
                            const modifiedDateObj = new Date(modifiedDate);
                            if (!isNaN(modifiedDateObj.getTime())) {
                              return formatDate(modifiedDate);
                            }
                            // If both fail, use current date
                            return new Date().toLocaleString('en-US', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                              second: '2-digit',
                              hour12: true,
                              timeZone: 'America/New_York',
                            });
                          } catch (error) {
                            console.error('Date parsing error:', error);
                            return new Date().toLocaleString('en-US', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                              second: '2-digit',
                              hour12: true,
                              timeZone: 'America/New_York',
                            });
                          }
                        })()
                      : new Date().toLocaleString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                          second: '2-digit',
                          hour12: true,
                          timeZone: 'America/New_York',
                        })}
                  </p>
                  <p className="text-sm text-gray-500 mt-1">
                    Based on regulations and enforcement data current as of{' '}
                    {scorecardData.created_at
                      ? (() => {
                          try {
                            // Try to parse the date as-is first
                            const date = new Date(scorecardData.created_at);
                            if (!isNaN(date.getTime())) {
                              return date.toLocaleDateString('en-US', {
                                year: 'numeric',
                                month: 'long',
                              });
                            }
                            // If that fails, try with the "000" to "z" replacement
                            const modifiedDate = scorecardData.created_at.replace("000", "z");
                            const modifiedDateObj = new Date(modifiedDate);
                            if (!isNaN(modifiedDateObj.getTime())) {
                              return modifiedDateObj.toLocaleDateString('en-US', {
                                year: 'numeric',
                                month: 'long',
                              });
                            }
                            // If both fail, use current date
                            return new Date().toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'long',
                            });
                          } catch (error) {
                            console.error('Date parsing error:', error);
                            return new Date().toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'long',
                            });
                          }
                        })()
                      : new Date().toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                        })}
                  </p>
                  {/* Industry and Jurisdictions */}
                  <div className="flex flex-wrap gap-2 mt-2">
                    {scorecardData.input?.industry_focus?.map((industry: string) => (
                      <span
                        key={industry}
                        className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full"
                      >
                        {industry}
                      </span>
                    ))}
                    {scorecardData.input?.jurisdictions?.map((jurisdiction: string) => (
                      <span
                        key={jurisdiction}
                        className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full"
                      >
                        {jurisdiction}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  {scorecardData.result?.urgency_level && (
                    <span className="px-3 py-1 rounded-full text-sm font-semibold bg-orange-100 text-orange-800">
                      {scorecardData.result.urgency_level}
                    </span>
                  )}
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-medium ${getRiskLevelColor(scorecardData.result?.risk_level || '')}`}
                  >
                    {scorecardData.result?.risk_level || 'Unknown'} Risk
                  </span>
                  <span className="text-sm text-gray-600">
                    Score: {scorecardData.result?.compliance_score || 'N/A'}/10
                    {scorecardData.result?.score_meaning ? ` - ${scorecardData.result.score_meaning}` : ''}
                  </span>
                </div>
              </div>

              {/* Risk Summary */}
              {scorecardData.result?.risk_summary && (
                <div className="mt-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Risk Summary</h3>
                  <div className="prose max-w-none text-gray-700">
                    <ReactMarkdown>{scorecardData.result.risk_summary}</ReactMarkdown>
                  </div>
                </div>
              )}

              {/* Update Overview */}
              {scorecardData.result?.update_overview && (
                <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Update Overview</h3>
                  <div className="prose max-w-none text-gray-700">
                    <ReactMarkdown>{scorecardData.result.update_overview}</ReactMarkdown>
                  </div>
                </div>
              )}
            </div>

            {/* Key Regulatory Areas */}
            {scorecardData.result?.key_regulatory_areas_of_concern &&
              scorecardData.result.key_regulatory_areas_of_concern.length > 0 && (
                <div className="bg-white rounded-xl shadow-md p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    Key Regulatory Areas of Concern
                  </h3>
                  <div className="space-y-3">
                    {scorecardData.result.key_regulatory_areas_of_concern.map(
                      (area: any, index: number) => (
                        <div key={index} className="border-l-4 border-blue-500 pl-4">
                          <h4 className="font-medium text-gray-900">{area.area}</h4>
                          <p className="text-sm text-gray-500">{area.region}</p>
                          <p className="text-gray-700 mt-1">{area.content}</p>
                        </div>
                      )
                    )}
                  </div>
                </div>
              )}

            {/* Recommended Actions */}
            {scorecardData.result?.recommended_actions &&
              scorecardData.result.recommended_actions.length > 0 && (
                <div className="bg-white rounded-xl shadow-md p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Recommended Actions</h3>
                  <div className="space-y-3">
                    {scorecardData.result.recommended_actions.map(
                      (action: string, index: number) => (
                        <div key={index} className="flex items-start gap-3">
                          {index === 0 ? (
                            <p className="text-gray-700 italic">{action}</p>
                          ) : (
                            <>
                              <span className="text-blue-600 mt-1 font-semibold">{index}.</span>
                              <p className="text-gray-700">{action}</p>
                            </>
                          )}
                        </div>
                      )
                    )}
                  </div>
                </div>
              )}

            {/* What's New Since Last Assessment */}
            {scorecardData.result?.new_since_last && (
              <div className="bg-white rounded-xl shadow-md p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Changes Since Last Assessment
                </h3>
                <div className="space-y-3">
                  {Object.entries(scorecardData.result.new_since_last).map(([key, value]) => (
                    <div key={key} className="border-l-4 border-yellow-400 pl-4 py-1">
                      <div className="font-medium text-gray-700 capitalize mb-1">
                        {key.replace(/_/g, ' ')}
                      </div>
                      <div className="prose prose-sm max-w-none text-gray-600">
                        <ReactMarkdown>{String(value)}</ReactMarkdown>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-4">
              <Button
                onClick={handleBackToScorecard}
                className="bg-blue-600 hover:bg-blue-700 text-[#FFFFFF]"
              >
                Back to Scorecard Dashboard
              </Button>
              <Button
                onClick={() => window.print()}
                className="bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
              >
                Print Report
              </Button>
            </div>
          </div>
        )}
      </div>

      <div ref={scrollRef} />
    </div>
  );
}
