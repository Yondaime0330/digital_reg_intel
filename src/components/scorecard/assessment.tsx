'use client';
import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle } from 'lucide-react';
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
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string | string[]>>({});
  const router = useRouter();
  const current = questions[step];
  const totalSteps = questions.length;
  const [loading, setLoading] = useState(false);

  const handleNext = () => {
    const currentAnswer = answers[current.id];
    if (!currentAnswer || (Array.isArray(currentAnswer) && currentAnswer.length === 0)) {
      toast.error('Please select at least one option before proceeding.', {
        position: 'top-right',
      });
      return;
    }
    setStep((prev) => prev + 1);
  };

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

  const handleSubmit = async () => {
    const currentAnswer = answers[current.id];
    if (!currentAnswer || (Array.isArray(currentAnswer) && currentAnswer.length === 0)) {
      toast.error('Please select at least one option to generate the compliance summary.', {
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
              if (a === 'Cryptocurrency') return 'Crypto';
              return a;
            })
          : [],
        jurisdictions: answers[2]
          ? (Array.isArray(answers[2]) ? answers[2] : [answers[2]]).map((a: string) => {
              // Map full names to abbreviations
              if (a === 'United States') return 'US';
              if (a === 'United Kingdom') return 'UK';
              if (a === 'European Union') return 'EU';
              if (a === 'Asia') return 'Others';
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

      // Log the data being sent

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

  return (
    <div className="min-h-[calc(100vh-4.5rem)] bg-gray-50 px-4 sm:px-8 md:px-12">
      <div className="max-w-7xl pt-6 sm:pt-10 mx-auto">
        {/* Header & Progress */}
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-2">
            <button
              onClick={() => router.push('/scorecard')}
              className="cursor-pointer rounded hover:bg-gray-100 transition"
            >
              <ArrowLeft className="text-[#333333]" size={24} />
            </button>
            <p className="text-lg sm:text-[20px] text-[#333333] font-medium">
              Compliance Readiness Assessment
            </p>
          </div>
          <div className="w-full h-2 rounded" style={{ backgroundColor: '#D4D4D499' }}>
            <div
              className="bg-[#2A5BD7] h-2 rounded transition-all duration-300"
              style={{ width: `${((step + 1) / totalSteps) * 100}%` }}
            />
          </div>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-xl px-3 sm:px-4 shadow-md h-[550px]  flex flex-col">
          <div className="flex-shrink-0">
            <h2 className="text-xl sm:text-[28px] pt-4 pl-1 text-[#333333] font-semibold mb-2">
              {current.title}
            </h2>
            <p
              className="text-base sm:text-[20px] pt-1 pl-1 pb-3 text-[#333333] mb-4"
              style={{ borderBottom: '1px solid #D4D4D499' }}
            >
              {current.subtitle}
            </p>
          </div>

          {/* Options Scrollable */}
          <div className="space-y-2 sm:space-y-3 flex-1 overflow-y-auto">
            {current.options.map((option, idx) => {
              const isYesNo =
                current.options.length === 2 &&
                current.options.includes('Yes') &&
                current.options.includes('No');

              return (
                <label
                  key={idx}
                  className="flex items-start gap-2 py-2 px-2 sm:px-3 cursor-pointer"
                  style={{ borderBottom: '1px solid #D4D4D499' }}
                >
                  <input
                    type={isYesNo ? 'radio' : 'checkbox'}
                    name={isYesNo ? `question-${current.id}` : undefined}
                    value={option}
                    checked={
                      isYesNo
                        ? answers[current.id] === option
                        : Array.isArray(answers[current.id]) && answers[current.id].includes(option)
                    }
                    onChange={() => {
                      if (isYesNo) {
                        setAnswers({ ...answers, [current.id]: option });
                      } else {
                        const currentAnswer = answers[current.id];
                        const updated = Array.isArray(currentAnswer)
                          ? currentAnswer.includes(option)
                            ? currentAnswer.filter((item) => item !== option)
                            : [...currentAnswer, option]
                          : [option];
                        setAnswers({ ...answers, [current.id]: updated });
                      }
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
              );
            })}
          </div>

          {/* Navigation Fixed at Bottom */}
          <div className="pt-6 flex flex-col sm:flex-row justify-between gap-3 sm:items-center p-3 flex-shrink-0">
            <button
              onClick={() => setStep((s) => Math.max(s - 1, 0))}
              disabled={step === 0}
              className={`flex items-center justify-center gap-1 px-3 py-2 rounded-md text-sm sm:text-[18px] text-[#333333] bg-[#2A5BD7] disabled:opacity-90 ${
                step === 0 ? 'cursor-not-allowed' : 'cursor-pointer'
              }`}
            >
              <ArrowLeft size={16} />
              <span className={`text-[#FFFFFF] ${
                step === 0 ? 'cursor-not-allowed' : 'cursor-pointer'
              }`}>Previous</span>
            </button>

            {step === totalSteps - 1 ? (
              <button
                onClick={handleSubmit}
                className="flex items-center justify-center gap-2 bg-[#2A5BD7] text-sm sm:text-[18px] text-white px-3 py-2 rounded-md"
              >
                {loading ? (
                  <>
                    <span  className="text-[#FFFFFF]">Processing...</span>
                    <Loader />
                  </>
                ) : (
                  <>
                    <CheckCircle size={18} className="text-[#FFFFFF]" />
                    <span className={`text-[#FFFFFF] ${!answers[current.id] ||
                      (Array.isArray(answers[current.id]) && answers[current.id].length === 0) ? 'cursor-not-allowed' : 'cursor-pointer'}`}>Generate Compliance Summary</span>
                  </>
                )}
              </button>
            ) : (
              <button
                onClick={handleNext}
                disabled={
                  !answers[current.id] ||
                  (Array.isArray(answers[current.id]) && answers[current.id].length === 0)
                }
                className={`flex items-center justify-center gap-1 text-sm sm:text-[18px] px-3 py-2 rounded-md transition ${
                  !answers[current.id] ||
                  (Array.isArray(answers[current.id]) && answers[current.id].length === 0)
                    ? 'bg-[#2A5BD7] text-[#FFFFFF] cursor-not-allowed'
                    : 'bg-[#2A5BD7] text-[#FFFFFF] cursor-pointer'
                }`}
              >
                <span className={`text-[#FFFFFF] ${!answers[current.id] ||
                  (Array.isArray(answers[current.id]) && answers[current.id].length === 0) ? 'cursor-not-allowed' : 'cursor-pointer'}`}>Next</span>
                <ArrowRight size={16} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
