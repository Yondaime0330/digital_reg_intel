'use client';
import { useState, useEffect } from 'react';
import { ArrowLeft, CheckCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Loader from '../ui/Loader';
import toast from 'react-hot-toast';
import { Input } from '../ui/input';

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

const companySizeOptions = [
  '1-10 employees',
  '11-50 employees',
  '51-200 employees',
  '201-500 employees',
  '501-1000 employees',
  '1000+ employees',
];

const industryOptions = [
  'Technology',
  'Financial Services',
  'Healthcare',
  'E-commerce',
  'Manufacturing',
  'Consulting',
  'Other',
];

export default function PublicComplianceAssessment() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [answers, setAnswers] = useState<Record<number, string | string[]>>({});
  
  // Company information state
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState('');
  const [industry, setIndustry] = useState('');
  const [companySize, setCompanySize] = useState('');
  const [jurisdiction, setJurisdiction] = useState<string[]>([]);
  
  // Form validation state
  const [showCompanyForm, setShowCompanyForm] = useState(true);
  const [companyFormErrors, setCompanyFormErrors] = useState<Record<string, string>>({});

  // Website validation function
  const validateWebsite = (url: string): boolean => {
    if (!url) return true; // Website is optional
    // Check if it starts with www. and has a valid domain format, or is a valid URL
    const websiteRegex = /^(www\.[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*|https?:\/\/[^\s]+)$/;
    return websiteRegex.test(url);
  };

  // Email validation
  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validateCompanyForm = (): boolean => {
    const errors: Record<string, string> = {};
    
    if (!companyName.trim()) {
      errors.companyName = 'Company name is required';
    }
    
    if (!email.trim()) {
      errors.email = 'Email is required';
    } else if (!validateEmail(email)) {
      errors.email = 'Please enter a valid email address';
    }
    
    if (website && !validateWebsite(website)) {
      errors.website = 'Please enter a valid website URL (e.g., www.example.com or https://example.com)';
    }
    
    if (!industry) {
      errors.industry = 'Industry is required';
    }
    
    if (!companySize) {
      errors.companySize = 'Company size is required';
    }
    
    if (jurisdiction.length === 0) {
      errors.jurisdiction = 'Please select at least one jurisdiction';
    }
    
    setCompanyFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleCompanyFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateCompanyForm()) {
      setShowCompanyForm(false);
      // Scroll to assessment questions
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSubmit = async () => {
    // Validate company form first
    if (showCompanyForm) {
      if (!validateCompanyForm()) {
        toast.error('Please complete all required company information fields');
        return;
      }
    }

    // Check if all questions are answered
    const unansweredQuestions = questions.filter(
      (q) => !answers[q.id] || (Array.isArray(answers[q.id]) && answers[q.id].length === 0)
    );

    if (unansweredQuestions.length > 0) {
      toast.error(
        `Please answer all questions before proceeding. ${unansweredQuestions.length} question(s) remaining.`,
        {
          position: 'top-right',
        }
      );
      return;
    }

    setLoading(true);
    try {
      // Map answers to the API format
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

      // Submit to public API endpoint
      const response = await fetch('/api/public/submit-assessment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          company_name: companyName,
          email: email,
          website: website,
          industry: industry,
          company_size: companySize,
          jurisdiction: jurisdiction,
          assessment_data: mappedAnswers,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to submit assessment');
      }

      const result = await response.json();
      
      // Redirect to report page with the scorecard ID
      if (result.scorecardId) {
        const companySlug = companyName
          ? encodeURIComponent(companyName.toLowerCase().replace(/\s+/g, '-'))
          : 'company';
        router.push(`/output/${companySlug}/${result.scorecardId}`);
      } else {
        // Fallback: redirect with data in query params
        const queryData = encodeURIComponent(JSON.stringify(mappedAnswers));
        router.push(`/scorecard/report?data=${queryData}&public=true`);
      }
    } catch (error: any) {
      console.error('Submission failed:', error);
      toast.error(`Failed to generate compliance report: ${error.message}`, {
        position: 'top-right',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleJurisdictionToggle = (jurisdictionOption: string) => {
    setJurisdiction((prev) => {
      if (prev.includes(jurisdictionOption)) {
        return prev.filter((j) => j !== jurisdictionOption);
      } else {
        return [...prev, jurisdictionOption];
      }
    });
  };

  return (
    <div className="min-h-[calc(100vh-4.5rem)] bg-gray-50 px-4 sm:px-8 md:px-12">
      <div className="max-w-7xl pt-6 sm:pt-10 mx-auto">
        {/* Logo Section */}
        <div className="flex justify-center mb-8">
          <Image
            src="/images/scorecard/scorecard-logo.png"
            alt="DigitalReg Intel Logo"
            width={120}
            height={50}
            className="object-contain"
            priority
          />
        </div>

        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-4">
            <button
              onClick={() => router.push('/')}
              className="cursor-pointer rounded hover:bg-gray-100 transition p-1"
            >
              <ArrowLeft className="text-[#333333]" size={24} />
            </button>
            <h1 className="text-xl sm:text-[24px] text-[#333333] font-semibold">
              Compliance Readiness Assessment
            </h1>
          </div>
          <p className="text-sm sm:text-base text-gray-600">
            {showCompanyForm
              ? 'Please provide your company information to get started.'
              : 'Please answer all questions below to generate your compliance summary.'}
          </p>
        </div>

        {/* Company Information Form */}
        {showCompanyForm && (
          <div className="bg-white rounded-xl p-4 sm:p-6 shadow-md mb-8">
            <h2 className="text-lg sm:text-xl text-[#333333] font-semibold mb-4">
              Company Information
            </h2>
            <form onSubmit={handleCompanyFormSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Company Name <span className="text-red-500">*</span>
                </label>
                <Input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Enter your company name"
                  className={`w-full ${companyFormErrors.companyName ? 'border-red-500' : ''}`}
                />
                {companyFormErrors.companyName && (
                  <p className="text-red-500 text-sm mt-1">{companyFormErrors.companyName}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email <span className="text-red-500">*</span>
                </label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your.email@company.com"
                  className={`w-full ${companyFormErrors.email ? 'border-red-500' : ''}`}
                />
                {companyFormErrors.email && (
                  <p className="text-red-500 text-sm mt-1">{companyFormErrors.email}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Website (Optional)
                </label>
                <Input
                  type="text"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  placeholder="www.example.com or https://example.com"
                  className={`w-full ${companyFormErrors.website ? 'border-red-500' : ''}`}
                />
                {companyFormErrors.website && (
                  <p className="text-red-500 text-sm mt-1">{companyFormErrors.website}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Industry <span className="text-red-500">*</span>
                </label>
                <select
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  className={`w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    companyFormErrors.industry ? 'border-red-500' : ''
                  }`}
                >
                  <option value="">Select an industry</option>
                  {industryOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                {companyFormErrors.industry && (
                  <p className="text-red-500 text-sm mt-1">{companyFormErrors.industry}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Company Size <span className="text-red-500">*</span>
                </label>
                <select
                  value={companySize}
                  onChange={(e) => setCompanySize(e.target.value)}
                  className={`w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    companyFormErrors.companySize ? 'border-red-500' : ''
                  }`}
                >
                  <option value="">Select company size</option>
                  {companySizeOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                {companyFormErrors.companySize && (
                  <p className="text-red-500 text-sm mt-1">{companyFormErrors.companySize}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Jurisdictions <span className="text-red-500">*</span>
                </label>
                <div className="space-y-2">
                  {['United States', 'United Kingdom', 'European Union', 'Asia'].map((j) => (
                    <label
                      key={j}
                      className="flex items-center gap-2 py-2 px-3 cursor-pointer hover:bg-gray-50 rounded-md transition-colors"
                    >
                      <input
                        type="checkbox"
                        checked={jurisdiction.includes(j)}
                        onChange={() => handleJurisdictionToggle(j)}
                        className="h-5 w-5 border-2 border-blue-500 rounded-sm checked:bg-blue-600 focus:ring-0"
                      />
                      <span className="text-sm sm:text-base">{j}</span>
                    </label>
                  ))}
                </div>
                {companyFormErrors.jurisdiction && (
                  <p className="text-red-500 text-sm mt-1">{companyFormErrors.jurisdiction}</p>
                )}
              </div>

              <button
                type="submit"
                className="w-full bg-[#2A5BD7] text-[#FFFFFF] px-8 py-3 rounded-md text-base sm:text-lg font-medium hover:bg-blue-700 transition-colors"
              >
                Continue to Assessment
              </button>
            </form>
          </div>
        )}

        {/* Back to Company Form Button */}
        {!showCompanyForm && (
          <div className="mb-4">
            <button
              onClick={() => setShowCompanyForm(true)}
              className="text-blue-600 hover:text-blue-700 text-sm font-medium"
            >
              ← Edit Company Information
            </button>
          </div>
        )}

        {/* All Questions */}
        {!showCompanyForm && (
          <>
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
                      <p className="text-sm sm:text-base text-[#333333]">{question.subtitle}</p>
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
                                : Array.isArray(answers[question.id]) &&
                                  answers[question.id].includes(option)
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
                          <span className="text-sm sm:text-base break-words leading-snug">
                            {option}
                          </span>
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
          </>
        )}
      </div>
    </div>
  );
}

