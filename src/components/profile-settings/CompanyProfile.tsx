import { useState, useEffect } from 'react';
import { Input } from '../ui/input';
import Button from '../ui/Button';
import toast from 'react-hot-toast';
import { logSettingsActivity } from '@/lib/activity-logger';

export default function CompanyProfile() {
  const [loading, setLoading] = useState(false);
  const [companyName, setCompanyName] = useState('');
  const [website, setWebsite] = useState('');
  const [industry, setIndustry] = useState('');
  const [companySize, setCompanySize] = useState('');
  const [jurisdiction, setJurisdiction] = useState<string[]>([]);
  const [companyId, setCompanyId] = useState<string>('');
  const [inviterEmail, setInviterEmail] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  // Add these missing state variables
  const [email, setEmail] = useState<string>('');
  const [userId, setUserId] = useState<string>('');

  // Website validation function
  const validateWebsite = (url: string): boolean => {
    // Check if it starts with www. and has a valid domain format
    const websiteRegex = /^www\.[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
    return websiteRegex.test(url);
  };

  // Get user session on component mount
  useEffect(() => {
    const getUserSession = async () => {
      const storedUser = localStorage.getItem('user');
      const session = storedUser ? { user: JSON.parse(storedUser) } : null;
      if (session?.user) {
        setEmail(session.user.email || '');
        setUserId(session.user.id);
      }
    };
    getUserSession();
  }, []);

  useEffect(() => {
    const fetchInviteAndCompanyProfile = async () => {
      if (!email || !userId) return;

      setLoading(true);

      // Fetch company profile
      const token = localStorage.getItem('access_token');
      const response = await fetch(`/api/company-profile?userId=${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const companyData = await response.json();
        setCompanyName(companyData.company_name || '');
        setWebsite(companyData.description || '');
        setIndustry(companyData.industry || '');
        setCompanySize(companyData.size || '');
        setJurisdiction(companyData.jurisdiction || []);
      }

      setLoading(false);
    };

    if (email && userId) fetchInviteAndCompanyProfile();
  }, [email, userId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!companyName || !website || !industry || !companySize || jurisdiction.length === 0) {
      setErrorMessage('Please fill out all required fields and select at least one jurisdiction.');
      return;
    }

    // Validate website format
    if (!validateWebsite(website)) {
      setErrorMessage('Please enter a valid website URL in the format: www.domainname.com');
      return;
    }

    setIsSubmitting(true);

    try {
      const accessToken = localStorage.getItem('access_token');

      const res = await fetch('/api/company-profile', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          userId,
          company_name: companyName,
          website,
          industry,
          company_size: companySize,
          jurisdiction,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setSuccessMessage('Company profile updated successfully!');
        toast.success('Company profile updated successfully!');
        
        // Log settings activity
        await logSettingsActivity(userId, 'company profile');
      } else {
        setErrorMessage(data?.message || 'Failed to update company profile.');
        toast.error(data?.message || 'Something went wrong, please try again.');
      }
    } catch (error: any) {
      console.error('Error creating profile:', error);
      setErrorMessage(error.message || 'Failed to create profile');
      toast.error(error.message || 'Something went wrong.');
    } finally {
      setIsSubmitting(false);
      setTimeout(() => setSuccessMessage(''), 5000);
    }
  };

  if (loading) {
    return (
      <div className="w-full max-w-full">
        <div className="bg-secondary rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <span className="ml-3 text-gray-600">Loading ...</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-full">
      {/* Container with responsive padding and styling */}
      <div className="bg-secondary rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {/* Header Section */}
        <div className="px-4 sm:px-6 lg:px-8 py-6 border-b border-gray-100">
          <div className="flex flex-col space-y-2">
            <h1 className="text-xl sm:text-2xl font-semibold text-white tracking-tight">
              Company Profile
            </h1>
            <p className="text-[14px] text-muted-light leading-relaxed">
              Manage your company information and settings.
            </p>
          </div>
        </div>

        {/* Form Section */}
        <form className="px-4 sm:px-6 lg:px-8 py-6 space-y-8" onSubmit={handleSubmit}>
          {/* Alert Messages */}
          {(errorMessage || successMessage) && (
            <div className="space-y-3">
              {errorMessage && (
                <div className="rounded-lg bg-red-50 border border-red-200 p-4">
                  <div className="flex items-start">
                    <div className="flex-shrink-0">
                      <svg className="w-5 h-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                        <path
                          fillRule="evenodd"
                          d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </div>
                    <div className="ml-3">
                      <p className="text-[14px] font-medium text-red-800">{errorMessage}</p>
                    </div>
                  </div>
                </div>
              )}
              {successMessage && (
                <div className="rounded-lg bg-green-50 border border-green-200 p-4">
                  <div className="flex items-start">
                    <div className="flex-shrink-0">
                      <svg
                        className="w-5 h-5 text-green-400"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                      >
                        <path
                          fillRule="evenodd"
                          d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </div>
                    <div className="ml-3">
                      <p className="text-[14px] font-medium text-green-800">{successMessage}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Form Fields Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
            {/* Company Name */}
            <div className="space-y-2">
              <label htmlFor="company-name" className="block text-[14px] font-medium text-gray-700">
                Company Name <span className="text-red-500">*</span>
              </label>
              <Input
                id="company-name"
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="e.g., Chainlytics Inc."
                className="w-full px-4 py-3 text-[16px] border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 placeholder:text-gray-400"
                required
                aria-describedby="company-name-help"
              />
            </div>

            {/* Website */}
            <div className="space-y-2">
              <label htmlFor="website" className="block text-[14px] font-medium text-gray-700">
                Website <span className="text-red-500">*</span>
              </label>
              <Input
                id="website"
                type="text"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="e.g., www.chainlytics.io"
                className="w-full px-4 py-3 text-[16px] border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 placeholder:text-gray-400"
                required
                aria-describedby="website-help"
              />
            </div>

            {/* Industry */}
            <div className="space-y-2">
              <label htmlFor="industry" className="block text-[14px] font-medium text-gray-700">
                Industry <span className="text-red-500">*</span>
              </label>
              <select
                id="industry"
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                className="w-full px-4 py-3 text-[16px] border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 bg-secondary"
                required
                aria-describedby="industry-help"
              >
                <option value="" disabled hidden>Select your industry</option>
                <option value="AI SaaS">AI SaaS</option>
                <option value="Blockchain Infrastructure">Blockchain Infrastructure</option>
                <option value="DeFi Protocol">DeFi Protocol</option>
                <option value="Web3 Marketplace">Web3 Marketplace</option>
                <option value="Crypto Custody / Wallet">Crypto Custody / Wallet</option>
                <option value="Token Launch / ICO">Token Launch / ICO</option>
                <option value="RegTech">RegTech</option>
                <option value="Legal / Compliance Advisory">Legal / Compliance Advisory</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {/* Company Size */}
            <div className="space-y-2">
              <label htmlFor="company-size" className="block text-[14px] font-medium text-gray-700">
                Company Size <span className="text-red-500">*</span>
              </label>
              <select
                id="company-size"
                value={companySize}
                onChange={(e) => setCompanySize(e.target.value)}
                className="w-full px-4 py-3 text-[16px] border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 bg-secondary"
                required
                aria-describedby="company-size-help"
              >
                <option value="" disabled hidden>Select Employee Range</option>
                <option value="1-10">1 - 10 Employees</option>
                <option value="11-50">11 - 50 Employees</option>
                <option value="51-200">51 - 200 Employees</option>
                <option value="201-500">201 - 500 Employees</option>
                <option value="500+">500+ Employees</option>
              </select>
            </div>
          </div>

          {/* Jurisdictions Section */}
          <div className="space-y-4">
            <div className="flex flex-col space-y-2">
              <label className="block text-[14px] font-medium text-gray-700">
                Jurisdictions <span className="text-red-500">*</span>
              </label>
            </div>

            {/* Responsive Checkbox Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
              {['U.S. Federal', 'SEC', 'EU', 'ESMA', 'UK', 'Global', 'Other'].map((item, index) => (
                <label
                  key={item}
                  className={`
                                        relative flex items-center p-3 border rounded-lg cursor-pointer transition-all duration-200 
                                        ${
                                          jurisdiction.includes(item)
                                            ? 'bg-blue-50 border-blue-200 ring-2 ring-blue-500 ring-opacity-20'
                                            : 'bg-gray-50 border-gray-200 hover:bg-gray-100 hover:border-gray-300'
                                        }
                                        focus-within:ring-2 focus-within:ring-blue-500 focus-within:ring-opacity-20
                                    `}
                >
                  <input
                    type="checkbox"
                    value={item}
                    checked={jurisdiction.includes(item)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setJurisdiction([...jurisdiction, item]);
                      } else {
                        setJurisdiction(jurisdiction.filter((j) => j !== item));
                      }
                    }}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 focus:ring-2 mr-3"
                    aria-describedby={`jurisdiction-${index}-description`}
                  />
                  <span
                    className={`text-[14px] font-medium ${
                      jurisdiction.includes(item) ? 'text-blue-800' : 'text-gray-700'
                    }`}
                  >
                    {item}
                  </span>
                  {jurisdiction.includes(item) && (
                    <div className="absolute top-2 right-2">
                      <svg
                        className="w-4 h-4 text-blue-600"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                      >
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </div>
                  )}
                </label>
              ))}
            </div>
            <div className="flex flex-col space-y-2">
              <p className="text-[14px] text-gray-500">
                Select the jurisdictions or regulators relevant to your business operations
              </p>
            </div>
            {jurisdiction.length === 0 && errorMessage && (
              <p className="text-[14px] text-red-600 mt-2">Please select at least one jurisdiction</p>
            )}
          </div>
          {/* Footer with Actions */}
          <div className="px-4 sm:px-6 lg:px-8 py-6  border-t border-gray-100">
            <div className="flex flex-col sm:flex-row sm:justify-end sm:items-center space-y-3 sm:space-y-0">
              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-3 order-1 sm:order-2 items-end">
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full sm:w-auto px-6 py-3 text-[16px] font-medium text-[#FFFFFF] bg-blue-600 border border-transparent rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-opacity-20 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 inline-flex items-center justify-center"
                >
                  {isSubmitting ? (
                    <>
                      <svg
                        className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                      </svg>
                      Saving...
                    </>
                  ) : (
                    'Save Changes'
                  )}
                </Button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
