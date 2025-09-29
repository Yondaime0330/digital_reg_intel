import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation';
import Loader from '../ui/Loader';
import { SwitchToggle } from '../ui/SwitchToggle';
import Button from '../ui/Button';
import { supabase } from '@/lib/supabaseClient';
import toast from 'react-hot-toast';

const domainOptions = [
    { value: "ai", label: "AI" },
    { value: "crypto", label: "Crypto" },
    { value: "finance", label: "Finance" },
];

const jurisdictionOptions = [
    {
        value: "us_federal",
        label: "United States – Federal Only",
        region: "United States",
        description:
            "Covers rules and guidance from U.S. federal agencies responsible for AI, crypto, DeFi, and blockchain regulation.",
    },
    {
        value: "eu_wide",
        label: "European Union – EU-Wide Regulations",
        region: "European Union",
        description:
            "Covers EU-level legislation, directives, and agency updates related to digital innovation and financial technologies.",
    },
    {
        value: "future_states",
        label: "Additional jurisdictions coming soon",
        region: "Coming Soon",
        description:
            "U.S. States, UK, Canada, Asia-Pacific launching in future releases. You'll be notified as they become available.",
        disabled: true,
    },
];

const agencyOptions = [
    {
        value: "sec",
        label: "SEC – Securities and Exchange Commission",
        region: "US",
    },
    {
        value: "cftc",
        label: "CFTC – Commodity Futures Trading Commission",
        region: "US",
    },
    {
        value: "ftc",
        label: "FTC – Federal Trade Commission",
        region: "US",
    },
    {
        value: "fincen",
        label: "FinCEN – Financial Crimes Enforcement Network",
        region: "US",
    },
    {
        value: "ostp",
        label: "OSTP – White House Office of Science and Technology Policy",
        region: "US",
    },
    {
        value: "ntia",
        label: "NTIA – National Telecommunications and Information Administration",
        region: "US",
    },
    {
        value: "cisa",
        label: "CISA – Cybersecurity and Infrastructure Security Agency",
        region: "US",
    },
    {
        value: "european_commission",
        label: "European Commission",
        region: "EU",
    },
    {
        value: "european_parliament",
        label: "European Parliament",
        region: "EU",
    },
    {
        value: "ecb",
        label: "European Central Bank (ECB)",
        region: "EU",
    },
    {
        value: "esma",
        label: "ESMA – European Securities and Markets Authority",
        region: "EU",
    },
    {
        value: "future_agencies",
        label: "More agencies coming soon",
        region: "Coming Soon",
        disabled: true,
    },
];

export default function Preferences() {
    const [alertFrequency, setAlertFrequency] = useState("Weekly");
    const [riskLevel, setRiskLevel] = useState("Medium");
    const [preferredAgencies, setPreferredAgencies] = useState<string[]>([]);
    const [selectedDomains, setSelectedDomains] = useState<string[]>([]);
    const [selectedJurisdictions, setSelectedJurisdictions] = useState<string[]>([]);
    const [allJurisdictionsSelected, setAllJurisdictionsSelected] = useState(false);
    const [allAgenciesSelected, setAllAgenciesSelected] = useState(false);
    const [showDomainError, setShowDomainError] = useState(false);
    const [showJurisdictionError, setShowJurisdictionError] = useState(false);
    const [showPreview, setShowPreview] = useState(false);
    const [loading, setLoading] = useState<boolean>(true);
    const [userId, setUserId] = useState<string | null>(null);

    const router = useRouter();

    const handleAllJurisdictionsChange = () => {
        const isSelected = !allJurisdictionsSelected;
        setAllJurisdictionsSelected(isSelected);
        setSelectedJurisdictions(
            isSelected
                ? jurisdictionOptions
                    .filter((j) => !j.disabled)
                    .map((j) => j.value)
                : []
        );
    };

    const handleAllAgenciesChange = () => {
        const isSelected = !allAgenciesSelected;
        setAllAgenciesSelected(isSelected);
        setPreferredAgencies(
            isSelected
                ? agencyOptions
                    .filter((a) => !a.disabled)
                    .map((a) => a.value)
                : []
        );
    };

    const handleDomainToggle = (domain: string) => {
        if (selectedDomains.includes(domain)) {
            setSelectedDomains(selectedDomains.filter((d) => d !== domain));
        } else {
            setSelectedDomains([...selectedDomains, domain]);
        }
    };

    useEffect(() => {
        const fetchSessionAndPreferences = async () => {
            setLoading(true);
            const {
                data: { session },
                error: sessionError,
            } = await supabase.auth.getSession();

            if (sessionError || !session?.user) {
                console.error("Session error:", sessionError);
                toast.error("Please login to access preferences.", {
                    position: "top-right",
                    duration: 3000,
                    style: {
                        background: '#fef2f2',
                        color: '#b91c1c',
                        border: '1px solid #b91c1c',
                        fontSize: '16px',
                        fontFamily: 'Inter, sans-serif',
                    },
                });
                router.push("/auth/login");
                return;
            }

            setUserId(session.user.id);

            const { data, error: prefsError } = await supabase
                .from("alert_preferences")
                .select("risk_level, preferred_agencies, preferred_jurisdictions, preferred_domains")
                // .select("alert_frequency, risk_level, preferred_agencies, preferred_jurisdictions, preferred_domains")
                .eq("user_id", session.user.id)
                .single();

            if (prefsError && prefsError.code !== "PGRST116") {
                toast.error("Failed to load alert preferences.", {
                    position: "top-right",
                    duration: 3000,
                    style: {
                        background: '#fef2f2',
                        color: '#b91c1c',
                        border: '1px solid #b91c1c',
                        fontSize: '16px',
                        fontFamily: 'Inter, sans-serif',
                    },
                });
                console.error("Preferences fetch error:", prefsError);
            } else if (data) {
                setRiskLevel(data.risk_level ?? "Medium");
                // setAlertFrequency(data.alert_frequency ?? "Weekly");
                setPreferredAgencies(data.preferred_agencies?.length ? data.preferred_agencies : []);
                setSelectedJurisdictions(data.preferred_jurisdictions?.length ? data.preferred_jurisdictions : []);
                setSelectedDomains(data.preferred_domains?.length ? data.preferred_domains : []);

                // Check if all non-disabled jurisdictions are selected
                const availableJurisdictions = jurisdictionOptions
                    .filter((j) => !j.disabled)
                    .map((j) => j.value);
                setAllJurisdictionsSelected(
                    availableJurisdictions.length > 0 &&
                    data.preferred_jurisdictions?.length > 0 &&
                    availableJurisdictions.every((j) => data.preferred_jurisdictions.includes(j))
                );

                // Check if all non-disabled agencies are selected
                const availableAgencies = agencyOptions
                    .filter((a) => !a.disabled)
                    .map((a) => a.value);
                setAllAgenciesSelected(
                    availableAgencies.length > 0 &&
                    data.preferred_agencies?.length > 0 &&
                    availableAgencies.every((a) => data.preferred_agencies.includes(a))
                );
            }

            setLoading(false);
        };

        fetchSessionAndPreferences();
    }, [router]);

    const handleSubmit = async () => {
        if (!userId) {
            toast.error("Please login to save preferences.", {
                position: "top-right",
                duration: 3000,
                style: {
                    background: '#fef2f2',
                    color: '#b91c1c',
                    border: '1px solid #b91c1c',
                    fontSize: '16px',
                    fontFamily: 'Inter, sans-serif',
                },
            });
            return;
        }

        if (selectedDomains.length === 0) {
            setShowDomainError(true);
            toast.error("Please select at least one domain.", {
                position: "top-right",
                duration: 3000,
                style: {
                    background: '#fef2f2',
                    color: '#b91c1c',
                    border: '1px solid #b91c1c',
                    fontSize: '16px',
                    fontFamily: 'Inter, sans-serif',
                },
            });
            return;
        } else {
            setShowDomainError(false);
        }

        if (selectedJurisdictions.length === 0) {
            setShowJurisdictionError(true);
            toast.error("Please select at least one jurisdiction.", {
                position: "top-right",
                duration: 3000,
                style: {
                    background: '#fef2f2',
                    color: '#b91c1c',
                    border: '1px solid #b91c1c',
                    fontSize: '16px',
                    fontFamily: 'Inter, sans-serif',
                },
            });
            return;
        } else {
            setShowJurisdictionError(false);
        }

        setLoading(true);

        try {
            const payload = {
                message: "Preferences update",
                data: [
                    {
                        user_id: userId,
                        // alert_frequency: alertFrequency,
                        risk_level: riskLevel,
                        preferred_jurisdictions: selectedJurisdictions,
                        preferred_agencies: preferredAgencies,
                        preferred_domains: selectedDomains,
                    },
                ],
            };

            const res = await fetch("/api/alert-preferences", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });

            if (res.ok) {
                toast.success("Alert preferences saved!", {
                    position: "top-right",
                    duration: 3000,
                    style: {
                        background: '#e6f0ff',
                        color: '#2A5BD7',
                        border: '1px solid #2A5BD7',
                        fontSize: '16px',
                        fontFamily: 'Inter, sans-serif',
                    },
                });
            } else {
                toast.error("Failed to save preferences.", {
                    position: "top-right",
                    duration: 3000,
                    style: {
                        background: '#fef2f2',
                        color: '#b91c1c',
                        border: '1px solid #b91c1c',
                        fontSize: '16px',
                        fontFamily: 'Inter, sans-serif',
                    },
                });
                const errorData = await res.json();
                console.error("API error response:", errorData);
            }
        } catch (err) {
            toast.error("Something went wrong.", {
                position: "top-right",
                duration: 3000,
                style: {
                    background: '#fef2f2',
                    color: '#b91c1c',
                    border: '1px solid #b91c1c',
                    fontSize: '16px',
                    fontFamily: 'Inter, sans-serif',
                },
            });
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const isDisabled = loading || !userId;

    if (loading && !userId) {
        return (
            <div className="w-full max-w-full">
                <div className="bg-secondary rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="px-4 sm:px-6 lg:px-8 py-6">
                        <div className="flex items-center justify-center py-12">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                            <span className="ml-3 text-muted-light">Loading ...</span>
                        </div>
                    </div>
                </div>
            </div>
        );
    }
    return (
        <div className="w-full flex-1 bg-secondary rounded-xl shadow-sm border border-gray-100">
            {/* Header Section */}
            <div className="px-4 sm:px-6 lg:px-8 py-6 sm:py-8 border-b border-gray-100">
                <div className="space-y-2">
                    <h1 className="text-lg sm:text-xl lg:text-2xl font-bold text-white leading-tight">
                        Alert Preferences
                    </h1>
                    <p className="text-sm sm:text-base text-muted-light leading-relaxed">
                        Customize which regulatory updates you'd like to receive
                    </p>
                </div>
            </div>

            {/* Content Sections */}
            <div className="px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8 sm:space-y-10 lg:space-y-12">

                {/* Domains Section */}
                <section className="space-y-4 sm:space-y-6">
                    <div className="space-y-2">
                        <h2 className="text-base sm:text-lg font-semibold text-white">
                            Domains to Monitor
                        </h2>
                        <p className="text-xs sm:text-sm text-muted-light leading-relaxed">
                            Select all domains you want to monitor. You'll receive alerts from each.
                        </p>
                    </div>

                    <div className="space-y-3 sm:space-y-4">
                        {domainOptions.map((domain) => (
                            <div
                                key={domain.value}
                                className="flex items-center justify-between p-3 sm:p-4 lg:p-5 border border-gray-200 rounded-lg hover:border-gray-300 transition-all duration-200 cursor-pointer group"
                                onClick={() => handleDomainToggle(domain.value)}
                            >
                                <span className="text-sm sm:text-base font-medium text-white group-hover:text-white">
                                    {domain.label}
                                </span>
                                <SwitchToggle
                                    checked={selectedDomains.includes(domain.value)}
                                    onChange={() => handleDomainToggle(domain.value)}
                                    disabled={isDisabled}
                                />
                            </div>
                        ))}
                    </div>

                    {showDomainError && (
                        <div className="p-3 sm:p-4 bg-red-50 border border-red-200 rounded-lg">
                            <p className="text-sm text-red-700 font-medium">
                                Please select at least one domain.
                            </p>
                        </div>
                    )}
                </section>

                {/* Jurisdictions Section */}
                <section className="space-y-4 sm:space-y-6">
                    <div className="space-y-2">
                        <h2 className="text-base sm:text-lg font-semibold text-white">
                            Jurisdictions to Track
                        </h2>
                        <p className="text-xs sm:text-sm text-muted-light leading-relaxed">
                            Jurisdictions help tailor your alerts by geography.
                        </p>
                    </div>

                    <div className="space-y-3 sm:space-y-4">
                        {/* All Jurisdictions Option */}
                        <div className="p-4 sm:p-5 lg:p-6 border-2 border-blue-200 bg-blue-50 rounded-lg">
                            <div className="flex items-start justify-between gap-4">
                                <div className="flex-1 space-y-1">
                                    <h3 className="text-sm sm:text-base font-semibold text-blue-900">
                                        All Jurisdictions (Recommended)
                                    </h3>
                                    <p className="text-xs sm:text-sm text-blue-700 leading-relaxed">
                                        Receive alerts from all currently supported jurisdictions in your plan.
                                    </p>
                                </div>
                                <div className="flex-shrink-0">
                                    <SwitchToggle
                                        checked={allJurisdictionsSelected}
                                        onChange={handleAllJurisdictionsChange}
                                        disabled={isDisabled}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Individual Jurisdictions */}
                        {jurisdictionOptions.map((jurisdiction) => (
                            <div
                                key={jurisdiction.value}
                                className={`p-3 sm:p-4 lg:p-5 border rounded-lg transition-all duration-200 ${jurisdiction.disabled
                                    ? 'border-gray-200 cursor-not-allowed opacity-60'
                                    : 'border-gray-200 border-gray-300 cursor-pointer'
                                    }`}
                                onClick={() => !jurisdiction.disabled && !isDisabled && setSelectedJurisdictions(prev =>
                                    prev.includes(jurisdiction.value)
                                        ? prev.filter(v => v !== jurisdiction.value)
                                        : [...prev, jurisdiction.value]
                                )}
                            >
                                <div className="flex items-center justify-between gap-4">
                                    <span className={`text-sm sm:text-base font-medium ${jurisdiction.disabled ? 'text-muted' : 'text-white'
                                        }`}>
                                        {jurisdiction.label}
                                    </span>
                                    <SwitchToggle
                                        checked={selectedJurisdictions.includes(jurisdiction.value)}
                                        onChange={() => {
                                            setAllJurisdictionsSelected(false);
                                            setSelectedJurisdictions((prev) =>
                                                prev.includes(jurisdiction.value)
                                                    ? prev.filter((v) => v !== jurisdiction.value)
                                                    : [...prev, jurisdiction.value]
                                            );
                                        }}
                                        disabled={isDisabled || jurisdiction.disabled}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>

                    {showJurisdictionError && (
                        <div className="p-3 sm:p-4 bg-red-50 border border-red-200 rounded-lg">
                            <p className="text-sm text-red-700 font-medium">
                                Please select at least one jurisdiction.
                            </p>
                        </div>
                    )}
                </section>

                {/* Agencies Section */}
                <section className="space-y-6 sm:space-y-8">
                    <div className="space-y-2">
                        <h2 className="text-base sm:text-lg font-semibold text-white">
                            Filter by Regulatory Agencies (Optional)
                        </h2>
                        <p className="text-xs sm:text-sm text-muted-light leading-relaxed">
                            Filter alerts by specific regulatory agencies for more targeted updates.
                        </p>
                    </div>

                    {/* All Agencies Option */}
                    <div className="p-4 sm:p-5 lg:p-6 border-2 border-green-200 bg-green-50 rounded-lg">
                        <div className="flex items-start justify-between gap-4">
                            <div className="flex-1 space-y-1">
                                <h3 className="text-sm sm:text-base font-semibold text-green-900">
                                    All Agencies (Recommended)
                                </h3>
                                <p className="text-xs sm:text-sm text-green-700 leading-relaxed">
                                    Receive alerts from all supported agencies in your selected jurisdictions.
                                </p>
                            </div>
                            <SwitchToggle
                                checked={allAgenciesSelected}
                                onChange={handleAllAgenciesChange}
                                disabled={isDisabled}
                            />
                        </div>
                    </div>

                    {/* U.S. Federal Agencies */}
                    <div className="space-y-4 sm:space-y-6">
                        <h3 className="text-sm sm:text-base font-semibold text-white border-b border-gray-200 pb-2">
                            U.S. Federal Agencies
                        </h3>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4">
                            {agencyOptions
                                .filter((agency) => agency.region === "US")
                                .map((agency) => (
                                    <div
                                        key={agency.value}
                                        className={`p-3 sm:p-4 border rounded-lg transition-all duration-200 ${agency.disabled
                                            ? 'cursor-not-allowed opacity-60'
                                            : ' hover:border-gray-300  cursor-pointer'
                                            }`}
                                        onClick={() => !agency.disabled && !isDisabled && setPreferredAgencies(prev =>
                                            prev.includes(agency.value)
                                                ? prev.filter(v => v !== agency.value)
                                                : [...prev, agency.value]
                                        )}
                                    >
                                        <div className="flex items-center justify-between gap-3">
                                            <span className={`text-xs sm:text-sm font-medium leading-tight ${agency.disabled ? 'text-muted' : 'text-white'
                                                }`}>
                                                {agency.label}
                                            </span>
                                            <SwitchToggle
                                                checked={preferredAgencies.includes(agency.value)}
                                                onChange={() => {
                                                    setAllAgenciesSelected(false);
                                                    setPreferredAgencies((prev) =>
                                                        prev.includes(agency.value)
                                                            ? prev.filter((v) => v !== agency.value)
                                                            : [...prev, agency.value]
                                                    );
                                                }}
                                                disabled={isDisabled || agency.disabled}
                                            />
                                        </div>
                                    </div>
                                ))}
                        </div>
                    </div>

                    {/* European Union Agencies */}
                    <div className="space-y-4 sm:space-y-6">
                        <h3 className="text-sm sm:text-base font-semibold text-white border-b border-gray-200 pb-2">
                            European Union Agencies
                        </h3>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4">
                            {agencyOptions
                                .filter((agency) => agency.region === "EU")
                                .map((agency) => (
                                    <div
                                        key={agency.value}
                                        className={`p-3 sm:p-4 border rounded-lg transition-all duration-200 ${agency.disabled
                                            ? 'border-gray-200 cursor-not-allowed opacity-60'
                                            : 'border-gray-200 hover:border-gray-300 cursor-pointer'
                                            }`}
                                        onClick={() => !agency.disabled && !isDisabled && setPreferredAgencies(prev =>
                                            prev.includes(agency.value)
                                                ? prev.filter(v => v !== agency.value)
                                                : [...prev, agency.value]
                                        )}
                                    >
                                        <div className="flex items-center justify-between gap-3">
                                            <span className={`text-xs sm:text-sm font-medium leading-tight ${agency.disabled ? 'text-muted' : 'text-white'
                                                }`}>
                                                {agency.label}
                                            </span>
                                            <SwitchToggle
                                                checked={preferredAgencies.includes(agency.value)}
                                                onChange={() => {
                                                    setAllAgenciesSelected(false);
                                                    setPreferredAgencies((prev) =>
                                                        prev.includes(agency.value)
                                                            ? prev.filter((v) => v !== agency.value)
                                                            : [...prev, agency.value]
                                                    );
                                                }}
                                                disabled={isDisabled || agency.disabled}
                                            />
                                        </div>
                                    </div>
                                ))}
                        </div>
                    </div>
                </section>
            </div>

            {/* Footer Section */}
            <div className="px-4 sm:px-6 lg:px-8 py-6 sm:py-8 border-t border-gray-100">
                <div className="flex flex-col sm:flex-row justify-end gap-3 sm:gap-4">
                    <Button
                        type="submit"
                        variant="primary"
                        size="medium"
                        disabled={loading}
                        className="w-full sm:w-auto min-w-[120px]"
                        onClick={handleSubmit}
                    >
                        {loading ? "Saving..." : "Save Changes"}
                    </Button>
                </div>
            </div>
        </div>
    )
}