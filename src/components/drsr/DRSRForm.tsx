'use client';
import { useState, useEffect } from 'react';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Loader from '../ui/Loader';
import toast from 'react-hot-toast';
import { Input } from '../ui/input';

interface SponsorBankEntry {
  bankName: string;
  relationshipType: string;
  effectiveDate: string;
}

interface DRSRFormData {
  // A: Company
  companyName: string;
  companyWebsite: string;
  companyDescription: string;

  // B: Record framing
  recordType: string;
  recordDate: string;
  recordDateConfirmed: boolean;

  // C: Supervisory owner
  supervisoryOwnerName: string;
  supervisoryOwnerRole: string;
  supervisoryOwnerRoleOther: string;
  supervisoryOwnerAuthorityConfirmed: boolean;

  // D: Sector & jurisdiction
  sectors: string[];
  otherSector: string;
  jurisdictions: string[];
  otherJurisdiction: string;
  primaryCustomers: string;

  // E: BaaS / Sponsor bank
  hasSponsorBank: string;
  sponsorBanks: SponsorBankEntry[];

  // F: Services performed
  servicesPerformed: string[];

  // G: AI systems
  usesAI: string;
  aiCapabilities: string[];
  euAIExposure: string;
  aiTrainedOnPublicData: string;
  makesDecisionsAboutIndividuals: string;

  // H: Digital assets
  issuesDigitalAssets: string;
  digitalAssetActivities: string[];
  custodyDeclaration: string;

  // Data handling
  collectsPersonalData: string;
  sensitiveDataTypes: string[];
  transfersDataAcrossBorders: string;

  // Operational scale
  monthlyTransactionVolume: string;
  endUserAccountCount: string;
  platformClientCount: string;

  // Governance
  raisedInstitutionalCapital: string;

  // Attestation
  informationAccurate: boolean;
  understandsAwarenessNotCompliance: boolean;
  acknowledgesNotLegalAdvice: boolean;
  submittedBy: string;
  submittedByTitle: string;
}

const SECTOR_OPTIONS = [
  'AI / Machine Learning',
  'Blockchain / Web3',
  'Decentralized Finance (DeFi)',
  'Cryptocurrency / Digital Assets',
  'Fintech (non-crypto)',
  'BaaS / Embedded Finance',
  'Platform / Marketplace',
];

const JURISDICTION_OPTIONS = [
  'United States', 'European Union', 'United Kingdom', 'Canada', 'Australia', 'Singapore',
];

const BAAS_SERVICE_OPTIONS = [
  'Payments processing / settlement',
  'AML/KYC services (performed for partner)',
  'Program management',
  'Deposit product enablement',
  'Lending enablement / origination support',
  'Card issuance / BIN sponsorship',
  'Funds custody / ledgering',
  'Consumer-facing interface',
];

const AI_CAPABILITY_OPTIONS = [
  'Predictive analytics / forecasting',
  'Decision support / optimization',
  'NLP / document analysis',
  'Generative AI features',
  'Computer vision / biometrics',
  'Automated consumer decisioning',
  'HR / employment screening',
  'Foundation model development',
];

const DIGITAL_ASSET_OPTIONS = [
  'Transaction facilitation / settlement',
  'Protocol-level infrastructure',
  'Wallet / key management services',
  'Custody of customer assets',
  'Exchange / trading venue',
  'Token issuance (utility / governance)',
  'Token issuance (security / investment)',
  'Stablecoin issuance',
  'Staking-as-a-service',
];

function isBaaSSelected(sectors: string[]): boolean {
  return sectors.some(s => s.toLowerCase().includes('fintech') || s.toLowerCase().includes('baas') || s.toLowerCase().includes('embedded'));
}
function isAISelected(sectors: string[]): boolean {
  return sectors.some(s => s.toLowerCase().includes('ai') || s.toLowerCase().includes('machine learning'));
}
function isCryptoSelected(sectors: string[]): boolean {
  return sectors.some(s => s.toLowerCase().includes('crypto') || s.toLowerCase().includes('defi') || s.toLowerCase().includes('blockchain') || s.toLowerCase().includes('web3') || s.toLowerCase().includes('digital asset'));
}

export default function DRSRForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [profileLoaded, setProfileLoaded] = useState(false);
  const [currentSection, setCurrentSection] = useState(1);
  const [formData, setFormData] = useState<DRSRFormData>({
    companyName: '', companyWebsite: '', companyDescription: '',
    recordType: '', recordDate: new Date().toISOString().split('T')[0], recordDateConfirmed: false,
    supervisoryOwnerName: '', supervisoryOwnerRole: '', supervisoryOwnerRoleOther: '', supervisoryOwnerAuthorityConfirmed: false,
    sectors: [], otherSector: '', jurisdictions: [], otherJurisdiction: '', primaryCustomers: '',
    hasSponsorBank: '', sponsorBanks: [{ bankName: '', relationshipType: 'BaaS Sponsor', effectiveDate: '' }],
    servicesPerformed: [],
    usesAI: '', aiCapabilities: [], euAIExposure: '', aiTrainedOnPublicData: '', makesDecisionsAboutIndividuals: '',
    issuesDigitalAssets: '', digitalAssetActivities: [], custodyDeclaration: '',
    collectsPersonalData: '', sensitiveDataTypes: [], transfersDataAcrossBorders: '',
    monthlyTransactionVolume: '', endUserAccountCount: '', platformClientCount: '',
    raisedInstitutionalCapital: '',
    informationAccurate: false, understandsAwarenessNotCompliance: false, acknowledgesNotLegalAdvice: false,
    submittedBy: '', submittedByTitle: '',
  });

  // Load saved company profile on mount
  useEffect(() => {
    const loadProfile = async () => {
      try {
        const storedUser = localStorage.getItem('user');
        if (!storedUser) return;
        const user = JSON.parse(storedUser);
        const token = localStorage.getItem('access_token');
        const res = await fetch(`/api/drsr/profile?userId=${user.id}`, { headers: { Authorization: `Bearer ${token}` } });
        if (!res.ok) return;
        const { data: p } = await res.json();
        if (!p) return;
        setFormData(prev => ({
          ...prev,
          companyName: p.company_name || prev.companyName,
          companyWebsite: p.company_website || prev.companyWebsite,
          companyDescription: p.company_description || prev.companyDescription,
          supervisoryOwnerName: p.supervisory_owner_name || prev.supervisoryOwnerName,
          supervisoryOwnerRole: p.supervisory_owner_role || prev.supervisoryOwnerRole,
          supervisoryOwnerRoleOther: p.supervisory_owner_role_other || prev.supervisoryOwnerRoleOther,
          sectors: p.sectors?.length ? p.sectors : prev.sectors,
          jurisdictions: p.jurisdictions?.length ? p.jurisdictions : prev.jurisdictions,
          primaryCustomers: p.primary_customers || prev.primaryCustomers,
          hasSponsorBank: p.has_sponsor_bank ? 'Yes' : (p.has_sponsor_bank === false ? 'No' : prev.hasSponsorBank),
          sponsorBanks: p.sponsor_banks?.length ? p.sponsor_banks.map((b: any) => ({ bankName: b.bank_name || '', relationshipType: b.relationship_type || 'BaaS Sponsor', effectiveDate: b.effective_date || '' })) : prev.sponsorBanks,
          servicesPerformed: p.services_performed?.length ? p.services_performed : prev.servicesPerformed,
          usesAI: p.uses_ai || prev.usesAI,
          aiCapabilities: p.ai_capabilities?.length ? p.ai_capabilities : prev.aiCapabilities,
          euAIExposure: p.eu_ai_exposure || prev.euAIExposure,
          aiTrainedOnPublicData: p.ai_trained_on_public_data || prev.aiTrainedOnPublicData,
          makesDecisionsAboutIndividuals: p.makes_decisions_about_individuals || prev.makesDecisionsAboutIndividuals,
          issuesDigitalAssets: p.issues_digital_assets || prev.issuesDigitalAssets,
          digitalAssetActivities: p.digital_asset_activities?.length ? p.digital_asset_activities : prev.digitalAssetActivities,
          custodyDeclaration: p.custody_declaration || prev.custodyDeclaration,
          collectsPersonalData: p.collects_personal_data || prev.collectsPersonalData,
          sensitiveDataTypes: p.sensitive_data_types?.length ? p.sensitive_data_types : prev.sensitiveDataTypes,
          transfersDataAcrossBorders: p.transfers_data_across_borders || prev.transfersDataAcrossBorders,
          monthlyTransactionVolume: p.monthly_transaction_volume || prev.monthlyTransactionVolume,
          endUserAccountCount: p.end_user_account_count || prev.endUserAccountCount,
          platformClientCount: p.platform_client_count || prev.platformClientCount,
          raisedInstitutionalCapital: p.raised_institutional_capital || prev.raisedInstitutionalCapital,
        }));
        setProfileLoaded(true);
        toast.success('Company profile loaded');
      } catch { /* no profile yet */ }
    };
    loadProfile();
  }, []);

  const update = (field: keyof DRSRFormData, value: any) => setFormData(prev => ({ ...prev, [field]: value }));

  const toggleArr = (field: 'sectors' | 'jurisdictions' | 'sensitiveDataTypes' | 'servicesPerformed' | 'aiCapabilities' | 'digitalAssetActivities', value: string) => {
    setFormData(prev => {
      const arr = (prev[field] as string[]) || [];
      return { ...prev, [field]: arr.includes(value) ? arr.filter(v => v !== value) : [...arr, value] };
    });
  };

  const addSponsorBank = () => {
    setFormData(prev => ({
      ...prev,
      sponsorBanks: [...prev.sponsorBanks, { bankName: '', relationshipType: 'BaaS Sponsor', effectiveDate: '' }],
    }));
  };

  const updateSponsorBank = (idx: number, field: keyof SponsorBankEntry, value: string) => {
    setFormData(prev => {
      const banks = [...prev.sponsorBanks];
      banks[idx] = { ...banks[idx], [field]: value };
      return { ...prev, sponsorBanks: banks };
    });
  };

  const removeSponsorBank = (idx: number) => {
    setFormData(prev => ({
      ...prev,
      sponsorBanks: prev.sponsorBanks.filter((_, i) => i !== idx),
    }));
  };

  // Dynamic section list based on sector selection
  const getSections = () => {
    const sections: { key: string; title: string }[] = [
      { key: 'company', title: 'Company Identification' },
      { key: 'framing', title: 'Record Framing' },
      { key: 'owner', title: 'Supervisory Owner' },
      { key: 'sector', title: 'Industry & Jurisdiction' },
    ];
    if (isBaaSSelected(formData.sectors)) {
      sections.push({ key: 'baas', title: 'BaaS / Sponsor Bank' });
      if (formData.hasSponsorBank === 'Yes') {
        sections.push({ key: 'services', title: 'Services Performed' });
      }
    }
    if (isAISelected(formData.sectors)) {
      sections.push({ key: 'ai', title: 'AI & Algorithmic Systems' });
    }
    if (isCryptoSelected(formData.sectors)) {
      sections.push({ key: 'crypto', title: 'Digital Assets' });
    }
    sections.push({ key: 'data', title: 'Data Handling' });
    sections.push({ key: 'scale', title: 'Operational Scale' });
    sections.push({ key: 'governance', title: 'Governance' });
    sections.push({ key: 'attestation', title: 'Attestation & Submission' });
    return sections;
  };

  const sections = getSections();
  const totalSections = sections.length;
  const currentKey = sections[currentSection - 1]?.key;

  const handleNext = () => {
    if (currentSection < totalSections) {
      setCurrentSection(currentSection + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };
  const handleBack = () => {
    if (currentSection > 1) {
      setCurrentSection(currentSection - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSubmit = async () => {
    if (!formData.informationAccurate || !formData.understandsAwarenessNotCompliance || !formData.acknowledgesNotLegalAdvice) {
      toast.error('Please confirm all acknowledgments');
      return;
    }
    if (!formData.submittedBy.trim()) {
      toast.error('Please provide your name');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const storedUser = localStorage.getItem('user');
      const user = storedUser ? JSON.parse(storedUser) : null;
      if (!user) { toast.error('Please log in'); router.push('/auth/login'); return; }

      const response = await fetch('/api/drsr/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ ...formData, userId: user.id }),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || 'Submission failed');
      }

      // Save company profile for future DRSRs
      fetch('/api/drsr/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ ...formData, userId: user.id }),
      }).catch(() => {});

      const result = await response.json();
      toast.success('DRSR generated successfully!');
      router.push(result.drsrId ? `/drsr/${result.drsrId}` : '/drsr');
    } catch (error: any) {
      toast.error(error.message || 'Submission failed');
    } finally {
      setLoading(false);
    }
  };

  // --- Render helpers ---
  const RadioGroup = ({ name, options, value, onChange }: { name: string; options: string[]; value: string; onChange: (v: string) => void }) => (
    <div className="space-y-2">
      {options.map(opt => (
        <label key={opt} className="flex items-center space-x-2 cursor-pointer">
          <input type="radio" name={name} value={opt} checked={value === opt} onChange={() => onChange(opt)} className="w-4 h-4 text-blue-600" />
          <span className="text-gray-700">{opt}</span>
        </label>
      ))}
    </div>
  );

  const CheckboxGroup = ({ options, selected, onToggle }: { options: string[]; selected: string[]; onToggle: (v: string) => void }) => (
    <div className="space-y-2">
      {options.map(opt => (
        <label key={opt} className="flex items-center space-x-2 cursor-pointer">
          <input type="checkbox" checked={selected.includes(opt)} onChange={() => onToggle(opt)} className="w-4 h-4 text-blue-600" />
          <span className="text-gray-700">{opt}</span>
        </label>
      ))}
    </div>
  );

  const FieldLabel = ({ children, required }: { children: React.ReactNode; required?: boolean }) => (
    <label className="block text-sm font-medium text-gray-700 mb-2">
      {children} {required && <span className="text-red-500">*</span>}
    </label>
  );

  // --- Section renderers ---
  const renderCompany = () => (
    <div className="space-y-6">
      <div><FieldLabel required>Company Name</FieldLabel><Input value={formData.companyName} onChange={e => update('companyName', e.target.value)} placeholder="Enter company name" className="w-full" /></div>
      <div><FieldLabel>Company Website</FieldLabel><Input value={formData.companyWebsite} onChange={e => update('companyWebsite', e.target.value)} placeholder="https://example.com" className="w-full" /></div>
      <div><FieldLabel required>Brief Description (what your company does)</FieldLabel><textarea value={formData.companyDescription} onChange={e => update('companyDescription', e.target.value)} placeholder="One sentence describing what your company does" rows={3} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" maxLength={500} /></div>
    </div>
  );

  const renderFraming = () => (
    <div className="space-y-6">
      <div>
        <FieldLabel required>Record Type</FieldLabel>
        <RadioGroup name="recordType" value={formData.recordType} onChange={v => update('recordType', v)} options={[
          'Baseline Regulatory Supervision Record', 'Board/Audit Committee Oversight', 'Investor/Financing Diligence',
          'Bank Partner/Enterprise Customer Review', 'Anticipated Regulatory Inquiry', 'M&A Preparation',
        ]} />
      </div>
      <div>
        <FieldLabel>Record Date</FieldLabel>
        <Input type="date" value={formData.recordDate} onChange={e => update('recordDate', e.target.value)} className="w-full" />
        <label className="flex items-center space-x-2 cursor-pointer mt-2">
          <input type="checkbox" checked={formData.recordDateConfirmed} onChange={e => update('recordDateConfirmed', e.target.checked)} className="w-4 h-4 text-blue-600" />
          <span className="text-gray-700">I confirm this is a point-in-time record as of today's date</span>
        </label>
      </div>
    </div>
  );

  const renderOwner = () => (
    <div className="space-y-6">
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-sm text-gray-700">The Supervisory Owner is the individual designated by the Company to exercise and attest to supervisory judgment, regardless of formal title.</p>
      </div>
      <div><FieldLabel required>Supervisory Owner Name</FieldLabel><Input value={formData.supervisoryOwnerName} onChange={e => update('supervisoryOwnerName', e.target.value)} placeholder="Full name" className="w-full" /></div>
      <div>
        <FieldLabel required>Supervisory Owner Role</FieldLabel>
        <RadioGroup name="ownerRole" value={formData.supervisoryOwnerRole} onChange={v => update('supervisoryOwnerRole', v)} options={['Chief Operating Officer', 'General Counsel', 'Chief Compliance Officer', 'Other']} />
        {formData.supervisoryOwnerRole === 'Other' && <Input value={formData.supervisoryOwnerRoleOther} onChange={e => update('supervisoryOwnerRoleOther', e.target.value)} placeholder="Specify role" className="w-full mt-2" />}
      </div>
      <div>
        <label className="flex items-center space-x-2 cursor-pointer">
          <input type="checkbox" checked={formData.supervisoryOwnerAuthorityConfirmed} onChange={e => update('supervisoryOwnerAuthorityConfirmed', e.target.checked)} className="w-4 h-4 text-blue-600" />
          <span className="text-gray-700">This individual has authority to supervise regulatory risk across declared activities</span>
        </label>
      </div>
    </div>
  );

  const renderSector = () => (
    <div className="space-y-6">
      <div>
        <FieldLabel required>Primary Sector(s)</FieldLabel>
        <CheckboxGroup options={SECTOR_OPTIONS} selected={formData.sectors} onToggle={v => toggleArr('sectors', v)} />
        <div className="flex items-center space-x-2 mt-2">
          <input type="checkbox" checked={formData.sectors.includes('Other')} onChange={() => toggleArr('sectors', 'Other')} className="w-4 h-4 text-blue-600" />
          <span className="text-gray-700">Other:</span>
          <Input value={formData.otherSector} onChange={e => { update('otherSector', e.target.value); if (e.target.value && !formData.sectors.includes('Other')) toggleArr('sectors', 'Other'); }} placeholder="Specify" className="flex-1" />
        </div>
      </div>
      <div>
        <FieldLabel required>Markets Served</FieldLabel>
        <CheckboxGroup options={JURISDICTION_OPTIONS} selected={formData.jurisdictions} onToggle={v => toggleArr('jurisdictions', v)} />
        <div className="flex items-center space-x-2 mt-2">
          <input type="checkbox" checked={formData.jurisdictions.includes('Other')} onChange={() => toggleArr('jurisdictions', 'Other')} className="w-4 h-4 text-blue-600" />
          <span className="text-gray-700">Other:</span>
          <Input value={formData.otherJurisdiction} onChange={e => { update('otherJurisdiction', e.target.value); if (e.target.value && !formData.jurisdictions.includes('Other')) toggleArr('jurisdictions', 'Other'); }} placeholder="Specify" className="flex-1" />
        </div>
      </div>
      <div>
        <FieldLabel required>Primary Customers</FieldLabel>
        <RadioGroup name="primaryCustomers" value={formData.primaryCustomers} onChange={v => update('primaryCustomers', v)} options={[
          'Enterprise SaaS (B2B only)', 'Consumer-facing services (B2C)', 'Platform/infrastructure provider (B2B2C)',
          'Regulated financial institution partner-dependent', 'Protocol-level/decentralized infrastructure',
        ]} />
      </div>
    </div>
  );

  const renderBaaS = () => (
    <div className="space-y-6">
      <div>
        <FieldLabel required>Do you have a sponsor bank relationship?</FieldLabel>
        <RadioGroup name="hasSponsorBank" value={formData.hasSponsorBank} onChange={v => update('hasSponsorBank', v)} options={['Yes', 'No']} />
      </div>
      {formData.hasSponsorBank === 'Yes' && (
        <div>
          <FieldLabel required>Sponsor Bank Name(s)</FieldLabel>
          {formData.sponsorBanks.map((bank, idx) => (
            <div key={idx} className="border border-gray-200 rounded-lg p-4 mb-3 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-600">Bank {idx + 1}</span>
                {formData.sponsorBanks.length > 1 && (
                  <button onClick={() => removeSponsorBank(idx)} className="text-red-500 hover:text-red-700"><Trash2 className="w-4 h-4" /></button>
                )}
              </div>
              <Input value={bank.bankName} onChange={e => updateSponsorBank(idx, 'bankName', e.target.value)} placeholder="Bank name (e.g., Evolve Bank & Trust)" className="w-full" />
              <Input value={bank.effectiveDate} onChange={e => updateSponsorBank(idx, 'effectiveDate', e.target.value)} placeholder="Effective date (e.g., 03/2022)" className="w-full" />
            </div>
          ))}
          {formData.sponsorBanks.length < 5 && (
            <button onClick={addSponsorBank} className="flex items-center gap-1 text-blue-600 hover:text-blue-700 text-sm">
              <Plus className="w-4 h-4" /> Add another bank
            </button>
          )}
          <div className="mt-3 bg-yellow-50 border border-yellow-200 rounded-lg p-3">
            <p className="text-sm text-yellow-800">If your sponsor bank has a known consent order (Evolve, Cross River, Blue Ridge), it will be automatically flagged in your DRSR.</p>
          </div>
        </div>
      )}
    </div>
  );

  const renderServices = () => (
    <div className="space-y-6">
      <div>
        <FieldLabel required>Services Performed (select all that apply)</FieldLabel>
        <CheckboxGroup options={BAAS_SERVICE_OPTIONS} selected={formData.servicesPerformed} onToggle={v => toggleArr('servicesPerformed', v)} />
      </div>
    </div>
  );

  const renderAI = () => (
    <div className="space-y-6">
      <div>
        <FieldLabel required>Does your company develop or deploy AI systems?</FieldLabel>
        <RadioGroup name="usesAI" value={formData.usesAI} onChange={v => update('usesAI', v)} options={['Yes', 'No']} />
      </div>
      {formData.usesAI === 'Yes' && (
        <>
          <div><FieldLabel>AI Capabilities (select all that apply)</FieldLabel><CheckboxGroup options={AI_CAPABILITY_OPTIONS} selected={formData.aiCapabilities} onToggle={v => toggleArr('aiCapabilities', v)} /></div>
          <div><FieldLabel>EU AI Exposure</FieldLabel><RadioGroup name="euAIExposure" value={formData.euAIExposure} onChange={v => update('euAIExposure', v)} options={['We provide AI systems to EU customers', 'We do not serve EU customers with AI systems']} /></div>
          <div>
            <FieldLabel>Are your AI models trained on publicly available data?</FieldLabel>
            <RadioGroup name="aiTrainedOnPublicData" value={formData.aiTrainedOnPublicData} onChange={v => update('aiTrainedOnPublicData', v)} options={['Yes', 'No', 'Unknown / mixed sources']} />
          </div>
          <div>
            <FieldLabel>Does your product make decisions about individuals?</FieldLabel>
            <RadioGroup name="makesDecisionsAboutIndividuals" value={formData.makesDecisionsAboutIndividuals} onChange={v => update('makesDecisionsAboutIndividuals', v)} options={[
              'Yes — employment-related decisions', 'Yes — credit, lending, or financial eligibility',
              'Yes — other eligibility or access decisions', 'Yes — personalization or recommendations only',
              'No automated decisions about individuals',
            ]} />
          </div>
        </>
      )}
    </div>
  );

  const renderCrypto = () => (
    <div className="space-y-6">
      <div>
        <FieldLabel required>Does your company engage in digital asset activities?</FieldLabel>
        <RadioGroup name="issuesDigitalAssets" value={formData.issuesDigitalAssets} onChange={v => update('issuesDigitalAssets', v)} options={['Yes', 'No']} />
      </div>
      {formData.issuesDigitalAssets === 'Yes' && (
        <>
          <div><FieldLabel>Digital Asset Activities (select all)</FieldLabel><CheckboxGroup options={DIGITAL_ASSET_OPTIONS} selected={formData.digitalAssetActivities} onToggle={v => toggleArr('digitalAssetActivities', v)} /></div>
          <div>
            <FieldLabel>Custody Declaration</FieldLabel>
            <RadioGroup name="custodyDeclaration" value={formData.custodyDeclaration} onChange={v => update('custodyDeclaration', v)} options={['Non-custodial only', 'Custodial', 'Hybrid', 'Not applicable']} />
          </div>
        </>
      )}
    </div>
  );

  const renderData = () => (
    <div className="space-y-6">
      <div>
        <FieldLabel required>Does your company collect personal data?</FieldLabel>
        <RadioGroup name="collectsPersonalData" value={formData.collectsPersonalData} onChange={v => update('collectsPersonalData', v)} options={['Yes', 'No']} />
      </div>
      {formData.collectsPersonalData === 'Yes' && (
        <>
          <div>
            <FieldLabel>Sensitive data types (select all that apply)</FieldLabel>
            <CheckboxGroup options={['Financial data', 'Health data', 'Biometric data', 'Other sensitive categories', 'No sensitive data']} selected={formData.sensitiveDataTypes} onToggle={v => toggleArr('sensitiveDataTypes', v)} />
          </div>
          <div>
            <FieldLabel>Cross-border data transfers?</FieldLabel>
            <RadioGroup name="transfersDataAcrossBorders" value={formData.transfersDataAcrossBorders} onChange={v => update('transfersDataAcrossBorders', v)} options={['Yes', 'No', 'Uncertain']} />
          </div>
        </>
      )}
    </div>
  );

  const renderScale = () => (
    <div className="space-y-6">
      <p className="text-sm text-gray-600">These questions improve materiality assessment. Skip if data is not available.</p>
      <div>
        <FieldLabel>Monthly transaction volume (if payments processing)</FieldLabel>
        <RadioGroup name="monthlyTransactionVolume" value={formData.monthlyTransactionVolume} onChange={v => update('monthlyTransactionVolume', v)} options={['< $10M', '$10M-$50M', '$50M-$100M', '> $100M', 'Not applicable']} />
      </div>
      <div>
        <FieldLabel>End-user account count (if deposit enablement)</FieldLabel>
        <RadioGroup name="endUserAccountCount" value={formData.endUserAccountCount} onChange={v => update('endUserAccountCount', v)} options={['< 10,000', '10,000-50,000', '50,000-100,000', '> 100,000', 'Not applicable']} />
      </div>
      <div>
        <FieldLabel>Number of platform clients (if B2B/B2B2C)</FieldLabel>
        <RadioGroup name="platformClientCount" value={formData.platformClientCount} onChange={v => update('platformClientCount', v)} options={['< 10', '10-25', '25-50', '> 50', 'Not applicable']} />
      </div>
    </div>
  );

  const renderGovernance = () => (
    <div className="space-y-6">
      <div>
        <FieldLabel required>Have you raised capital from institutional investors?</FieldLabel>
        <RadioGroup name="raisedInstitutionalCapital" value={formData.raisedInstitutionalCapital} onChange={v => update('raisedInstitutionalCapital', v)} options={['Yes', 'No']} />
      </div>
    </div>
  );

  const renderAttestation = () => (
    <div className="space-y-6">
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-sm text-gray-700 mb-4">By submitting this intake, you confirm:</p>
        <div className="space-y-3">
          <label className="flex items-start space-x-2 cursor-pointer">
            <input type="checkbox" checked={formData.informationAccurate} onChange={e => update('informationAccurate', e.target.checked)} className="w-4 h-4 text-blue-600 mt-1" />
            <span className="text-gray-700 text-sm">The information provided is accurate to the best of my knowledge as of the record date</span>
          </label>
          <label className="flex items-start space-x-2 cursor-pointer">
            <input type="checkbox" checked={formData.understandsAwarenessNotCompliance} onChange={e => update('understandsAwarenessNotCompliance', e.target.checked)} className="w-4 h-4 text-blue-600 mt-1" />
            <span className="text-gray-700 text-sm">This record documents supervisory awareness and does not certify compliance</span>
          </label>
          <label className="flex items-start space-x-2 cursor-pointer">
            <input type="checkbox" checked={formData.acknowledgesNotLegalAdvice} onChange={e => update('acknowledgesNotLegalAdvice', e.target.checked)} className="w-4 h-4 text-blue-600 mt-1" />
            <span className="text-gray-700 text-sm">This is not legal advice and does not replace advice of counsel</span>
          </label>
        </div>
      </div>
      <div><FieldLabel required>Submitted by (name)</FieldLabel><Input value={formData.submittedBy} onChange={e => update('submittedBy', e.target.value)} placeholder="Your full name" className="w-full" /></div>
      <div><FieldLabel>Title</FieldLabel><Input value={formData.submittedByTitle} onChange={e => update('submittedByTitle', e.target.value)} placeholder="Your title" className="w-full" /></div>
    </div>
  );

  const renderCurrentSection = () => {
    switch (currentKey) {
      case 'company': return renderCompany();
      case 'framing': return renderFraming();
      case 'owner': return renderOwner();
      case 'sector': return renderSector();
      case 'baas': return renderBaaS();
      case 'services': return renderServices();
      case 'ai': return renderAI();
      case 'crypto': return renderCrypto();
      case 'data': return renderData();
      case 'scale': return renderScale();
      case 'governance': return renderGovernance();
      case 'attestation': return renderAttestation();
      default: return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <button onClick={() => router.back()} className="flex items-center text-gray-600 hover:text-gray-900 mb-4">
            <ArrowLeft className="w-5 h-5 mr-2" /> Back
          </button>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">DRSR — Supervisory Intake</h1>
          <p className="text-gray-600">Estimated completion time: {profileLoaded ? '5\u201310 minutes (profile loaded)' : '10\u201315 minutes'}</p>
          {profileLoaded && (
            <div className="mt-2 bg-green-50 border border-green-200 rounded-lg px-4 py-2 text-sm text-green-800">
              Your company profile has been pre-populated from your last DRSR. Review and update any changes before submitting.
            </div>
          )}
        </div>

        <div className="mb-8">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-gray-700">Section {currentSection} of {totalSections}: {sections[currentSection - 1]?.title}</span>
            <span className="text-sm text-gray-500">{Math.round((currentSection / totalSections) * 100)}% Complete</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div className="bg-blue-600 h-2 rounded-full transition-all duration-300" style={{ width: `${(currentSection / totalSections) * 100}%` }} />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 md:p-8 mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">{sections[currentSection - 1]?.title}</h2>
          {renderCurrentSection()}
        </div>

        <div className="flex justify-between items-center">
          <button onClick={handleBack} disabled={currentSection === 1} className={`px-6 py-2 rounded-lg font-medium ${currentSection === 1 ? 'bg-gray-200 text-gray-400 cursor-not-allowed' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}>
            Previous
          </button>
          {currentSection < totalSections ? (
            <button onClick={handleNext} className="px-6 py-2 bg-blue-600 text-[#FFFFFF] rounded-lg font-medium hover:bg-blue-700">Next</button>
          ) : (
            <button onClick={handleSubmit} disabled={loading} className="px-6 py-2 bg-blue-600 text-[#FFFFFF] rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 flex items-center">
              {loading ? <><Loader /><span className="ml-2">Generating DRSR...</span></> : 'Submit & Generate DRSR'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
