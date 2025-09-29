'use client';

import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation';
import Link from "next/link"
import Button from "../ui/Button";
import Image from 'next/image';
import Loader from '../ui/Loader';

import { supabase } from '@/lib/supabaseClient';

type CardData = {
    id: string;
    title: string;
    updated_at: string;
    summary: string;
    urgency_label: string;
    jurisdiction: string;
    tags: string;
    agency: string;
    why_this_matters: string;
};

export default function Details() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const id = searchParams?.get("id");
    const [isInScorecard, setIsInScorecard] = useState(false);
    const [data, setData] = useState<CardData | null>(null);
    const [loadingData, setLoadingData] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [showPopup, setShowPopup] = useState(false);


    useEffect(() => {
        if (!id) {
            setError('No ID provided');
            setLoadingData(false);
            return;
        }

        const fetchRegulationData = async () => {
            try {
                setLoadingData(true);
                setError(null);

                const response = await fetch(`/api/regmonitor/${id}`);

                if (!response.ok) {
                    if (response.status === 404) {
                        throw new Error('Regulation not found');
                    } else if (response.status === 400) {
                        throw new Error('Invalid request');
                    } else {
                        throw new Error('Failed to fetch regulation data');
                    }
                }

                const regulationData = await response.json();
                setData(regulationData);
            } catch (err) {
                console.error('Error fetching regulation:', err);
                setError(err instanceof Error ? err.message : 'An error occurred');
            } finally {
                setLoadingData(false);
            }
        };

        fetchRegulationData();
    }, [id]);

    useEffect(() => {
        const checkScorecard = async () => {
            if (!id) return;
            const {
                data: { user },
            } = await supabase.auth.getUser();
            if (!user) return;

            const { data: scorecardRows, error } = await supabase
                .from("scorecard_items")
                .select("id")
                .eq("user_id", user.id)
                .eq("regulation_id", id)
                .limit(1);

            if (error) {
                console.error("Error checking scorecard:", error);
                return;
            }
            setIsInScorecard(scorecardRows.length > 0);
            setLoadingData(false);
        };

        checkScorecard();
    }, [id, supabase]);

    const formatDate = (dateString: string) => {
        try {
            let dateObj: Date;
            if (typeof dateString === "string" && dateString.includes(".")) {
                const [day, month, year] = dateString.split(".");
                dateObj = new Date(`${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}T00:00:00Z`);
            } else {
                dateObj = new Date(dateString);
            }

            return isNaN(dateObj.getTime())
                ? "Invalid date"
                : dateObj.toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                });
        } catch {
            return "Invalid date";
        }
    };

    const getUrgencyStyles = (urgency: string) => {
        switch (urgency) {
            case 'HIGH':
                return {
                    bg: 'bg-red-50',
                    text: 'text-red-700',
                    dot: 'bg-red-500',
                    border: 'border-red-200'
                };
            case 'LOW':
                return {
                    bg: 'bg-green-50',
                    text: 'text-green-700',
                    dot: 'bg-green-500',
                    border: 'border-green-200'
                };
            default:
                return {
                    bg: 'bg-yellow-50',
                    text: 'text-yellow-700',
                    dot: 'bg-yellow-500',
                    border: 'border-yellow-200'
                };
        }
    };


    const handleAddToScorecard = async () => {
        if (!data) return;
        const {
            data: { user },
        } = await supabase.auth.getUser();
        if (!user) return;

        // Parse updated_at safely
        const updatedAtValue = data.updated_at || new Date().toISOString();

        const { error } = await supabase.from("scorecard_items").insert([
            {
                user_id: user.id,
                regulation_id: data.id,
                title: data.title,
                summary: data.summary,
                urgency_label: data.urgency_label,
                jurisdiction: data.jurisdiction,
                agency: data.agency,
                tags: data.tags,
                why_this_matters: data.why_this_matters,
                updated_at: updatedAtValue,
            },
        ]);
        setShowPopup(true);
        setTimeout(() => {
            setShowPopup(false);
        }, 3000);

        if (error) {
            console.error("Error adding to scorecard:", error);
        } else {
            setIsInScorecard(true);
        }
    }

    const urgencyStyles = getUrgencyStyles(data?.matter || '');

    if (loadingData) {
        return (
            <div className="flex items-center justify-center py-20">
                <Loader />
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex items-center justify-center py-20 text-red-500">
                {error}
            </div>
        );
    }

    if (!data) {
        return (
            <div className="flex items-center justify-center py-20 text-muted">
                No data available
            </div>
        );
    }

    return (
        <section className="w-full min-h-screen  bg-third">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-12">
                {/* Breadcrumb */}
                <nav className="mb-6 sm:mb-8" aria-label="Breadcrumb">
                    <div className="flex items-center text-xs sm:text-sm text-muted space-x-2">
                        <Link
                            href="/regmonitor"
                            className="hover:text-gray-700 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 rounded"
                        >
                            My RegMonitor
                        </Link>
                        <span className="text-gray-400">/</span>
                        <span className="text-white font-medium truncate">
                            {data?.title ?
                                `${data.title.split(" ").slice(0, 5).join(" ")}...` :
                                "Commission Delegated Regulation (EU) 2025"
                            }
                        </span>
                    </div>
                </nav>

                {/* Main Content */}
                <div className="bg-secondary rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    <div className="p-6 sm:p-8 lg:p-10">
                        {/* Header with Image and Content */}
                        <div className="flex flex-col sm:flex-row sm:items-start gap-6 mb-8">
                            {/* Image Container - Responsive */}
                            <div className="flex-shrink-0 self-center sm:self-start">
                                <div className="w-20 h-20 sm:w-24 sm:h-24 flex items-center justify-center bg-secondary border-2 border-gray-200 rounded-lg shadow-sm">
                                    <Image
                                        src="/images/regmonitor/image_d82kdx2.png"
                                        alt="Regulation document icon"
                                        width={40}
                                        height={40}
                                        className="object-contain"
                                    />
                                </div>
                            </div>

                            {/* Content Area */}
                            <div className="flex-1 min-w-0 space-y-6">
                                {/* Header with Urgency and Date */}
                                <div className="space-y-3">
                                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3">
                                        {/* Urgency Badge */}
                                        <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border ${urgencyStyles.bg} ${urgencyStyles.border} ${urgencyStyles.text}`}>
                                            <span className={`w-2 h-2 rounded-full ${urgencyStyles.dot}`}></span>
                                            <span className="text-xs font-medium">
                                                {data?.urgency_label || 'N/A'}
                                            </span>
                                        </div>

                                        {/* Updated Date */}
                                        <div className="flex items-center text-xs text-muted">
                                            <Image
                                                src="/images/img_arrow_down.svg"
                                                alt="Updated"
                                                width={12}
                                                height={12}
                                                className="mr-1.5 opacity-60"
                                            />
                                            <span>Updated: </span>
                                            <span className="font-medium ml-1">
                                                {/* {data?.updated_at ? formatDate(data.updated_at) : 'N/A'} */}
                                                {data.updated_at.substring(0, 10)}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Title */}
                                    <h1 className="text-xl sm:text-2xl lg:text-3xl font-semibold text-white leading-tight">
                                        {data?.title || 'Regulation Title'}
                                    </h1>
                                </div>

                                {/* Summary Section */}
                                <div className="space-y-2">
                                    <h2 className="text-sm font-medium text-gray-600">Summary</h2>
                                    <p className="text-base text-white leading-relaxed">
                                        {data?.summary || "No summary available for this regulation."}
                                    </p>
                                </div>

                                {/* Tags Section - Responsive Grid */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 py-4">
                                    {/* Domain Tags */}
                                    <div className="space-y-2">
                                        <span className="text-sm font-medium text-gray-600">Domain</span>
                                        <div className="flex flex-wrap gap-1.5">
                                            {data?.keywords ? (
                                                data.keywords.map((tag: string, index: number) => (
                                                    <span
                                                        key={index}
                                                        className="inline-flex items-center px-2.5 py-1 text-xs font-medium bg-green-50 text-green-700 border border-green-200 rounded-full"
                                                    >
                                                        {tag.trim()}
                                                    </span>
                                                ))
                                            ) : (
                                                <span className="inline-flex items-center px-2.5 py-1 text-xs font-medium  text-gray-700 border border-gray-200 rounded-full">
                                                    N/A
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    {/* Jurisdiction */}
                                    <div className="space-y-2">
                                        <span className="text-sm font-medium text-gray-600">Jurisdiction</span>
                                        <div>
                                            <span className="inline-flex items-center px-2.5 py-1 text-xs font-medium bg-orange-50 text-orange-700 border border-orange-200 rounded-full">
                                                {data.source == "Federal Register" ? "US 🇺🇸" : data.source == "EUR-LEX" ? "EU 🇪🇺" : "Others"}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Agency */}
                                    <div className="space-y-2">
                                        <span className="text-sm font-medium text-gray-600">Agency</span>
                                        <div>
                                            <span className="inline-flex items-center px-2.5 py-1 text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200 rounded-full">
                                                {data?.agency || 'N/A'}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Why This Matters Section */}
                                <div className="bg-secondary rounded-lg p-4 sm:p-6 border border-gray-200">
                                    <h3 className="text-sm font-medium text-white mb-3 italic">
                                        Why this matters?
                                    </h3>
                                    <p className="text-sm text-muted leading-relaxed">
                                        {data?.why_this_matters || "No additional information available."}
                                    </p>
                                </div>

                                {/* Action Buttons - Responsive Layout */}
                                <div className="flex flex-col justify-between sm:flex-row gap-3 pt-6 border-t border-gray-100">
                                    {isInScorecard ? (
                                        <Button
                                            disabled
                                            className="flex-1 sm:flex-none bg-gray-100 text-muted cursor-not-allowed"
                                        >
                                            Already in Scorecard
                                        </Button>
                                    ) : (
                                        <Button
                                            className="flex-1 sm:flex-none"
                                            onClick={handleAddToScorecard}
                                        >
                                            Add to Scorecard
                                        </Button>
                                    )}

                                    <Button
                                        onClick={() => router.push("/regmonitor")}
                                        className="flex-1 sm:flex-none bg-white text-gray-700 border-gray-300 hover: focus:ring-gray-500"
                                    >
                                        ← Back to My Monitor
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            {showPopup && (
                <div style={styles.popup}>
                    <div style={styles.icon}>✓</div>
                    <h4 style={styles.title}>Congratulations!</h4>
                    <p style={styles.message}>
                        Your Assessment has been saved to Compliance Scorecard!
                    </p>
                </div>
            )}
        </section>
    )
}

const styles: { [key: string]: React.CSSProperties } = {
    popup: {
        position: "fixed",
        bottom: "80px",
        right: "20px",
        backgroundColor: "#fff",
        borderRadius: "8px",
        boxShadow: "0px 4px 10px rgba(0,0,0,0.2)",
        padding: "16px",
        width: "280px",
        textAlign: "center",
        zIndex: 9999,
        animation: "fadeIn 0.3s ease-in-out",
    },
    icon: {
        width: "40px",
        height: "40px",
        backgroundColor: "#4CAF50",
        borderRadius: "50%",
        color: "#fff",
        fontSize: "20px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        margin: "0 auto 10px",
    },
    title: {
        margin: "0 0 6px",
        fontWeight: "bold",
    },
    message: {
        margin: 0,
        fontSize: "14px",
        color: "#333",
    },
};