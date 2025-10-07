'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Search, FileText, BarChart3, Calendar, Building2, AlertCircle, ExternalLink, Filter } from 'lucide-react';
import Link from 'next/link';

interface SearchResult {
    id: string;
    type: 'regulation' | 'scorecard' | 'selection';
    title: string;
    summary: string;
    source?: string;
    url?: string;
    documentId?: string;
    date?: string;
    topic?: string;
    matter?: string;
    keywords?: string[];
    agencies?: string[];
    company?: string;
    industry?: string[];
    jurisdictions?: string[];
    complianceScore?: number;
    riskLevel?: string;
    urgencyLevel?: string;
    userId?: string;
    selectedAt?: string;
    regulationId?: string;
}

interface SearchResponse {
    success: boolean;
    query: string;
    results: {
        regulations: SearchResult[];
        scorecards: SearchResult[];
        selections: SearchResult[];
        total: number;
    };
    pagination: {
        limit: number;
        offset: number;
        hasMore: boolean;
    };
}

export default function SearchPage() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const [searchQuery, setSearchQuery] = useState('');
    const [results, setResults] = useState<SearchResponse | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [selectedCategory, setSelectedCategory] = useState<'all' | 'regulations' | 'scorecards' | 'selections'>('all');

    const query = searchParams.get('q') || '';

    useEffect(() => {
        if (query) {
            setSearchQuery(query);
            performSearch(query);
        }
    }, [query]);

    const performSearch = useCallback(async (query: string) => {
        if (query.length < 3) {
            setError('Search query must be at least 3 characters long');
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
            const data = await response.json();

            if (data.success) {
                setResults(data);
            } else {
                setError(data.message || 'Search failed');
            }
        } catch (err) {
            setError('Failed to perform search');
            console.error('Search error:', err);
        } finally {
            setLoading(false);
        }
    }, []);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (searchQuery.trim().length >= 3) {
            router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
        }
    };

    const getMatterColor = (matter?: string) => {
        switch (matter) {
            case 'HIGH': return 'text-red-600 bg-red-50';
            case 'MEDIUM': return 'text-yellow-600 bg-yellow-50';
            case 'LOW': return 'text-green-600 bg-green-50';
            default: return 'text-gray-600 bg-gray-50';
        }
    };

    const getRiskLevelColor = (riskLevel?: string) => {
        switch (riskLevel?.toLowerCase()) {
            case 'high': return 'text-red-600 bg-red-50';
            case 'medium': return 'text-yellow-600 bg-yellow-50';
            case 'low': return 'text-green-600 bg-green-50';
            default: return 'text-gray-600 bg-gray-50';
        }
    };

    const filteredResults = () => {
        if (!results) return { regulations: [], scorecards: [], selections: [] };

        if (selectedCategory === 'regulations') {
            return { regulations: results.results.regulations, scorecards: [], selections: [] };
        } else if (selectedCategory === 'scorecards') {
            return { regulations: [], scorecards: results.results.scorecards, selections: [] };
        } else if (selectedCategory === 'selections') {
            return { regulations: [], scorecards: [], selections: results.results.selections };
        }

        return results.results;
    };

    const renderRegulationCard = (result: SearchResult) => (
        <div key={result.id} className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-blue-600" />
                    <span className="text-[16px] font-medium text-gray-600">{result.source}</span>
                    {result.matter && (
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getMatterColor(result.matter)}`}>
                            {result.matter}
                        </span>
                    )}
                </div>
                {result.url && (
                    <a
                        href={result.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-gray-400 hover:text-gray-600 transition-colors"
                    >
                        <ExternalLink className="w-4 h-4" />
                    </a>
                )}
            </div>

            <h3 className="text-[20px] font-semibold text-gray-900 mb-2 line-clamp-2">
                {result.title}
            </h3>

            {result.summary && (
                <p className="text-gray-600 text-[16px] mb-3 line-clamp-3">
                    {result.summary}
                </p>
            )}

            <div className="flex flex-wrap gap-2 mb-3">
                {result.agencies?.slice(0, 3).map((agency, index) => (
                    <span key={index} className="px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded">
                        {agency}
                    </span>
                ))}
                {result.keywords?.slice(0, 3).map((keyword, index) => (
                    <span key={index} className="px-2 py-1 bg-gray-50 text-gray-700 text-xs rounded">
                        {keyword}
                    </span>
                ))}
            </div>

            <div className="flex items-center justify-between text-[16px] text-gray-500">
                <div className="flex items-center gap-4">
                    {result.date && (
                        <div className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            <span>{new Date(result.date).toLocaleDateString()}</span>
                        </div>
                    )}
                    {result.documentId && (
                        <span className="font-mono text-xs">ID: {result.documentId}</span>
                    )}
                </div>
                <Link
                    href={`/regmonitor/details?id=${result.id}`}
                    className="text-blue-600 hover:text-blue-800 font-medium"
                >
                    View Details →
                </Link>
            </div>
        </div>
    );

    const renderScorecardCard = (result: SearchResult) => (
        <div key={result.id} className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-green-600" />
                    <span className="text-[16px] font-medium text-gray-600">Scorecard</span>
                    {result.riskLevel && (
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRiskLevelColor(result.riskLevel)}`}>
                            {result.riskLevel}
                        </span>
                    )}
                </div>
            </div>

            <h3 className="text-[20px] font-semibold text-gray-900 mb-2">
                {result.title}
            </h3>

            {result.summary && (
                <p className="text-gray-600 text-[16px] mb-3 line-clamp-3">
                    {result.summary}
                </p>
            )}

            <div className="grid grid-cols-2 gap-4 mb-3">
                <div>
                    <span className="text-[16px] text-gray-500">Compliance Score</span>
                    <div className="text-2xl font-bold text-green-600">
                        {(result.complianceScore || 0) * 10}%
                    </div>
                </div>
                {/* <div>
                    <span className="text-[16px] text-gray-500">Urgency Level</span>
                    <div className="text-[20px] font-semibold text-gray-900">
                        {result.urgencyLevel || 'N/A'}
                    </div>
                </div> */}
            </div>

            <div className="flex flex-wrap gap-2 mb-3">
                {result.industry?.slice(0, 3).map((industry, index) => (
                    <span key={index} className="px-2 py-1 bg-green-50 text-green-700 text-xs rounded">
                        {industry}
                    </span>
                ))}
                {result.jurisdictions?.slice(0, 3).map((jurisdiction, index) => (
                    <span key={index} className="px-2 py-1 bg-gray-50 text-gray-700 text-xs rounded">
                        {jurisdiction}
                    </span>
                ))}
            </div>

            <div className="flex items-center justify-between text-[16px] text-gray-500">
                <div className="flex items-center gap-1">
                    <Building2 className="w-4 h-4" />
                    <span>{result.company}</span>
                </div>
                <Link
                    href={`/scorecard/details?id=${result.id}`}
                    className="text-green-600 hover:text-green-800 font-medium"
                >
                    View Details →
                </Link>
            </div>
        </div>
    );

    const renderSelectionCard = (result: SearchResult) => (
        <div key={result.id} className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-purple-600" />
                    <span className="text-[16px] font-medium text-gray-600">Selected Regulation</span>
                    {result.matter && (
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getMatterColor(result.matter)}`}>
                            {result.matter}
                        </span>
                    )}
                </div>
                {result.url && (
                    <a
                        href={result.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-gray-400 hover:text-gray-600 transition-colors"
                    >
                        <ExternalLink className="w-4 h-4" />
                    </a>
                )}
            </div>

            <h3 className="text-[20px] font-semibold text-gray-900 mb-2 line-clamp-2">
                {result.title}
            </h3>

            {result.summary && (
                <p className="text-gray-600 text-[16px] mb-3 line-clamp-3">
                    {result.summary}
                </p>
            )}

            <div className="flex flex-wrap gap-2 mb-3">
                {result.agencies?.slice(0, 3).map((agency, index) => (
                    <span key={index} className="px-2 py-1 bg-purple-50 text-purple-700 text-xs rounded">
                        {agency}
                    </span>
                ))}
                {result.keywords?.slice(0, 3).map((keyword, index) => (
                    <span key={index} className="px-2 py-1 bg-gray-50 text-gray-700 text-xs rounded">
                        {keyword}
                    </span>
                ))}
            </div>

            <div className="flex items-center justify-between text-[16px] text-gray-500">
                <div className="flex items-center gap-4">
                    {result.date && (
                        <div className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            <span>{new Date(result.date).toLocaleDateString()}</span>
                        </div>
                    )}
                    {result.selectedAt && (
                        <div className="flex items-center gap-1">
                            <span className="text-xs text-purple-600">Selected: {new Date(result.selectedAt).toLocaleDateString()}</span>
                        </div>
                    )}
                </div>
                <Link
                    href={`/regmonitor/details?id=${result.regulationId}`}
                    className="text-purple-600 hover:text-purple-800 font-medium"
                >
                    View Details →
                </Link>
            </div>
        </div>
    );

    const filtered = filteredResults();

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Results Header */}
                {results && (
                    <div className="mb-6">
                        <div className="flex items-center justify-between mb-4">
                            <h1 className="text-2xl font-bold text-gray-900">
                                Search Results for "{results.query}"
                            </h1>
                        </div>
                        <div className="flex items-baseline justify-between flex-col md:flex-row">
                            <div className="flex gap-2 mb-6">
                                <button
                                    onClick={() => setSelectedCategory('all')}
                                    className={`px-4 py-2 rounded-lg text-[14px] font-medium transition-colors ${selectedCategory === 'all'
                                        ? 'bg-blue-600 text-[#FFFFFF]'
                                        : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
                                        }`}
                                >
                                    All ({results.results.total})
                                </button>
                                <button
                                    onClick={() => setSelectedCategory('scorecards')}
                                    className={`px-4 py-2 rounded-lg text-[14px] font-medium transition-colors ${selectedCategory === 'scorecards'
                                        ? 'bg-blue-600 text-[#FFFFFF]'
                                        : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
                                        }`}
                                >
                                    Scorecards ({results.results.scorecards.length})
                                </button>

                                <button
                                    onClick={() => setSelectedCategory('regulations')}
                                    className={`px-4 py-2 rounded-lg text-[14px] font-medium transition-colors ${selectedCategory === 'regulations'
                                        ? 'bg-blue-600 text-[#FFFFFF]'
                                        : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
                                        }`}
                                >
                                    Regulations ({results.results.regulations.length})
                                </button>

                                <button
                                    onClick={() => setSelectedCategory('selections')}
                                    className={`px-4 py-2 rounded-lg text-[14px] font-medium transition-colors ${selectedCategory === 'selections'
                                        ? 'bg-blue-600 text-[#FFFFFF]'
                                        : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
                                        }`}
                                >
                                    Selected Regulations ({results.results.selections.length})
                                </button>
                            </div>
                            <form onSubmit={handleSearch} className="relative max-w-2xl flex-1  max-w-[350px]">
                                <div className="relative">
                                    <input
                                        type="text"
                                        placeholder="Search regulations, scorecards, and more..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="w-full px-4 py-3 pl-12 pr-4 text-[16px] bg-[#FFFFFF] border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    />
                                    <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* Loading State */}
                {loading && (
                    <div className="flex items-center justify-center py-12">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                        <span className="ml-3 text-gray-600">Searching...</span>
                    </div>
                )}

                {/* Error State */}
                {error && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                        <div className="flex items-center gap-2">
                            <AlertCircle className="w-5 h-5 text-red-600" />
                            <span className="text-red-800">{error}</span>
                        </div>
                    </div>
                )}

                {/* No Results */}
                {results && results.results.total === 0 && !loading && (
                    <div className="text-center py-12">
                        <Search className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-[20px] font-medium text-gray-900 mb-2">No results found</h3>
                        <p className="text-gray-600">
                            Try adjusting your search terms or browse our categories above.
                        </p>
                    </div>
                )}

                {/* Results */}
                {results && results.results.total > 0 && !loading && (
                    <div className="space-y-6">
                        {/* Regulations */}
                        {filtered.regulations.length > 0 && (
                            <div>
                                <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                                    <FileText className="w-5 h-5 text-blue-600" />
                                    Regulations ({filtered.regulations.length})
                                </h2>
                                <div className="grid gap-4">
                                    {filtered.regulations.map(renderRegulationCard)}
                                </div>
                            </div>
                        )}

                        {/* Scorecards */}
                        {filtered.scorecards.length > 0 && (
                            <div>
                                <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                                    <BarChart3 className="w-5 h-5 text-green-600" />
                                    Scorecards ({filtered.scorecards.length})
                                </h2>
                                <div className="grid gap-4">
                                    {filtered.scorecards.map(renderScorecardCard)}
                                </div>
                            </div>
                        )}

                        {/* Selections */}
                        {filtered.selections.length > 0 && (
                            <div>
                                <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                                    <FileText className="w-5 h-5 text-purple-600" />
                                    Selected Regulations ({filtered.selections.length})
                                </h2>
                                <div className="grid gap-4">
                                    {filtered.selections.map(renderSelectionCard)}
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Empty State */}
                {!results && !loading && !error && (
                    <div className="text-center py-12">
                        <Search className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-[20px] font-medium text-gray-900 mb-2">Start your search</h3>
                        <p className="text-gray-600">
                            Enter at least 3 characters to search through regulations and scorecards.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
