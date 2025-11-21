'use client';
import { useState, useEffect } from 'react';
import { ArrowLeft, CheckCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Loader from '../ui/Loader';
import toast from 'react-hot-toast';

const questions = [
  {
    id: 1,
    title: 'Industry Focus',
    subtitle: 'What sector(s) does your company operate in?',
    options: [
      'Artificial Intelligence',
      'Blockchain',
      'Cryptocurrency',
      'Decentralized Finance (DeFi)',
    ],
  },
  {
    id: 2,
    title: 'Jurisdictions',
    subtitle: 'What Jurisdictions do you operate in?',
    options: ['United States', 'United Kingdom', 'European Union', 'Asia'],
  },
  {
    id: 3,
    title: 'Digital Assets/Tokens',
    subtitle: 'Do you issue or manage digital assets/tokens?',
    options: ['Yes', 'No'],
  },
  {
    id: 4,
    title: 'Customer Financial Data',
    subtitle: 'Do you store or manage customer financial data?',
    options: ['Yes', 'No'],
  },
  {
    id: 5,
    title: 'Institutional Investors',
    subtitle: 'Have you raised from institutional investors?',
    options: ['Yes', 'No'],
  },
  {
    id: 6,
    title: 'Trained AI Models',
    subtitle: 'Are your AI models trained on public or scraped data?',
    options: ['Yes', 'No'],
  },
  {
    id: 7,
    title: 'Custodial services or crypto wallets',
    subtitle: 'Do you provide custodial services or crypto wallets?',
    options: ['Yes', 'No'],
  },
  {
    id: 8,
    title: 'Decentralized Governance',
    subtitle: 'Do you use a DAO or decentralized governance?',
    options: ['Yes', 'No'],
  },
  {
    id: 9,
    title: 'Financial Regulator',
    subtitle: 'Are you registered with a financial regulator?',
    options: ['Yes', 'No'],
  },
  {
    id: 10,
    title: 'Compliance Audits',
    subtitle: 'Do you run regular compliance audits?',
    options: ['Yes', 'No'],
  },
];

export default function ComplianceAssessment() {
  const [answers, setAnswers] = useState<Record<number, string | string[]>>({});
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [preferencesLoaded, setPreferencesLoaded] = useState(false);

  const getUserData = async () => {
    const storedUser = localStorage.getItem('user');
    if (!storedUser) throw new Error('No user logged in');

    const user = JSON.parse(storedUser);

    // Fetch company profile from API (optional)
    const token = localStorage.getItem('access_token');
    let companyProfile = null;

    try {
      const companyResponse = await fetch(`/api/company-profile?userId=${user.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (companyResponse.ok) {
        companyProfile = await companyResponse.json();
      }
    } catch (error) {
    }

    return {
      userId: user.id,
      companyId: companyProfile?._id || companyProfile?.company_id || user.id,
      companyName: companyProfile?.company_name || companyProfile?.name || null,
    };
  };

  // Load saved preferences
  const loadPreferences = async () => {
    try {
      const { userId } = await getUserData();
      const token = localStorage.getItem('access_token');
      
      const response = await fetch(`/api/assessment-preferences?userId=${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        if (data.preferences) {
          // Convert preferences back to the format expected by the component
          const convertedAnswers: Record<number, string | string[]> = {};
          
          // Map industry focus
          if (data.preferences.industry_focus && data.preferences.industry_focus.length > 0) {
            convertedAnswers[1] = data.preferences.industry_focus.map((focus: string) => {
              // Convert abbreviations back to full names
              if (focus === 'AI') return 'Artificial Intelligence';
              if (focus === 'DeFi') return 'Decentralized Finance (DeFi)';
              if (focus === 'Crypto') return 'Cryptocurrency';
              return focus;
            });
          }
          
          // Map jurisdictions
          if (data.preferences.jurisdictions && data.preferences.jurisdictions.length > 0) {
            convertedAnswers[2] = data.preferences.jurisdictions.map((jurisdiction: string) => {
              // Convert abbreviations back to full names
              if (jurisdiction === 'US') return 'United States';
              if (jurisdiction === 'UK') return 'United Kingdom';
              if (jurisdiction === 'EU') return 'European Union';
              if (jurisdiction === 'Others') return 'Asia';
              return jurisdiction;
            });
          }
          
          // Map boolean questions
          convertedAnswers[3] = data.preferences.digital_assets ? 'Yes' : 'No';
          convertedAnswers[4] = data.preferences.customer_financial_data ? 'Yes' : 'No';
          convertedAnswers[5] = data.preferences.institutional_investors ? 'Yes' : 'No';
          convertedAnswers[6] = data.preferences.trained_AI_models ? 'Yes' : 'No';
          convertedAnswers[7] = data.preferences.custodial_services_or_crypto_wallets ? 'Yes' : 'No';
          convertedAnswers[8] = data.preferences.decentralized_governance ? 'Yes' : 'No';
          convertedAnswers[9] = data.preferences.financial_regulator ? 'Yes' : 'No';
          convertedAnswers[10] = data.preferences.compliance_audits ? 'Yes' : 'No';
          
          setAnswers(convertedAnswers);
        }
      }
    } catch (error) {
      console.error('Error loading preferences:', error);
    } finally {
      setPreferencesLoaded(true);
    }
  };

  // Save preferences
  const savePreferences = async (newAnswers: Record<number, string | string[]>) => {
    try {
      const { userId, companyId } = await getUserData();
      const token = localStorage.getItem('access_token');
      
      // Convert answers to the format expected by the API
      const preferences = {
        industry_focus: newAnswers[1] 
          ? (Array.isArray(newAnswers[1]) ? newAnswers[1] : [newAnswers[1]]).map((a: string) => {
              if (a === 'Artificial Intelligence') return 'AI';
              if (a === 'Decentralized Finance (DeFi)') return 'DeFi';
              if (a === 'Cryptocurrency') return 'Crypto';
              return a;
            })
          : [],
        jurisdictions: newAnswers[2] 
          ? (Array.isArray(newAnswers[2]) ? newAnswers[2] : [newAnswers[2]]).map((a: string) => {
              if (a === 'United States') return 'US';
              if (a === 'United Kingdom') return 'UK';
              if (a === 'European Union') return 'EU';
              if (a === 'Asia') return 'Others';
              return a;
            })
          : [],
        digital_assets: newAnswers[3] === 'Yes',
        customer_financial_data: newAnswers[4] === 'Yes',
        institutional_investors: newAnswers[5] === 'Yes',
        trained_AI_models: newAnswers[6] === 'Yes',
        custodial_services_or_crypto_wallets: newAnswers[7] === 'Yes',
        decentralized_governance: newAnswers[8] === 'Yes',
        financial_regulator: newAnswers[9] === 'Yes',
        compliance_audits: newAnswers[10] === 'Yes',
      };

      await fetch('/api/assessment-preferences', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          userId,
          companyId,
          preferences,
        }),
      });
    } catch (error) {
      console.error('Error saving preferences:', error);
    }
  };

  // Load preferences on component mount
  useEffect(() => {
    loadPreferences();
  }, []);

  const handleSubmit = async () => {
    // Check if all questions are answered
    const unansweredQuestions = questions.filter(q => !answers[q.id] || (Array.isArray(answers[q.id]) && answers[q.id].length === 0));
    
    if (unansweredQuestions.length > 0) {
      toast.error(`Please answer all questions before proceeding. ${unansweredQuestions.length} question(s) remaining.`, {
        position: 'top-right',
      });
      return;
    }

    setLoading(true);
    try {
      const { userId, companyId, companyName } = await getUserData();

      // Map answers to the new API format
      const mappedAnswers = {
        company: companyName || 'Company',
        industry_focus: answers[1]
          ? (Array.isArray(answers[1]) ? answers[1] : [answers[1]]).map((a: string) => {
              // Map full names to abbreviations
              if (a === 'Artificial Intelligence') return 'AI';
              if (a === 'Decentralized Finance (DeFi)') return 'DeFi';
              if (a === 'Cryptocurrency') return 'Cryptocurrency';
              return a;
            })
          : [],
        jurisdictions: answers[2]
          ? (Array.isArray(answers[2]) ? answers[2] : [answers[2]]).map((a: string) => {
              // Map full names to abbreviations
              if (a === 'United States') return 'US';
              if (a === 'United Kingdom') return 'UK';
              if (a === 'European Union') return 'EU';
              if (a === 'Asia') return 'Asia';
              return a;
            })
          : [],
        digital_assets: answers[3] === 'Yes',
        customer_financial_data: answers[4] === 'Yes',
        institutional_investors: answers[5] === 'Yes',
        trained_AI_models: answers[6] === 'Yes',
        custodial_services_or_crypto_wallets: answers[7] === 'Yes',
        decentralized_governance: answers[8] === 'Yes',
        financial_regulator: answers[9] === 'Yes',
        compliance_audits: answers[10] === 'Yes',
      };

      // Redirect to streaming report page with data
      const queryData = encodeURIComponent(JSON.stringify(mappedAnswers));
      const reportUrl = `/scorecard/report?data=${queryData}`;

      router.push(reportUrl);
    } catch (error: any) {
      console.error('Submission failed:', error);
      toast.error(`Failed to generate compliance report: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Show loading state while preferences are being loaded
  if (!preferencesLoaded) {
    return (
      <div className="min-h-[calc(100vh-4.5rem)] bg-gray-50 px-4 sm:px-8 md:px-12">
        <div className="max-w-7xl pt-6 sm:pt-10 mx-auto">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="flex items-center gap-3">
              <Loader />
              <span className="text-gray-600">Loading your previous selections...</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4.5rem)] bg-gray-50 px-4 sm:px-8 md:px-12">
      <div className="max-w-7xl pt-6 sm:pt-10 mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-4">
            <button
              onClick={() => router.push('/scorecard')}
              className="cursor-pointer rounded hover:bg-gray-100 transition p-1"
            >
              <ArrowLeft className="text-[#333333]" size={24} />
            </button>
            <h1 className="text-xl sm:text-[24px] text-[#333333] font-semibold">
              Compliance Readiness Assessment
            </h1>
          </div>
          <p className="text-sm sm:text-base text-gray-600">
            Please answer all questions below to generate your compliance summary.
          </p>
        </div>

        {/* All Questions */}
        <div className="space-y-6 mb-8">
          {questions.map((question) => {
            const isYesNo =
              question.options.length === 2 &&
              question.options.includes('Yes') &&
              question.options.includes('No');

            return (
              <div key={question.id} className="bg-white rounded-xl p-4 sm:p-6 shadow-md">
                <div className="mb-4">
                  <h3 className="text-lg sm:text-xl text-[#333333] font-semibold mb-2">
                    {question.id}. {question.title}
                  </h3>
                  <p className="text-sm sm:text-base text-[#333333]">
                    {question.subtitle}
                  </p>
                </div>

                <div className="space-y-2">
                  {question.options.map((option, idx) => (
                    <label
                      key={idx}
                      className="flex items-start gap-3 py-2 px-3 cursor-pointer hover:bg-gray-50 rounded-md transition-colors"
                    >
                      <input
                        type={isYesNo ? 'radio' : 'checkbox'}
                        name={isYesNo ? `question-${question.id}` : undefined}
                        value={option}
                        checked={
                          isYesNo
                            ? answers[question.id] === option
                            : Array.isArray(answers[question.id]) && answers[question.id].includes(option)
                        }
                        onChange={() => {
                          let newAnswers;
                          if (isYesNo) {
                            newAnswers = { ...answers, [question.id]: option };
                          } else {
                            const currentAnswer = answers[question.id];
                            const updated = Array.isArray(currentAnswer)
                              ? currentAnswer.includes(option)
                                ? currentAnswer.filter((item) => item !== option)
                                : [...currentAnswer, option]
                              : [option];
                            newAnswers = { ...answers, [question.id]: updated };
                          }
                          setAnswers(newAnswers);
                          // Save preferences when user makes a selection
                          savePreferences(newAnswers);
                        }}
                        className={`
                          h-5 w-5 border-2 appearance-none cursor-pointer
                          ${isYesNo ? 'rounded-full' : 'rounded-sm'}
                          border-blue-500 
                          checked:border-blue-600 
                          checked:bg-blue-600 
                          focus:ring-0
                          relative
                          checked:after:content-['']
                          checked:after:absolute
                          checked:after:top-1/2
                          checked:after:left-1/2
                          checked:after:-translate-x-1/2
                          checked:after:-translate-y-1/2
                          ${
                            isYesNo
                              ? 'checked:after:w-2.5 checked:after:h-2.5 checked:after:rounded-full checked:after:bg-white'
                              : "checked:after:w-3 checked:after:h-3 checked:after:bg-[url('data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20fill%3D%22none%22%20viewBox%3D%220%200%2024%2024%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%223%22%3E%3Cpath%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%20d%3D%22M4.5%2012.75l6%206%209-13.5%22%20%2F%3E%3C%2Fsvg%3E')]"
                          }
                        `}
                      />
                      <span className="text-sm sm:text-base break-words leading-snug">{option}</span>
                    </label>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Submit Button */}
        <div className="flex justify-center pb-8">
          <button
            onClick={handleSubmit}
            disabled={loading}
            className={`
              flex items-center justify-center gap-2 
              bg-[#2A5BD7] text-[#FFFFFF] 
              px-8 py-3 rounded-md 
              text-base sm:text-lg font-medium 
              hover:bg-blue-700 
              transition-all duration-300
              disabled:cursor-not-allowed
              relative overflow-hidden
              ${loading 
                ? 'animate-pulse shadow-lg shadow-blue-500/50' 
                : 'hover:shadow-md'
              }
            `}
          >
            {loading ? (
              <>
                <span className="relative z-10 flex items-center gap-2">
                  <span>Processing</span>
                  <span className="flex gap-1">
                    <span className="animate-bounce" style={{ animationDelay: '0ms' }}>.</span>
                    <span className="animate-bounce" style={{ animationDelay: '150ms' }}>.</span>
                    <span className="animate-bounce" style={{ animationDelay: '300ms' }}>.</span>
                  </span>
                </span>
                <div className="relative z-10">
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                </div>
                {/* Shimmer effect */}
                <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/20 to-transparent" />
              </>
            ) : (
              <>
                <CheckCircle size={20} />
                <span>Generate Compliance Summary</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
