'use client';
import { useState, useEffect } from 'react';
import { ScheduleUpdateResponse } from '@/types/schedule-update';
import Button from '../ui/Button';

interface ScheduleUpdateCardProps {
    className?: string;
}

export default function ScheduleUpdateCard({ className = '' }: ScheduleUpdateCardProps) {
    const [scheduleData, setScheduleData] = useState<ScheduleUpdateResponse | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

    const fetchScheduleUpdate = async () => {
        try {
            setLoading(true);
            setError(null);

            const response = await fetch('/api/schedule-update', {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                },
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const result = await response.json();

            if (result.success) {
                setScheduleData(result.data);
                setLastUpdated(new Date());
            } else {
                throw new Error(result.error || 'Failed to fetch schedule update data');
            }
        } catch (err) {
            console.error('Error fetching schedule update:', err);
            setError(err instanceof Error ? err.message : 'Failed to fetch schedule update data');
        } finally {
            setLoading(false);
        }
    };

    const formatTime = (seconds: number) => {
        if (seconds < 60) {
            return `${seconds.toFixed(1)}s`;
        }
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes}m ${remainingSeconds.toFixed(1)}s`;
    };

    const getStatusColor = (status: string) => {
        switch (status.toLowerCase()) {
            case 'completed':
                return 'text-green-800 bg-green-100';
            case 'processing':
                return 'text-yellow-800 bg-yellow-100';
            case 'failed':
                return 'text-red-800 bg-red-100';
            default:
                return 'text-gray-800 bg-gray-100';
        }
    };

    useEffect(() => {
        // Auto-fetch on component mount
        fetchScheduleUpdate();
    }, []);

    return (
        <div className={`bg-white border border-gray-200 rounded-lg p-6 shadow-sm ${className}`}>
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h2 className="text-[20px] font-semibold text-gray-900">Document Update Status</h2>
                </div>
                <Button
                    size="small"
                    className="text-[14px] py-2 px-4 bg-blue-600 hover:bg-blue-700 text-[#FFFFFF] rounded-md transition-colors"
                    onClick={fetchScheduleUpdate}
                    disabled={loading}
                >
                    {loading ? (
                        <div className="flex items-center gap-2">
                            <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                            <span>Refreshing...</span>
                        </div>
                    ) : (
                        <div className="flex items-center gap-2">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                            </svg>
                            <span>Refresh</span>
                        </div>
                    )}
                </Button>
            </div>

            {error && (
                <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-6">
                    <div className="flex items-center gap-3">
                        <div className="w-5 h-5 bg-red-500 rounded-full flex items-center justify-center">
                            <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                            </svg>
                        </div>
                        <p className="text-red-700 text-[14px] font-medium">{error}</p>
                    </div>
                </div>
            )}

            {loading && !scheduleData ? (
                <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-blue-500 mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading schedule update data...</p>
                </div>
            ) : scheduleData ? (
                <div className="space-y-6">
                    {/* Status and Key Metrics */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                            <div className="flex items-center justify-between mb-3">
                                <span className="text-[14px] font-medium text-gray-700">Status</span>
                                <span className={`px-2 py-1 rounded-full text-[14px] font-medium ${getStatusColor(scheduleData.status)}`}>
                                    {scheduleData.status}
                                </span>
                            </div>
                            <p className="text-3xl font-bold text-gray-900 mb-1">{scheduleData.new_documents_found}</p>
                            <p className="text-[14px] text-gray-600">New Documents Found</p>
                        </div>

                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                            <div className="flex items-center justify-between mb-3">
                                <span className="text-[14px] font-medium text-gray-700">Processing Time</span>
                                <span className="text-[14px] text-gray-500 font-mono">
                                    {formatTime(scheduleData.processing_time_seconds)}
                                </span>
                            </div>
                            <p className="text-3xl font-bold text-gray-900 mb-1">{scheduleData.documents_processed}</p>
                            <p className="text-[14px] text-gray-600">Documents Processed</p>
                        </div>
                    </div>

                    {/* Statistics Grid */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-center">
                            <p className="text-2xl font-bold text-gray-900 mb-1">{scheduleData.existing_documents}</p>
                            <p className="text-[14px] text-gray-600">Existing Documents</p>
                        </div>
                        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-center">
                            <p className="text-2xl font-bold text-gray-900 mb-1">{scheduleData.documents_skipped}</p>
                            <p className="text-[14px] text-gray-600">Skipped</p>
                        </div>
                        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-center">
                            <p className="text-2xl font-bold text-gray-900 mb-1">{scheduleData.documents_failed}</p>
                            <p className="text-[14px] text-gray-600">Failed</p>
                        </div>
                        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-center">
                            <p className="text-2xl font-bold text-gray-900 mb-1">{scheduleData.details.documents_inserted}</p>
                            <p className="text-[14px] text-gray-600">Inserted</p>
                        </div>
                    </div>

                    {/* New Documents List */}
                    {scheduleData.new_documents.length > 0 && (
                        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg font-semibold text-gray-900">New Documents</h3>
                                <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-[14px] font-medium">
                                    {scheduleData.new_documents.length} items
                                </span>
                            </div>
                            <div className="space-y-3 max-h-60 overflow-y-auto">
                                {scheduleData.new_documents.map((doc, index) => (
                                    <div key={doc._id} className="bg-white border border-gray-200 rounded-lg p-3">
                                        <div className="flex items-start justify-between">
                                            <div className="flex-1">
                                                <h4 className="text-[14px] font-medium text-gray-900 mb-2 line-clamp-2">
                                                    {doc.title}
                                                </h4>
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-[14px] font-medium">
                                                        {doc.source}
                                                    </span>
                                                    <span className="text-gray-500 text-[14px] font-mono">{doc.document_number}</span>
                                                    {doc.effective_date && (
                                                        <span className="text-gray-500 text-[14px]">
                                                            Effective: {new Date(doc.effective_date).toLocaleDateString()}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Processing Details */}
                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Processing Details</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <h4 className="text-[14px] font-semibold text-gray-700 mb-2">Sources Processed</h4>
                                <div className="flex flex-wrap gap-2">
                                    {scheduleData.details.sources_processed.map((source, index) => (
                                        <span key={index} className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-[14px]">
                                            {source}
                                        </span>
                                    ))}
                                </div>
                            </div>
                            <div>
                                <h4 className="text-[14px] font-semibold text-gray-700 mb-2">Search Terms</h4>
                                <div className="flex flex-wrap gap-2">
                                    {scheduleData.details.search_terms_used.map((term, index) => (
                                        <span key={index} className="bg-green-100 text-green-800 px-2 py-1 rounded text-[14px]">
                                            {term}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Last Updated */}
                    {lastUpdated && (
                        <div className="text-center">
                            <div className="inline-flex items-center gap-2 bg-gray-100 border border-gray-200 rounded-lg px-3 py-2">
                                <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                <p className="text-[14px] text-gray-600">
                                    Last updated: {lastUpdated.toLocaleString()}
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            ) : (
                <div className="text-center py-8">
                    <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                        <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                    </div>
                    <p className="text-gray-600">No schedule update data available</p>
                    <p className="text-gray-500 text-[14px] mt-1">Click refresh to fetch the latest data</p>
                </div>
            )}
        </div>
    );
}