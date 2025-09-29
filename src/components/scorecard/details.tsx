'use client';

import { Suspense, useEffect, useState } from 'react';
import { Loader2, ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Report from './report';
import { supabase } from '../../lib/supabaseClient';

export default function ComplianceReport() {
    const [loading, setLoading] = useState(true);
    const [report, setReport] = useState<any>(null);
    const [companyName, setCompanyName] = useState<string>('');
    const router = useRouter();

    useEffect(() => {
        const fetchReportAndCompanyName = async () => {
            setLoading(true);

            const {
                data: { session },
                error: sessionError,
            } = await supabase.auth.getSession();

            if (sessionError || !session?.user) {
                console.error('User not logged in or session error:', sessionError);
                setReport(null);
                setLoading(false);
                return;
            }

            const userId = session.user.id;

            // Fetch the latest report for the logged-in user
            const { data: reportData, error: reportError } = await supabase
                .from('compliance_reports')
                .select('*')
                .eq('user_id', userId)
                .order('created_at', { ascending: false })
                .limit(1)
                .single();

            if (reportError || !reportData) {
                console.error('No report found or error fetching:', reportError?.message);
                setReport(null);
            } else {
                setReport(reportData);
            }

            // Fetch company name from company_profiles table
            const { data: companyData, error: companyError } = await supabase
                .from('company_profiles')
                .select('company_name')
                .eq('user_id', userId)
                .single();

            if (companyError || !companyData) {
                console.error('No company profile found or error fetching:', companyError?.message);
                setCompanyName('');
            } else {
                setCompanyName(companyData.company_name || '');
            }

            setLoading(false);
        };

        fetchReportAndCompanyName();
    }, []);

    return (
        <div className="flex items-center bg-gray-50 justify-center pt-10">
            <div className="w-full max-w-5xl rounded-2xl shadow bg-white text-center">
                {loading ? (
                    <>
                        <h2 className="text-[28px] font-semibold text-[#333333] mb-2">
                            Compliance Readiness Scorecard
                        </h2>
                        <p className="text-[20px] text-[#333333] mb-6">
                            Based on your compliance readiness scorecard, we've analyzed the regulatory requirements that likely apply to your business
                        </p>
                        <div className="flex flex-col items-center justify-center gap-4 py-10">
                            <Loader2 className="h-10 w-10 animate-spin text-blue-600" />
                            <p className="text-[16px] text-[#333333]">
                                Generating your compliance readiness scorecard...
                            </p>
                        </div>
                    </>
                ) : report ? (
                    <Suspense >
                        <Report data={report} companyName={companyName} />
                    </Suspense>
                ) : (
                    <p className="text-lg text-red-600 py-10">
                        No report data found. Please submit the compliance readiness scorecard again.
                    </p>
                )}

                <div className="border-t border-[#D4D4D499] bg-[#D4D4D433] rounded-b-xl px-4 py-6 flex items-center justify-center">
                    <button
                        onClick={() => router.push('/dashboard')}
                        className="flex items-center gap-2 text-[20px] cursor-pointer font-medium text-[#333333] transition-colors"
                    >
                        <ArrowLeft size={26} />
                        Return to Dashboard
                    </button>
                </div>
            </div>
        </div>
    );
}
