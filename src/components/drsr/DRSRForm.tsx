'use client';
import { useState, useEffect } from 'react';
import { ArrowLeft, CheckCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Loader from '../ui/Loader';
import toast from 'react-hot-toast';
import { Input } from '../ui/input';

interface DRSRFormData {
  // Section 1: Company & Purpose
  companyName: string;
  companyWebsite: string;
  purpose: string;
  recordDate: string;
  recordDateConfirmed: boolean;
  
  // Section 2: Operating Profile
  sectors: string[];
  jurisdictions: string[];
  otherSector: string;
  otherJurisdiction: string;
  primaryCustomers: string;
  
  // Section 3: AI & Automated Systems
  usesAI: string;
  aiTrainedOnPublicData: string;
  makesDecisionsAboutIndividuals: string;
  
  // Section 4: Data Handling
  collectsPersonalData: string;
  sensitiveDataTypes: string[];
  transfersDataAcrossBorders: string;
  
  // Section 5: Digital Assets & Financial Services
  issuesDigitalAssets: string;
  providesCustodialServices: string;
  usesDAO: string;
  registeredWithFinancialRegulator: string;
  financialRegulatorDetails: string;
  
  // Section 6: Governance Context
  regulatoryOversightRole: string;
  otherOversightRole: string;
  raisedInstitutionalCapital: string;
  companyDescription: string;
  
  // Submission
  informationAccurate: boolean;
  understandsAwarenessNotCompliance: boolean;
  acknowledgesNotLegalAdvice: boolean;
  submittedBy: string;
  submissionDate: string;
}

export default function DRSRForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [currentSection, setCurrentSection] = useState(1);
  const [formData, setFormData] = useState<DRSRFormData>({
    companyName: '',
    companyWebsite: '',
    purpose: '',
    recordDate: new Date().toISOString().split('T')[0],
    recordDateConfirmed: false,
    sectors: [],
    jurisdictions: [],
    otherSector: '',
    otherJurisdiction: '',
    primaryCustomers: '',
    usesAI: '',
    aiTrainedOnPublicData: '',
    makesDecisionsAboutIndividuals: '',
    collectsPersonalData: '',
    sensitiveDataTypes: [],
    transfersDataAcrossBorders: '',
    issuesDigitalAssets: '',
    providesCustodialServices: '',
    usesDAO: '',
    registeredWithFinancialRegulator: '',
    financialRegulatorDetails: '',
    regulatoryOversightRole: '',
    otherOversightRole: '',
    raisedInstitutionalCapital: '',
    companyDescription: '',
    informationAccurate: false,
    understandsAwarenessNotCompliance: false,
    acknowledgesNotLegalAdvice: false,
    submittedBy: '',
    submissionDate: new Date().toISOString().split('T')[0],
  });

  const totalSections = 7;

  const updateFormData = (field: keyof DRSRFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const toggleArrayField = (field: 'sectors' | 'jurisdictions' | 'sensitiveDataTypes', value: string) => {
    setFormData(prev => {
      const currentArray = prev[field] || [];
      const newArray = currentArray.includes(value)
        ? currentArray.filter(item => item !== value)
        : [...currentArray, value];
      return { ...prev, [field]: newArray };
    });
  };

  const validateSection = (section: number): boolean => {
    switch (section) {
      case 1:
        if (!formData.companyName.trim()) {
          toast.error('Company Name is required');
          return false;
        }
        if (!formData.purpose) {
          toast.error('Please select a purpose for this DRSR');
          return false;
        }
        if (!formData.recordDateConfirmed) {
          toast.error('Please confirm the record date');
          return false;
        }
        return true;
      case 2:
        if (formData.sectors.length === 0) {
          toast.error('Please select at least one sector');
          return false;
        }
        if (formData.jurisdictions.length === 0) {
          toast.error('Please select at least one jurisdiction');
          return false;
        }
        if (!formData.primaryCustomers) {
          toast.error('Please select primary customers');
          return false;
        }
        return true;
      case 3:
        if (!formData.usesAI) {
          toast.error('Please answer whether you use AI/ML models');
          return false;
        }
        if (formData.usesAI === 'Yes') {
          if (!formData.aiTrainedOnPublicData) {
            toast.error('Please answer about AI training data');
            return false;
          }
          if (!formData.makesDecisionsAboutIndividuals) {
            toast.error('Please answer about automated decisions');
            return false;
          }
        }
        return true;
      case 4:
        if (!formData.collectsPersonalData) {
          toast.error('Please answer whether you collect personal data');
          return false;
        }
        if (formData.collectsPersonalData === 'Yes') {
          if (!formData.transfersDataAcrossBorders) {
            toast.error('Please answer about cross-border data transfers');
            return false;
          }
        }
        return true;
      case 5:
        if (!formData.issuesDigitalAssets) {
          toast.error('Please answer whether you issue digital assets');
          return false;
        }
        if (formData.issuesDigitalAssets === 'Yes') {
          if (!formData.providesCustodialServices) {
            toast.error('Please answer about custodial services');
            return false;
          }
          if (!formData.usesDAO) {
            toast.error('Please answer about DAO governance');
            return false;
          }
          if (!formData.registeredWithFinancialRegulator) {
            toast.error('Please answer about financial regulator registration');
            return false;
          }
        }
        return true;
      case 6:
        if (!formData.regulatoryOversightRole) {
          toast.error('Please select regulatory oversight role');
          return false;
        }
        if (!formData.raisedInstitutionalCapital) {
          toast.error('Please answer about institutional investors');
          return false;
        }
        if (!formData.companyDescription.trim()) {
          toast.error('Please provide a company description');
          return false;
        }
        return true;
      case 7:
        if (!formData.informationAccurate || !formData.understandsAwarenessNotCompliance || !formData.acknowledgesNotLegalAdvice) {
          toast.error('Please confirm all acknowledgments');
          return false;
        }
        if (!formData.submittedBy.trim()) {
          toast.error('Please provide your name');
          return false;
        }
        return true;
      default:
        return true;
    }
  };

  const handleNext = () => {
    if (validateSection(currentSection)) {
      if (currentSection < totalSections) {
        setCurrentSection(currentSection + 1);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  const handleBack = () => {
    if (currentSection > 1) {
      setCurrentSection(currentSection - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSubmit = async () => {
    if (!validateSection(7)) {
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const storedUser = localStorage.getItem('user');
      const user = storedUser ? JSON.parse(storedUser) : null;

      if (!user) {
        toast.error('Please log in to submit the DRSR');
        router.push('/auth/login');
        return;
      }

      const response = await fetch('/api/drsr/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...formData,
          userId: user.id,
          submittedAt: new Date().toISOString(),
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to submit DRSR');
      }

      const result = await response.json();
      toast.success('DRSR submitted successfully!');
      
      // Redirect to DRSR view or list
      if (result.drsrId) {
        router.push(`/drsr/${result.drsrId}`);
      } else {
        router.push('/drsr');
      }
    } catch (error: any) {
      console.error('DRSR submission failed:', error);
      toast.error(error.message || 'Failed to submit DRSR');
    } finally {
      setLoading(false);
    }
  };

  const renderSection1 = () => (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          1. Company Name <span className="text-red-500">*</span>
        </label>
        <Input
          type="text"
          value={formData.companyName}
          onChange={(e) => updateFormData('companyName', e.target.value)}
          placeholder="Enter company name"
          className="w-full"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          2. Company Website (optional)
        </label>
        <Input
          type="url"
          value={formData.companyWebsite}
          onChange={(e) => updateFormData('companyWebsite', e.target.value)}
          placeholder="https://example.com"
          className="w-full"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          3. Why is this DRSR being created? <span className="text-red-500">*</span>
        </label>
        <div className="space-y-2">
          {[
            'Baseline regulatory supervision record',
            'Board oversight / audit committee documentation',
            'Investor or financing diligence',
            'Enterprise customer or procurement review',
            'Anticipated regulatory inquiry',
            'M&A preparation',
          ].map((option) => (
            <label key={option} className="flex items-center space-x-2 cursor-pointer">
              <input
                type="radio"
                name="purpose"
                value={option}
                checked={formData.purpose === option}
                onChange={(e) => updateFormData('purpose', e.target.value)}
                className="w-4 h-4 text-blue-600"
              />
              <span className="text-gray-700">{option}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          4. This record reflects supervisory awareness as of:
        </label>
        <div className="space-y-3">
          <Input
            type="date"
            value={formData.recordDate}
            onChange={(e) => updateFormData('recordDate', e.target.value)}
            className="w-full"
          />
          <label className="flex items-center space-x-2 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.recordDateConfirmed}
              onChange={(e) => updateFormData('recordDateConfirmed', e.target.checked)}
              className="w-4 h-4 text-blue-600"
            />
            <span className="text-gray-700">Confirmed — generate record as of this date</span>
          </label>
        </div>
      </div>
    </div>
  );

  const renderSection2 = () => (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          5. What sector(s) does your company operate in? <span className="text-red-500">*</span> (select all that apply)
        </label>
        <div className="space-y-2">
          {[
            'Artificial Intelligence / Machine Learning',
            'Blockchain / Web3',
            'Cryptocurrency',
            'Decentralized Finance (DeFi)',
            'Fintech (non-crypto)',
          ].map((sector) => (
            <label key={sector} className="flex items-center space-x-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.sectors.includes(sector)}
                onChange={() => toggleArrayField('sectors', sector)}
                className="w-4 h-4 text-blue-600"
              />
              <span className="text-gray-700">{sector}</span>
            </label>
          ))}
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={formData.sectors.includes('Other')}
              onChange={() => toggleArrayField('sectors', 'Other')}
              className="w-4 h-4 text-blue-600"
            />
            <span className="text-gray-700">Other:</span>
            <Input
              type="text"
              value={formData.otherSector}
              onChange={(e) => {
                updateFormData('otherSector', e.target.value);
                if (e.target.value && !formData.sectors.includes('Other')) {
                  toggleArrayField('sectors', 'Other');
                }
              }}
              placeholder="Specify other sector"
              className="flex-1"
            />
          </div>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          6. What jurisdictions do you operate in? <span className="text-red-500">*</span> (select all that apply)
        </label>
        <div className="space-y-2">
          {['United States', 'European Union', 'United Kingdom'].map((jurisdiction) => (
            <label key={jurisdiction} className="flex items-center space-x-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.jurisdictions.includes(jurisdiction)}
                onChange={() => toggleArrayField('jurisdictions', jurisdiction)}
                className="w-4 h-4 text-blue-600"
              />
              <span className="text-gray-700">{jurisdiction}</span>
            </label>
          ))}
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={formData.jurisdictions.includes('Other')}
              onChange={() => toggleArrayField('jurisdictions', 'Other')}
              className="w-4 h-4 text-blue-600"
            />
            <span className="text-gray-700">Other:</span>
            <Input
              type="text"
              value={formData.otherJurisdiction}
              onChange={(e) => {
                updateFormData('otherJurisdiction', e.target.value);
                if (e.target.value && !formData.jurisdictions.includes('Other')) {
                  toggleArrayField('jurisdictions', 'Other');
                }
              }}
              placeholder="Specify other jurisdiction"
              className="flex-1"
            />
          </div>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          7. Who are your primary customers? <span className="text-red-500">*</span>
        </label>
        <div className="space-y-2">
          {[
            'Enterprises / businesses only',
            'Consumers only',
            'Both enterprises and consumers',
            'Regulated financial institutions',
          ].map((option) => (
            <label key={option} className="flex items-center space-x-2 cursor-pointer">
              <input
                type="radio"
                name="primaryCustomers"
                value={option}
                checked={formData.primaryCustomers === option}
                onChange={(e) => updateFormData('primaryCustomers', e.target.value)}
                className="w-4 h-4 text-blue-600"
              />
              <span className="text-gray-700">{option}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );

  const renderSection3 = () => (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          8. Does your company develop, deploy, or use AI/ML models in your products or services? <span className="text-red-500">*</span>
        </label>
        <div className="space-y-2">
          {['Yes', 'No'].map((option) => (
            <label key={option} className="flex items-center space-x-2 cursor-pointer">
              <input
                type="radio"
                name="usesAI"
                value={option}
                checked={formData.usesAI === option}
                onChange={(e) => updateFormData('usesAI', e.target.value)}
                className="w-4 h-4 text-blue-600"
              />
              <span className="text-gray-700">{option}</span>
            </label>
          ))}
        </div>
      </div>

      {formData.usesAI === 'Yes' && (
        <>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              9. Are your AI models trained on publicly available or scraped data? <span className="text-red-500">*</span>
            </label>
            <div className="space-y-2">
              {['Yes', 'No', 'Unknown / mixed sources'].map((option) => (
                <label key={option} className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="radio"
                    name="aiTrainedOnPublicData"
                    value={option}
                    checked={formData.aiTrainedOnPublicData === option}
                    onChange={(e) => updateFormData('aiTrainedOnPublicData', e.target.value)}
                    className="w-4 h-4 text-blue-600"
                  />
                  <span className="text-gray-700">{option}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              10. Does your product make or materially inform decisions about individuals? <span className="text-red-500">*</span>
            </label>
            <div className="space-y-2">
              {[
                'Yes — employment-related decisions',
                'Yes — credit, lending, or financial eligibility',
                'Yes — other eligibility or access decisions',
                'Yes — personalization or recommendations only',
                'No automated decisions about individuals',
              ].map((option) => (
                <label key={option} className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="radio"
                    name="makesDecisionsAboutIndividuals"
                    value={option}
                    checked={formData.makesDecisionsAboutIndividuals === option}
                    onChange={(e) => updateFormData('makesDecisionsAboutIndividuals', e.target.value)}
                    className="w-4 h-4 text-blue-600"
                  />
                  <span className="text-gray-700">{option}</span>
                </label>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );

  const renderSection4 = () => (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          11. Does your company collect, store, or process personal data? <span className="text-red-500">*</span>
        </label>
        <div className="space-y-2">
          {['Yes', 'No'].map((option) => (
            <label key={option} className="flex items-center space-x-2 cursor-pointer">
              <input
                type="radio"
                name="collectsPersonalData"
                value={option}
                checked={formData.collectsPersonalData === option}
                onChange={(e) => updateFormData('collectsPersonalData', e.target.value)}
                className="w-4 h-4 text-blue-600"
              />
              <span className="text-gray-700">{option}</span>
            </label>
          ))}
        </div>
      </div>

      {formData.collectsPersonalData === 'Yes' && (
        <>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              12. Does this include sensitive personal data? <span className="text-red-500">*</span>
            </label>
            <div className="space-y-2">
              {[
                'Yes — financial data',
                'Yes — health data',
                'Yes — biometric data',
                'Yes — other sensitive categories',
                'No sensitive data',
              ].map((option) => (
                <label key={option} className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.sensitiveDataTypes.includes(option)}
                    onChange={() => toggleArrayField('sensitiveDataTypes', option)}
                    className="w-4 h-4 text-blue-600"
                  />
                  <span className="text-gray-700">{option}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              13. Do you transfer personal data across borders? <span className="text-red-500">*</span>
            </label>
            <div className="space-y-2">
              {['Yes', 'No', 'Uncertain'].map((option) => (
                <label key={option} className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="radio"
                    name="transfersDataAcrossBorders"
                    value={option}
                    checked={formData.transfersDataAcrossBorders === option}
                    onChange={(e) => updateFormData('transfersDataAcrossBorders', e.target.value)}
                    className="w-4 h-4 text-blue-600"
                  />
                  <span className="text-gray-700">{option}</span>
                </label>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );

  const renderSection5 = () => (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          14. Do you issue, manage, or facilitate transactions in digital assets or tokens? <span className="text-red-500">*</span>
        </label>
        <div className="space-y-2">
          {['Yes', 'No'].map((option) => (
            <label key={option} className="flex items-center space-x-2 cursor-pointer">
              <input
                type="radio"
                name="issuesDigitalAssets"
                value={option}
                checked={formData.issuesDigitalAssets === option}
                onChange={(e) => updateFormData('issuesDigitalAssets', e.target.value)}
                className="w-4 h-4 text-blue-600"
              />
              <span className="text-gray-700">{option}</span>
            </label>
          ))}
        </div>
      </div>

      {formData.issuesDigitalAssets === 'Yes' && (
        <>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              15. Do you provide custodial services or operate crypto wallets? <span className="text-red-500">*</span>
            </label>
            <div className="space-y-2">
              {['Yes', 'No'].map((option) => (
                <label key={option} className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="radio"
                    name="providesCustodialServices"
                    value={option}
                    checked={formData.providesCustodialServices === option}
                    onChange={(e) => updateFormData('providesCustodialServices', e.target.value)}
                    className="w-4 h-4 text-blue-600"
                  />
                  <span className="text-gray-700">{option}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              16. Do you use a DAO or decentralized governance structure? <span className="text-red-500">*</span>
            </label>
            <div className="space-y-2">
              {['Yes', 'No'].map((option) => (
                <label key={option} className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="radio"
                    name="usesDAO"
                    value={option}
                    checked={formData.usesDAO === option}
                    onChange={(e) => updateFormData('usesDAO', e.target.value)}
                    className="w-4 h-4 text-blue-600"
                  />
                  <span className="text-gray-700">{option}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              17. Are you registered with any financial regulator? <span className="text-red-500">*</span>
            </label>
            <div className="space-y-2">
              {['Yes — specify', 'No', 'Application pending'].map((option) => (
                <label key={option} className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="radio"
                    name="registeredWithFinancialRegulator"
                    value={option}
                    checked={formData.registeredWithFinancialRegulator === option}
                    onChange={(e) => updateFormData('registeredWithFinancialRegulator', e.target.value)}
                    className="w-4 h-4 text-blue-600"
                  />
                  <span className="text-gray-700">{option}</span>
                </label>
              ))}
              {formData.registeredWithFinancialRegulator === 'Yes — specify' && (
                <Input
                  type="text"
                  value={formData.financialRegulatorDetails}
                  onChange={(e) => updateFormData('financialRegulatorDetails', e.target.value)}
                  placeholder="e.g., SEC, CFTC, FinCEN, state MTL, FCA"
                  className="w-full mt-2"
                />
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );

  const renderSection6 = () => (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          18. Who holds primary responsibility for regulatory oversight at the company? <span className="text-red-500">*</span>
        </label>
        <div className="space-y-2">
          {[
            'General Counsel',
            'Chief Compliance Officer',
            'CEO / Founder',
            'Head of Risk / Legal Operations',
            'Shared responsibility (multiple functions)',
            'Outside counsel (no internal function)',
            'Other',
          ].map((option) => (
            <label key={option} className="flex items-center space-x-2 cursor-pointer">
              <input
                type="radio"
                name="regulatoryOversightRole"
                value={option}
                checked={formData.regulatoryOversightRole === option}
                onChange={(e) => updateFormData('regulatoryOversightRole', e.target.value)}
                className="w-4 h-4 text-blue-600"
              />
              <span className="text-gray-700">{option}</span>
            </label>
          ))}
          {formData.regulatoryOversightRole === 'Other' && (
            <Input
              type="text"
              value={formData.otherOversightRole}
              onChange={(e) => updateFormData('otherOversightRole', e.target.value)}
              placeholder="Specify other role"
              className="w-full mt-2"
            />
          )}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          19. Have you raised capital from institutional investors? <span className="text-red-500">*</span>
        </label>
        <div className="space-y-2">
          {['Yes', 'No'].map((option) => (
            <label key={option} className="flex items-center space-x-2 cursor-pointer">
              <input
                type="radio"
                name="raisedInstitutionalCapital"
                value={option}
                checked={formData.raisedInstitutionalCapital === option}
                onChange={(e) => updateFormData('raisedInstitutionalCapital', e.target.value)}
                className="w-4 h-4 text-blue-600"
              />
              <span className="text-gray-700">{option}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          20. In one sentence, describe what your company does: <span className="text-red-500">*</span>
        </label>
        <textarea
          value={formData.companyDescription}
          onChange={(e) => updateFormData('companyDescription', e.target.value)}
          placeholder="Enter a brief description of your company"
          rows={4}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>
    </div>
  );

  const renderSection7 = () => (
    <div className="space-y-6">
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
        <p className="text-sm text-gray-700 mb-4">
          By submitting this questionnaire, you confirm:
        </p>
        <div className="space-y-3">
          <label className="flex items-start space-x-2 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.informationAccurate}
              onChange={(e) => updateFormData('informationAccurate', e.target.checked)}
              className="w-4 h-4 text-blue-600 mt-1"
            />
            <span className="text-gray-700 text-sm">
              The information provided is accurate to the best of my knowledge
            </span>
          </label>
          <label className="flex items-start space-x-2 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.understandsAwarenessNotCompliance}
              onChange={(e) => updateFormData('understandsAwarenessNotCompliance', e.target.checked)}
              className="w-4 h-4 text-blue-600 mt-1"
            />
            <span className="text-gray-700 text-sm">
              I understand this record documents regulatory awareness, not compliance status
            </span>
          </label>
          <label className="flex items-start space-x-2 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.acknowledgesNotLegalAdvice}
              onChange={(e) => updateFormData('acknowledgesNotLegalAdvice', e.target.checked)}
              className="w-4 h-4 text-blue-600 mt-1"
            />
            <span className="text-gray-700 text-sm">
              I acknowledge this is not legal advice
            </span>
          </label>
        </div>
        <p className="text-xs text-gray-600 mt-4">
          This record reflects declared facts and publicly observable regulatory and enforcement information as of the stated date.
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Submitted by: <span className="text-red-500">*</span>
        </label>
        <Input
          type="text"
          value={formData.submittedBy}
          onChange={(e) => updateFormData('submittedBy', e.target.value)}
          placeholder="Your name"
          className="w-full"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Date:
        </label>
        <Input
          type="date"
          value={formData.submissionDate}
          onChange={(e) => updateFormData('submissionDate', e.target.value)}
          className="w-full"
        />
      </div>

      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mt-6">
        <p className="text-xs text-gray-600">
          DigitalRegIntel will use these inputs to generate your Digital Regulatory Supervision Record. No sensitive operational data, customer information, or proprietary details are required.
        </p>
      </div>
    </div>
  );

  const renderCurrentSection = () => {
    switch (currentSection) {
      case 1:
        return renderSection1();
      case 2:
        return renderSection2();
      case 3:
        return renderSection3();
      case 4:
        return renderSection4();
      case 5:
        return renderSection5();
      case 6:
        return renderSection6();
      case 7:
        return renderSection7();
      default:
        return null;
    }
  };

  const sectionTitles = [
    'Company & Purpose',
    'Operating Profile',
    'AI & Automated Systems',
    'Data Handling',
    'Digital Assets & Financial Services',
    'Governance Context',
    'Submission',
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => router.back()}
            className="flex items-center text-gray-600 hover:text-gray-900 mb-4"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back
          </button>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Digital Regulatory Supervision Record (DRSR) — Supervisory Intake
          </h1>
          <p className="text-gray-600">
            Estimated completion time: 8–10 minutes
          </p>
        </div>

        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-gray-700">
              Section {currentSection} of {totalSections}: {sectionTitles[currentSection - 1]}
            </span>
            <span className="text-sm text-gray-500">
              {Math.round((currentSection / totalSections) * 100)}% Complete
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${(currentSection / totalSections) * 100}%` }}
            />
          </div>
        </div>

        {/* Form Section */}
        <div className="bg-white rounded-lg shadow-md p-6 md:p-8 mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">
            Section {currentSection}: {sectionTitles[currentSection - 1]}
          </h2>
          {renderCurrentSection()}
        </div>

        {/* Navigation Buttons */}
        <div className="flex justify-between items-center">
          <button
            onClick={handleBack}
            disabled={currentSection === 1}
            className={`px-6 py-2 rounded-lg font-medium ${
              currentSection === 1
                ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            Previous
          </button>

          {currentSection < totalSections ? (
            <button
              onClick={handleNext}
              className="px-6 py-2 bg-blue-600 text-[#FFFFFF] rounded-lg font-medium hover:bg-blue-700"
            >
              Next
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="px-6 py-2 bg-blue-600 text-[#FFFFFF] rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
            >
              {loading ? (
                <>
                  <Loader />
                  <span className="ml-2">Submitting...</span>
                </>
              ) : (
                'Submit DRSR'
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

