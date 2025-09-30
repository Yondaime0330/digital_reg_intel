'use client';

import { Suspense, useEffect, useState } from 'react';
import { Loader2, ArrowLeft } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import Report from './report';

export default function ComplianceReport() {
  const [loading, setLoading] = useState(true);
  const [report, setReport] = useState<any>(null);
  const [companyName, setCompanyName] = useState<string>('');
  const router = useRouter();
  const searchParams = useSearchParams();
  const reportId = searchParams.get('id');

  useEffect(() => {
    const fetchReportAndCompanyName = async () => {
      setLoading(true);

      const storedUser = localStorage.getItem('user');
      if (!storedUser) {
        console.error('User not logged in');
        setReport(null);
        setLoading(false);
        return;
      }

      const user = JSON.parse(storedUser);
      const token = localStorage.getItem('access_token');

      // If reportId is provided, fetch the specific report
      if (reportId) {
        try {
          // First try to fetch the specific report by ID
          const specificReportResponse = await fetch(`/api/compliance-report/${reportId}`, {
            headers: { Authorization: `Bearer ${token}` },
          });

          if (specificReportResponse.ok) {
            const reportData = await specificReportResponse.json();
            setReport(reportData);
          } else {
            // If specific report fetch fails, try fetching all reports and find by ID
            const reportResponse = await fetch(`/api/dashboard/reports?userId=${user.id}`, {
              headers: { Authorization: `Bearer ${token}` },
            });

            if (reportResponse.ok) {
              const reports = await reportResponse.json();
              const reportData = reports.find((r: any) => r._id === reportId || r.id === reportId);
              setReport(reportData || null);
            } else {
              console.error('No report found or error fetching');
              setReport(null);
            }
          }
        } catch (error) {
          console.error('Error fetching report:', error);
          setReport(null);
        }
      } else {
        // Fallback to fetching the latest report if no ID is provided
        const reportResponse = await fetch(`/api/dashboard/reports?userId=${user.id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (reportResponse.ok) {
          const reports = await reportResponse.json();
          const reportData = reports[0];
          setReport(reportData || null);
        } else {
          console.error('No report found or error fetching');
          setReport(null);
        }
      }

      // Fetch company name
      const companyResponse = await fetch(`/api/company-profile?userId=${user.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      let companyData = null;
      if (companyResponse.ok) {
        companyData = await companyResponse.json();
      }

      if (!companyResponse.ok || !companyData) {
        console.error('No company profile found or error fetching');
        setCompanyName('');
      } else {
        setCompanyName(companyData.company_name || '');
      }

      setLoading(false);
    };

    fetchReportAndCompanyName();
  }, [reportId]);

  return (
    <div className="flex items-center bg-gray-50 justify-center pt-10">
      <div className="w-full max-w-5xl rounded-2xl shadow bg-white text-center">
        {loading ? (
          <>
            <h2 className="text-[28px] font-semibold text-[#333333] mb-2">
              Compliance Readiness Scorecard
            </h2>
            <p className="text-[20px] text-[#333333] mb-6">
              Based on your compliance readiness scorecard, we've analyzed the regulatory
              requirements that likely apply to your business
            </p>
            <div className="flex flex-col items-center justify-center gap-4 py-10">
              <Loader2 className="h-10 w-10 animate-spin text-blue-600" />
              <p className="text-[16px] text-[#333333]">
                Loading your compliance readiness scorecard...
              </p>
            </div>
          </>
        ) : report ? (
          <Suspense>
            <Report data={report} companyName={companyName} />
          </Suspense>
        ) : (
          <div className="py-10">
            <p className="text-lg text-red-600 mb-4">
              No report data found. Please submit the compliance readiness scorecard again.
            </p>
            {reportId && <p className="text-sm text-gray-600">Report ID: {reportId}</p>}
          </div>
        )}

        <div className="border-t border-[#D4D4D499] bg-[#D4D4D433] rounded-b-xl px-4 py-6 flex items-center justify-center">
          <button
            onClick={() => router.push('/scorecard')}
            className="flex items-center gap-2 text-[20px] cursor-pointer font-medium text-[#333333] hover:text-blue-600 transition-colors"
          >
            <ArrowLeft size={26} />
            Return to Scorecard
          </button>
        </div>
      </div>
    </div>
  );
}
