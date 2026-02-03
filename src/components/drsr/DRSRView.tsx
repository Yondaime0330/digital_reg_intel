'use client';
import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, Calendar, Building2, User, FileText, Download, Loader2, Eye, X } from 'lucide-react';
import Loader from '../ui/Loader';
import toast from 'react-hot-toast';

interface DRSRData {
  _id: string;
  company_name: string;
  company_website?: string;
  purpose: string;
  record_date: string;
  record_date_confirmed: boolean;
  sectors: string[];
  other_sector?: string;
  jurisdictions: string[];
  other_jurisdiction?: string;
  primary_customers: string;
  uses_ai?: string;
  ai_trained_on_public_data?: string;
  makes_decisions_about_individuals?: string;
  collects_personal_data?: string;
  sensitive_data_types: string[];
  transfers_data_across_borders?: string;
  issues_digital_assets?: string;
  provides_custodial_services?: string;
  uses_dao?: string;
  registered_with_financial_regulator?: string;
  financial_regulator_details?: string;
  regulatory_oversight_role: string;
  other_oversight_role?: string;
  raised_institutional_capital: string;
  company_description: string;
  information_accurate: boolean;
  understands_awareness_not_compliance: boolean;
  acknowledges_not_legal_advice: boolean;
  submitted_by: string;
  submission_date: string;
  created_at: string;
}

interface DRSRViewProps {
  drsrId?: string;
}

export default function DRSRView({ drsrId: propDrsrId }: DRSRViewProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [previewing, setPreviewing] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [drsr, setDrsr] = useState<DRSRData | null>(null);
  
  // Use prop if provided, otherwise fall back to search params (for backward compatibility)
  const drsrId = propDrsrId || searchParams.get('id');
  useEffect(() => {
    if (!drsrId) {
      toast.error('DRSR ID is required');
      router.push('/drsr');
      return;
    }

    fetchDRSR();
  }, [drsrId]);

  const fetchDRSR = async () => {
    setLoading(true);
    const token = localStorage.getItem('access_token');

    try {
      const response = await fetch(`/api/drsr/${drsrId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const result = await response.json();
        setDrsr(result.data);
      } else {
        const errorData = await response.json();
        toast.error(errorData.error || 'Failed to fetch DRSR');
        router.push('/drsr');
      }
    } catch (error) {
      console.error('Error fetching DRSR:', error);
      toast.error('An error occurred while fetching DRSR');
      router.push('/drsr');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  // Generate record ID display
  const generateRecordId = () => {
    if (!drsr) return '';
    const year = new Date(drsr.created_at).getFullYear();
    const shortId = drsr._id.slice(-5).toUpperCase();
    return `DRSR-${year}-${shortId}`;
  };

  const handleDownloadPDF = async () => {
    if (!drsrId) return;
    
    setDownloading(true);
    try {
      const response = await fetch(`/api/drsr/${drsrId}/download-pdf`);
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to generate PDF');
      }
      
      // Get PDF blob
      const blob = await response.blob();
      
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${generateRecordId()}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      
      toast.success('PDF downloaded successfully');
    } catch (error: any) {
      console.error('Download error:', error);
      toast.error(error.message || 'Failed to download PDF');
    } finally {
      setDownloading(false);
    }
  };

  const handlePreviewPDF = async () => {
    if (!drsrId) return;
    
    setPreviewing(true);
    try {
      const response = await fetch(`/api/drsr/${drsrId}/download-pdf`);
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to generate PDF');
      }
      
      // Get PDF blob
      const blob = await response.blob();
      
      // Create object URL for preview
      const url = window.URL.createObjectURL(blob);
      setPreviewUrl(url);
      setShowPreview(true);
    } catch (error: any) {
      console.error('Preview error:', error);
      toast.error(error.message || 'Failed to generate PDF preview');
    } finally {
      setPreviewing(false);
    }
  };

  const closePreview = () => {
    setShowPreview(false);
    if (previewUrl) {
      window.URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader />
      </div>
    );
  }

  if (!drsr) {
    return null;
  }

  return (
    <div className="w-full max-w-4xl mx-auto px-6 md:px-8 lg:px-4 py-[70px] lg:py-[3%]">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={() => router.back()}
            className="flex items-center text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back
          </button>
          <div className="flex items-center gap-3">
            <button
              onClick={handlePreviewPDF}
              disabled={previewing}
              className="flex items-center gap-2 bg-white border border-blue-600 text-blue-600 hover:bg-blue-50 disabled:bg-gray-100 disabled:border-gray-300 disabled:text-gray-400 font-medium px-4 py-2 rounded-lg transition-colors duration-200"
            >
              {previewing ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Loading...
                </>
              ) : (
                <>
                  <Eye className="w-5 h-5" />
                  Preview PDF
                </>
              )}
            </button>
            <button
              onClick={handleDownloadPDF}
              disabled={downloading}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-[#FFFFFF] font-medium px-4 py-2 rounded-lg transition-colors duration-200"
            >
              {downloading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Generating PDF...
                </>
              ) : (
                <>
                  <Download className="w-5 h-5" />
                  Download PDF
                </>
              )}
            </button>
          </div>
        </div>
        <div className="flex items-center gap-3 mb-2">
          <h1 className="text-3xl font-bold text-gray-900">
            Digital Regulatory Supervision Record
          </h1>
          <span className="bg-gray-100 text-gray-700 text-sm font-mono px-3 py-1 rounded">
            {generateRecordId()}
          </span>
        </div>
        <p className="text-gray-600 mb-2">
          Created on {formatDate(drsr.created_at)} by DigitalRegIntel
        </p>
        <p className="text-gray-600 italic">
          This record reflects supervisory awareness and operating representations as of the stated date, based on information reasonably available at that time.
        </p>
      </div>

      {/* Content */}
      <div className="bg-white rounded-lg shadow-md p-6 md:p-8 space-y-8">
        {/* Section 1: Company & Purpose */}
        <section>
          <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Building2 className="w-5 h-5" />
            Company & Purpose
          </h2>
          <div className="space-y-3 text-gray-700">
            <div>
              <span className="font-medium">Company Name:</span> {drsr.company_name}
            </div>
            {drsr.company_website && (
              <div>
                <span className="font-medium">Website:</span>{' '}
                <a
                  href={drsr.company_website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  {drsr.company_website}
                </a>
              </div>
            )}
            <div>
              <span className="font-medium">Supervisory Context for Record Creation:</span> {drsr.purpose}
            </div>
            <div>
              <span className="font-medium">Record Date:</span> {formatDate(drsr.record_date)}
            </div>
          </div>
        </section>

        {/* Section 2: Operating Profile */}
        <section>
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Operating Profile
          </h2>
          <div className="space-y-3 text-gray-700">
            <div>
              <span className="font-medium">Sectors:</span>{' '}
              {[...drsr.sectors, drsr.other_sector].filter(Boolean).join(', ')}
            </div>
            <div>
              <span className="font-medium">Jurisdictions:</span>{' '}
              {[...drsr.jurisdictions, drsr.other_jurisdiction].filter(Boolean).join(', ')}
            </div>
            <div>
              <span className="font-medium">Primary Customers:</span> {drsr.primary_customers}
            </div>
          </div>
        </section>

        {/* Section 3: AI & Automated Systems */}
        {drsr.uses_ai && (
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              AI & Automated Systems
            </h2>
            <div className="space-y-3 text-gray-700">
              <div>
                <span className="font-medium">Uses AI/ML:</span> {drsr.uses_ai}
              </div>
              {drsr.ai_trained_on_public_data && (
                <div>
                  <span className="font-medium">AI Training Data:</span>{' '}
                  {drsr.ai_trained_on_public_data}
                </div>
              )}
              {drsr.makes_decisions_about_individuals && (
                <div>
                  <span className="font-medium">Automated Decisions:</span>{' '}
                  {drsr.makes_decisions_about_individuals}
                </div>
              )}
            </div>
          </section>
        )}

        {/* Section 4: Data Handling */}
        {drsr.collects_personal_data && (
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Data Handling
            </h2>
            <div className="space-y-3 text-gray-700">
              <div>
                <span className="font-medium">Collects Personal Data:</span> {drsr.collects_personal_data}
              </div>
              {drsr.sensitive_data_types.length > 0 && (
                <div>
                  <span className="font-medium">Sensitive Data Types:</span>{' '}
                  {drsr.sensitive_data_types.join(', ')}
                </div>
              )}
              {drsr.transfers_data_across_borders && (
                <div>
                  <span className="font-medium">Cross-Border Transfers:</span>{' '}
                  {drsr.transfers_data_across_borders}
                </div>
              )}
            </div>
          </section>
        )}

        {/* Section 5: Digital Assets & Financial Services */}
        {drsr.issues_digital_assets && (
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Digital Assets & Financial Services
            </h2>
            <div className="space-y-3 text-gray-700">
              <div>
                <span className="font-medium">Issues Digital Assets:</span> {drsr.issues_digital_assets}
              </div>
              {drsr.provides_custodial_services && (
                <div>
                  <span className="font-medium">Custodial Services:</span>{' '}
                  {drsr.provides_custodial_services}
                </div>
              )}
              {drsr.uses_dao && (
                <div>
                  <span className="font-medium">DAO Governance:</span> {drsr.uses_dao}
                </div>
              )}
              {drsr.registered_with_financial_regulator && (
                <div>
                  <span className="font-medium">Financial Regulator Registration:</span>{' '}
                  {drsr.registered_with_financial_regulator}
                  {drsr.financial_regulator_details && ` - ${drsr.financial_regulator_details}`}
                </div>
              )}
            </div>
          </section>
        )}

        {/* Section 6: Governance Context */}
        <section>
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Governance Context
          </h2>
          <div className="space-y-3 text-gray-700">
            <div>
              <span className="font-medium">Regulatory Oversight Role:</span>{' '}
              {drsr.regulatory_oversight_role === 'Shared responsibility (multiple functions)'
                ? 'Oversight responsibilities are distributed across executive, legal, and operational functions.'
                : drsr.regulatory_oversight_role}
              {drsr.other_oversight_role && drsr.regulatory_oversight_role !== 'Shared responsibility (multiple functions)' && ` (${drsr.other_oversight_role})`}
            </div>
            <div>
              <span className="font-medium">Raised Institutional Capital:</span>{' '}
              {drsr.raised_institutional_capital}
            </div>
            <div>
              <span className="font-medium">Company Description:</span>
              <p className="mt-1 text-gray-600">{drsr.company_description}</p>
            </div>
          </div>
        </section>

        {/* Submission Details */}
        <section className="border-t border-gray-200 pt-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <FileText className="w-5 h-5" />
            Submission Details
          </h2>
          <div className="space-y-3 text-gray-700">
            <div className="flex items-center gap-2">
              <User className="w-4 h-4" />
              <span className="font-medium">Submitted by:</span> {drsr.submitted_by}
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              <span className="font-medium">Submission Date:</span> {formatDate(drsr.submission_date)}
            </div>
            <p className="text-gray-600 italic text-sm mt-1">
              Record attested as accurate to the best of the submitter's knowledge as of the submission date.
            </p>
            <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-gray-700">
                <strong>Note:</strong> This record documents regulatory awareness, not compliance status.
                This is not legal advice.
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* PDF Preview Modal */}
      {showPreview && previewUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75">
          <div className="relative w-full h-full max-w-6xl max-h-[95vh] m-4 bg-white rounded-lg shadow-2xl flex flex-col">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">
                PDF Preview - {generateRecordId()}
              </h3>
              <div className="flex items-center gap-3">
                <button
                  onClick={closePreview}
                  className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors duration-200"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>
            {/* PDF Viewer */}
            <div className="flex-1 p-4 overflow-hidden">
              <iframe
                src={previewUrl}
                className="w-full h-full rounded border border-gray-200"
                title="PDF Preview"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

