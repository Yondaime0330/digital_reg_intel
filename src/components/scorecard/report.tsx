
import { ArrowLeft, DownloadIcon } from "lucide-react";
import Image from "next/image";
import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabaseClient";
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { useSearchParams } from "next/navigation";


interface ComplianceData {
    bgColor: string;
    iconColor: string;
    title: string;
    actionSteps: string;
}
type ReportData = {
    data: {
        user_id: string;
        company_id: string;
        compliance_score: number;
        compliance_data: ComplianceData[];
        risk_summary: string;
        call_to_action: string;
        urgency_level: string;
        timestamp: string;
        report_rank: number;
        regulatory_focus: string[];
        whats_new_since_last: string;

    };
};
type Report = {
    user_id: string;
    company_id: string;
    compliance_score: number;
    compliance_data: ComplianceData[];
    risk_summary: string;
    call_to_action: string;
    urgency_level: string;
    timestamp: string;
    report_rank: number;
    regulatory_focus: string[];
    inferred_industry: string[];
    inferred_region: string[];
    whats_new_since_last: {
        trend_comparison: string;
        compliance_trend: string;
    };

};
interface ReportProps {
    data: ReportData;
    companyName: string;
}

export default function Report({ data, companyName }: ReportProps) {
    const [isCompareActive, setIsCompareActive] = useState(false);
    const router = useRouter();
    const [formattedDate, setFormattedDate] = useState<string>('');
    const reportRef = useRef<HTMLDivElement>(null);
    const [latest, setLatest] = useState<Report | null>(null);
    const [previous, setPrevious] = useState<Report | null>(null);
    const searchParams = useSearchParams();
    const id = searchParams?.get('id');
    const [userReport, setUserReport] = useState<Report | null>(null);
    const [userLoading, setUserLoading] = useState(true);
    const [userError, setUserError] = useState<string | null>(null);
    const [paramReport, setParamReport] = useState<Report | null>(null);
    const [paramLoading, setParamLoading] = useState(false);
    const [paramError, setParamError] = useState<string | null>(null);
    const [canCompare, setCanCompare] = useState(false);

    useEffect(() => {
        if (!id || typeof id !== 'string') {
            console.log('No valid id found in URL params:', id);
            setParamReport(null);
            setParamLoading(false);
            setParamError(null);
            return;
        }

        const fetchReportById = async () => {
            setParamLoading(true);
            setParamError(null);
            try {
                const { data, error } = await supabase
                    .from('compliance_reports')
                    .select('*')
                    .eq('id', id)
                    .single();

                if (error) {
                    console.error('Supabase error while fetching report:', error);
                    setParamError(error.message);
                    setParamReport(null);
                } else if (!data) {
                    setParamReport(null);
                } else {
                    setParamReport(data);
                    setCanCompare(data?.length > 1);
                    setLatest(data);
                    setPrevious(data);
                }
            } catch (err) {
                setParamError('Unexpected error occurred');
                setParamReport(null);
            } finally {
                setParamLoading(false);
            }
        };

        fetchReportById();
    }, [id]);

    useEffect(() => {
        if (id) return; // skip if id param present

        const fetchLatestUserReport = async () => {
            setUserLoading(true);
            setUserError(null);

            try {
                const {
                    data: { user },
                    error: userError,
                } = await supabase.auth.getUser();

                if (userError || !user) {
                    console.error('User fetch error:', userError?.message);
                    setUserError(userError?.message || 'No user logged in');
                    setUserReport(null);
                    return;
                }

                console.log('Logged in user:', user);

                const { data: reportData, error: reportError } = await supabase
                    .from('compliance_reports')
                    .select('*')
                    .eq('user_id', user.id)
                    .order('timestamp', { ascending: false })
                    .limit(1);

                if (reportError) {
                    setUserError(reportError.message);
                    setUserReport(null);
                } else {
                    console.log('Fetched latest report for user:', reportData);
                    setUserReport(reportData?.[0] || null);
                }
            } catch (error) {
                console.error('Failed to fetch latest user report:', error);
                setUserError('Unexpected error occurred');
                setUserReport(null);
            } finally {
                setUserLoading(false);
            }
        };

        fetchLatestUserReport();
    }, [id]);
    useEffect(() => {

        // Check if the data and timestamp are available
        if (data && data.data && data.data.timestamp) {
            const formatted = formatDate(data.data.timestamp);
            setFormattedDate(formatted);
        }
    }, [data]);
    const report = paramReport || userReport;

    if (!report) return <div>No report found.</div>;

    const DownloadReport = async () => {
        const reportElement = document.getElementById("report");
        if (!reportElement) return;

        reportElement.scrollIntoView({ behavior: "auto", block: "start" });
        await new Promise((resolve) => setTimeout(resolve, 500));

        try {
            const canvas = await html2canvas(reportElement, {
                scale: 2,
                useCORS: false,
                allowTaint: true,
                windowWidth: document.body.scrollWidth,
                scrollY: -window.scrollY,
            });

            const pdf = new jsPDF("p", "mm", "a4");
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = pdf.internal.pageSize.getHeight();
            const canvasWidth = canvas.width;
            const canvasHeight = canvas.height;
            const pxPerMm = canvasWidth / pdfWidth;

            const logo = new window.Image();
            logo.src = "/images/logo.png";

            logo.onload = () => {
                const logoWidthMm = 50;
                const logoHeightMm = 15;
                const logoX = 10;
                const logoY = 10;

                const contentStartYmmFirstPage = logoY + logoHeightMm + 5;
                const topPaddingSecondPage = 15;

                const pageHeightPxFirstPage = (pdfHeight - contentStartYmmFirstPage) * pxPerMm;
                const pageHeightPxOtherPages = (pdfHeight - topPaddingSecondPage) * pxPerMm;
                const pageCount = Math.ceil(canvasHeight / pageHeightPxFirstPage);
                const overlap = 4; // small overlap to avoid line cuts

                const overlapHeight = 20; // px
                const topPaddingPx = 20;
                const topPaddingMm = topPaddingPx / pxPerMm;

                for (let i = 0; i < pageCount; i++) {
                    let startY = i * (pageHeightPxFirstPage - overlapHeight);
                    let sliceHeight =
                        i === pageCount - 1
                            ? canvasHeight - startY
                            : pageHeightPxFirstPage + overlapHeight;

                    const pageCanvas = document.createElement("canvas");
                    pageCanvas.width = canvasWidth;
                    pageCanvas.height = sliceHeight;

                    const ctx = pageCanvas.getContext("2d");
                    if (!ctx) throw new Error("Failed to get canvas context");

                    ctx.drawImage(
                        canvas,
                        0, startY,
                        canvasWidth, sliceHeight,
                        0, 0,
                        canvasWidth, sliceHeight
                    );

                    const imgData = pageCanvas.toDataURL("image/png");

                    if (i === 0) {
                        pdf.addImage(logo, "PNG", logoX, logoY, logoWidthMm, logoHeightMm);
                        pdf.addImage(
                            imgData,
                            "PNG",
                            0,
                            contentStartYmmFirstPage + topPaddingMm, // 👈 added top space
                            pdfWidth,
                            sliceHeight / pxPerMm
                        );
                    } else {
                        pdf.addPage();
                        pdf.addImage(
                            imgData,
                            "PNG",
                            0,
                            topPaddingMm, // 👈 top padding for all other pages
                            pdfWidth,
                            sliceHeight / pxPerMm
                        );
                    }
                }


                const date = new Date().toISOString().split("T")[0];
                const fileName = `regulatory-compliance-report-${date}.pdf`;
                pdf.save(fileName);
            };
        } catch (error) {
            console.error("Error generating PDF:", error);
        }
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
            hour12: true, // 12-hour format (AM/PM)
        });
    };


    return (
        <>

            <div className=" flex flex-col">
                <div className="flex items-center gap-2 py-8 px-4 border-b border-[#D4D4D499]">
                    <button
                        onClick={() => router.push('/scorecard')}
                        className="p-1 cursor-pointer rounded hover:bg-gray-100 transition"
                    >
                        <ArrowLeft className="text-[#333333]" size={28} />
                    </button>
                    <p className="text-[18px] sm:text-[20px] text-[#333333] font-medium">
                        Compliance Readiness Scorecard
                    </p>
                </div>


                <div className="w-full mt-2 max-w-5xl">
                    <div className="relative mb-6 px-4">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                            {/* Heading */}
                            <div className="text-center sm:text-left">
                                <h2 className="text-[20px] sm:text-[22px] font-semibold text-[#333333]">
                                    RegIntelX Compliance Readiness Scorecard
                                </h2>
                            </div>


                        </div>


                    </div>
                    <>

                        <div id="report" className="bg-white text-black">
                            {/* { (paramLoading || userLoading) && <p>Loading report...</p> } */}
                            {(paramError || userError) && (
                                <p className="text-red-600">
                                    Error loading report: {paramError || userError}
                                </p>
                            )}

                            {!paramLoading && !userLoading && !paramError && !userError && !report && (
                                <p>No report data available.</p>
                            )}
                            {report && (
                                <>
                                    <div className="px-4 py-4 mb-4 text-start mx-4 space-y-1 text-[18px] text-[#333333]">
                                        <p>
                                            <strong>Compliance Readiness Scorecard Date:</strong>{" "}
                                            {report?.timestamp
                                                ? new Date(report.timestamp).toLocaleDateString("en-GB", {
                                                    day: "2-digit",
                                                    month: "long",
                                                    year: "numeric",
                                                })
                                                : "N/A"}
                                        </p>
                                        <p>
                                            <strong>Company:</strong> {companyName || "N/A"}
                                        </p>
                                        <p>
                                            <strong>Jurisdiction(s):</strong>{" "}
                                            {report?.inferred_region?.length > 0
                                                ? report.inferred_region.join(", ")
                                                : "N/A"}
                                        </p>
                                        <p>
                                            <strong>Industry Focus:</strong> {report?.inferred_industry || "N/A"}
                                        </p>
                                        <p>
                                            <strong>Compliance Score:</strong>{" "}
                                            {report?.compliance_score ? `${report.compliance_score} / 10` : "N/A"}
                                        </p>
                                        <p>
                                            <strong>Risk Level:</strong>{" "}
                                            {(() => {
                                                const score = Number(report?.compliance_score ?? 0);
                                                if (score <= 3) return "🟢 Low";
                                                if (score <= 6) return "🟡 Medium";
                                                if (score <= 10) return "🔴 High";
                                                return "❓ N/A";
                                            })()}
                                        </p>

                                        <p>
                                            <strong>Urgency Level:</strong>{" "}
                                            {(() => {
                                                const urgencyText = report?.urgency_level?.split("\n")[0]?.toLowerCase() || "n/a";

                                                let emoji = "⚪";

                                                if (urgencyText.includes("monitor")) {
                                                    emoji = "🟡";
                                                } else if (urgencyText.includes("prepare")) {
                                                    emoji = "🟠";
                                                } else if (urgencyText.includes("act now")) {
                                                    emoji = "🔴";
                                                }

                                                const cleanedText = urgencyText.replace(/urgency level:\s*/i, "");

                                                const displayText = cleanedText.charAt(0).toUpperCase() + cleanedText.slice(1);

                                                return (
                                                    <>
                                                        {emoji} {displayText !== "N/a" ? displayText : "N/A"}
                                                    </>
                                                );
                                            })()}
                                        </p>

                                    </div>
                                    <hr className="text-[#E6E6E6]" />

                                    {/* Risk Summary */}
                                    <div className=" px-4 py-4 mb-4 mx-4 text-start">
                                        <h3 className="text-[18px] font-semibold text-[#333333] mb-2">
                                            Risk Summary
                                        </h3>
                                        <div className="text-[15px] text-[#333333] leading-relaxed space-y-2">
                                            {report?.risk_summary ? (
                                                report.risk_summary
                                            ) : (
                                                <p>N/A</p>
                                            )}
                                        </div>
                                    </div>
                                    <hr className="text-[#E6E6E6]" />

                                    <div className="px-4 py-4 mb-4 mx-4 text-start">
                                        <h3 className="text-[18px] font-semibold text-[#333333] mb-2">
                                            Key Regulatory Areas of Concern
                                        </h3>
                                        <ul className="text-[15px] text-[#333333] font-normal text-start mt-6 space-y-2">
                                            {Array.isArray(report?.regulatory_focus) && report.regulatory_focus.length > 0 ? (
                                                report.regulatory_focus.map((item: any, index: any) => {
                                                    const cleanedItem = item.replace(/^•\s*/, '');
                                                    const [heading, ...rest] = cleanedItem.split(' – ');
                                                    const description = rest.join(' – ');

                                                    return (
                                                        <li key={index} className="leading-relaxed list-disc ml-5">
                                                            <span className="font-semibold">{heading}</span>
                                                            {description && <span className="font-normal"> – {description}</span>}
                                                        </li>
                                                    );
                                                })
                                            ) : (
                                                <li>N/A</li>
                                            )}
                                        </ul>
                                    </div>
                                    <hr className="text-[#E6E6E6]" />
                                    <div className="px-4 py-4 mb-4 mx-4 text-start">
                                        <h3 className="text-[18px] font-semibold text-[#333333] mb-2">
                                            Recommended Actions
                                        </h3>
                                        <ol className="list-decimal ml-1 text-[15px] text-[#333333] leading-relaxed text-start space-y-1">
                                            {report?.call_to_action ? (
                                                report.call_to_action
                                                    .split(/\n\d+\.\s+/)
                                                    .filter((step: any) => step.trim().length > 0)
                                                    .map((step: any, idx: any) => {
                                                        const cleanedStep = step.replace(/\*\*/g, "").trim();
                                                        return (
                                                            <div key={idx} className="flex items-start gap-2">
                                                                <span className="font-semibold text-[15px]">{idx + 1}.</span>
                                                                <span className="flex-1">{cleanedStep}</span>
                                                            </div>
                                                        );
                                                    })
                                            ) : (
                                                <>
                                                    <p>"N/A</p>
                                                </>
                                            )}
                                        </ol>
                                    </div>
                                    <hr className="text-[#E6E6E6]" />


                                    {/* What's New */}
                                    {report?.whats_new_since_last &&
                                        typeof report.whats_new_since_last === 'object' &&
                                        report.whats_new_since_last.trend_comparison &&
                                        report.whats_new_since_last.compliance_trend ? (
                                        <div className="mb-4 px-4 py-4 mx-4 space-y-4">
                                            {[report.whats_new_since_last.trend_comparison, report.whats_new_since_last.compliance_trend].map((text, index) => {
                                                const lines = text.trim().split('\n');
                                                const heading = lines[0];
                                                let body = lines.slice(1).join('\n');

                                                const expectedHeading = "What’s New Since Your Last compliance readiness scorecard:";

                                                body = body.replace(/\*\*(.+?)\*\*/g, '<strong class="font-semibold text-[#000]">$1</strong>');

                                                body = body.replace(/(\*{1,3})(?![^<]*?>)/g, '');

                                                return (
                                                    <div key={index}>
                                                        <p className={`text-[18px] text-[#111111] text-start ${heading.trim() === expectedHeading ? 'font-semibold' : ''}`}>
                                                            {heading}
                                                        </p>
                                                        {body && (
                                                            <p
                                                                className="text-[16px] text-[#333333] text-start whitespace-pre-line mt-1"
                                                                dangerouslySetInnerHTML={{ __html: body }}
                                                            />
                                                        )}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    ) : (
                                        <p className="text-[15px] text-[#333333] px-4 py-4">No updates since your last compliance readiness scorecard</p>
                                    )}
                                </>
                            )}
                        </div>

                        {/* Download Button */}
                        <div className="bg-white rounded-xl px-4 py-4 mx-4 shadow-sm">
                            <div className="flex justify-end items-end">
                                <button
                                    onClick={DownloadReport}
                                    className="cursor-pointer flex items-center space-x-2 px-3 py-2 bg-[#2A5BD7] text-[#ffffff] rounded-[50px] hover:bg-[#1e47a7] transition"
                                >
                                    <DownloadIcon size={16} />
                                    <span>Download</span>
                                </button>
                            </div>
                        </div>
                    </>




                </div>
            </div>
        </>
    );
};
