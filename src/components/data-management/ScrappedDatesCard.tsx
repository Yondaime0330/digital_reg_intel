'use client';

import React, { useState, useEffect } from 'react';
import { ScrappedDatesResponse, ScrappedDate, ScrappedDocument } from '@/types/scrapped-dates';

interface ScrappedDatesCardProps {
    daysBack?: number;
}

const ScrappedDatesCard: React.FC<ScrappedDatesCardProps> = ({ daysBack = 30 }) => {
    const [data, setData] = useState<ScrappedDatesResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [expandedDate, setExpandedDate] = useState<string | null>(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const response = await fetch(`/api/scrapped-dates?days_back=${daysBack}`);

                if (!response.ok) {
                    throw new Error('Failed to fetch scrapped dates');
                }

                const result = await response.json();
                setData(result);
            } catch (err) {
                setError(err instanceof Error ? err.message : 'An error occurred');
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [daysBack]);

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const getSourceColor = (source: string) => {
        switch (source) {
            case 'EUR-LEX':
                return 'bg-blue-100 text-blue-800';
            case 'Federal Register':
                return 'bg-green-100 text-green-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    const toggleExpanded = (date: string) => {
        setExpandedDate(expandedDate === date ? null : date);
    };

    if (loading) {
        return (
            <div className="bg-white rounded-lg shadow-md p-6">
                <div className="animate-pulse">
                    <div className="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
                    <div className="space-y-3">
                        <div className="h-4 bg-gray-200 rounded"></div>
                        <div className="h-4 bg-gray-200 rounded w-5/6"></div>
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-white rounded-lg shadow-md p-6">
                <div className="text-red-600">
                    <h3 className="text-lg font-semibold mb-2">Error</h3>
                    <p>{error}</p>
                </div>
            </div>
        );
    }

    if (!data) {
        return (
            <div className="bg-white rounded-lg shadow-md p-6">
                <p>No data available</p>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-[20px] font-semibold text-gray-900">
                    Recent Regulatory Activity
                </h3>
                {/* <span className="text-[14px] text-gray-500">
                    Last {daysBack} days
                </span> */}
            </div>

            <div className="mb-4">
                <div className="flex items-center justify-between">
                    <span className="text-[14px] font-medium text-gray-700">Total Documents</span>
                    <span className="text-2xl font-bold text-blue-600">
                        {data.total_documents}
                    </span>
                </div>
            </div>

            <div className="space-y-3">
                {data.dates.map((dateData: ScrappedDate) => (
                    <div key={dateData.date} className="border rounded-lg p-4">
                        <div
                            className="flex justify-between items-center cursor-pointer hover:bg-gray-50"
                            onClick={() => toggleExpanded(dateData.date)}
                        >
                            <div className="flex items-center space-x-3">
                                <div className="text-[14px] font-medium text-gray-900">
                                    {formatDate(dateData.date)}
                                </div>
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[14px] font-medium bg-blue-100 text-blue-800">
                                    {dateData.count} documents
                                </span>
                            </div>
                            <div className="text-gray-400">
                                {expandedDate === dateData.date ? '▼' : '▶'}
                            </div>
                        </div>

                        {expandedDate === dateData.date && (
                            <div className="mt-4 space-y-3">
                                {dateData.documents.map((doc: ScrappedDocument) => (
                                    <div key={doc._id} className="bg-gray-50 rounded-lg p-3">
                                        <div className="flex items-start justify-between mb-2">
                                            <span className={`inline-flex items-center px-2 py-1 rounded-full text-[14px] font-medium ${getSourceColor(doc.source)}`}>
                                                {doc.source}
                                            </span>
                                            <span className="text-[14px] text-gray-500">
                                                ID: {doc.id}
                                            </span>
                                        </div>
                                        <h4 className="text-[16px] font-medium text-gray-900 mb-2 line-clamp-2">
                                            {doc.title}
                                        </h4>
                                        <div className="flex items-center space-x-4 text-[14px] text-gray-500">
                                            {doc.effective_date && (
                                                <span>
                                                    Effective: {formatDate(doc.effective_date)}
                                                </span>
                                            )}
                                            <span>
                                                Scraped: {formatDate(doc.scrapped_date)}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                ))}
            </div>

            {data.dates.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                    <p>No regulatory documents found for the last {daysBack} days</p>
                </div>
            )}
        </div>
    );
};

export default ScrappedDatesCard;