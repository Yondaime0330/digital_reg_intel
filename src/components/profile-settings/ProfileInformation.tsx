
import { useState, useEffect } from 'react'
import Button from 'components/ui/Button';
import toast from 'react-hot-toast';
import { ChevronDown } from 'lucide-react';
import { supabase } from 'lib/supabaseClient';
import { useRouter } from 'next/navigation';

const countryCodes = [
    { name: "India", dial_code: "+91", minLength: 10, maxLength: 10 },
    { name: "United States", dial_code: "+1", minLength: 10, maxLength: 10 },
    { name: "United Kingdom", dial_code: "+44", minLength: 10, maxLength: 11 },
    { name: "Germany", dial_code: "+49", minLength: 5, maxLength: 11 },
    { name: "UAE", dial_code: "+971", minLength: 9, maxLength: 9 },
    { name: "Japan", dial_code: "+81", minLength: 9, maxLength: 10 },
    // Add more as needed
];

export default function ProfileInformation() {
    const router = useRouter();

    const [jobTitle, setJobTitle] = useState('');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [bio, setBio] = useState('');
    const [successMessage, setSuccessMessage] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [fullName, setFullName] = useState("");
    const [role, setRole] = useState("");
    const [focusAreas, setFocusAreas] = useState<string[]>([]);
    const [jurisdictions, setJurisdictions] = useState<string[]>([]);
    const [errorMessage, setErrorMessage] = useState('');
    const [error, setError] = useState("");
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [userId, setUserId] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const isFormValid = role && focusAreas.length && jurisdictions.length;
    const [countryCode, setCountryCode] = useState("+1");

    // Fetch profile data
    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const { data: profiles, error } = await supabase
                    .from('user_metadata')
                    .select('job_title, phone_number, user_role, focus_domains, jurisdictions')
                    .eq('user_id', userId);

                if (error) {
                    console.error('Profile fetch error:', error.message);
                    return;
                }

                if (profiles.length === 1) {
                    const profile = profiles[0];
                    setJobTitle(profile.job_title || '');
                    setPhoneNumber(profile.phone_number || '');
                    setRole(profile.user_role || '');
                    setFocusAreas(profile.focus_domains || []);
                    setJurisdictions(profile.jurisdictions || []);
                } else {
                    console.warn('No profile found or multiple profiles returned for userId:', userId);
                }
            }
            catch (error) {
                console.error('Unexpected error while fetching profile:', error);
            }
        };

        if (userId) fetchProfile();
    }, [supabase, userId]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setErrorMessage('');

        if (!username || !email || !jobTitle || !phoneNumber || jurisdictions.length === 0) {
            setErrorMessage("Please fill out all required fields and select at least one jurisdiction.");
            setIsSubmitting(false);
            return;
        }

        try {
            const res = await fetch('/api/update-profile', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId,
                    username,
                    email, // still read-only
                    jobTitle,
                    phoneNumber,
                    user_role: role, // new field
                    focus_domains: focusAreas, // new field (array)
                    jurisdictions, // new field (array)
                }),
            });

            const data = await res.json();

            if (res.ok) {
                setSuccessMessage('profile created successfully!');
                toast.success('profile created successfully!');
            } else {
                setErrorMessage(data?.message || "Failed to update profile.");
                toast.error(data?.message || "Something went wrong, please try again.");
            }
        } catch (err) {
            console.error(err);
            setSuccessMessage('Failed to update profile');
            toast.error('Failed to update profile');
        } finally {
            setIsSubmitting(false);
            setTimeout(() => setSuccessMessage(''), 3000);
        }
    };


    useEffect(() => {
        const fetchProfile = async () => {
            setIsLoading(true);
            try {
                const {
                    data: { session },
                    error: sessionError,
                } = await supabase.auth.getSession();

                if (sessionError || !session?.user) {
                    console.error("Session error or user not found:", sessionError?.message);
                    router.replace("/auth/login");
                    return;
                }

                const user = session.user;
                const userId = user.id;
                setUserId(userId);

                // Fetch profile
                const { data: profileData, error: profileError } = await supabase
                    .from("profiles")
                    .select("username, email, has_paid")
                    .eq("id", userId)
                    .maybeSingle();

                if (profileError || !profileData) {
                    console.error("Profile fetch error:", profileError?.message);
                    router.replace("/auth/login");
                    return;
                }

                setUsername(profileData.username || '');
                setEmail(profileData.email || user.email || '');

                // if (!profileData.has_paid) {
                //     router.replace("/chooseplan");
                //     return;
                // }

                // Fetch additional metadata
                const { data: metadataData, error: metadataError } = await supabase
                    .from("user_metadata")
                    .select("focus_domains, jurisdictions")
                    .eq("user_id", userId)
                    .maybeSingle();

                if (metadataError) {
                    console.error("Metadata fetch error:", metadataError.message);
                }

                if (metadataData) {
                    setJurisdictions(metadataData.jurisdictions || []);
                }

            } catch (err) {
                console.error("Unexpected error:", err);
            } finally {
                setIsLoading(false);
            }
        };

        fetchProfile();
    }, [router]);

    const getCountryMeta = (code: string) =>
        countryCodes.find((c) => c.dial_code === code);

    const validatePhoneNumber = (value: string, selectedCode: string) => {
        const country = getCountryMeta(selectedCode);

        if (!country) {
            return "Invalid country selected.";
        }

        if (!/^\d+$/.test(value)) {
            return "Phone number must contain digits only.";
        }

        if (
            value.length < country.minLength ||
            value.length > country.maxLength
        ) {
            return `Phone number must be between ${country.minLength} and ${country.maxLength} digits.`;
        }

        return "";
    };

    const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setPhoneNumber(value);
        setError(validatePhoneNumber(value, countryCode));
    };

    const handleCountryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const code = e.target.value;
        setCountryCode(code);
        setError(validatePhoneNumber(phoneNumber, code));
    };

    // Show loading state while fetching user data
    if (isLoading) {
        return (
            <div className="w-full max-w-full">
                <div className="bg-secondary rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="px-4 sm:px-6 lg:px-8 py-6">
                        <div className="flex items-center justify-center py-12">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                            <span className="ml-3 text-gray-600">Loading profile...</span>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="w-full max-w-full">
            {/* Main content card */}
            <div className="bg-secondary rounded-xl shadow-sm border border-gray-100 overflow-hidden">

                {/* Header Section */}
                <div className="px-4 sm:px-6 lg:px-8 py-6 border-b border-gray-100">
                    <div className="flex flex-col space-y-2">
                        <h1 className="text-xl sm:text-2xl font-semibold text-white tracking-tight">
                            Profile Information
                        </h1>
                        <p className="text-sm text-muted-light leading-relaxed">
                            Manage your account profile details.
                        </p>
                    </div>
                </div>

                {/* Profile Picture */}
                <div className="flex justify-start px-4 sm:px-6 lg:px-8 py-6 space-y-8">
                    <div className="relative">
                        <img
                            src="/images/img_ellipse_6_80x80.png"
                            alt="Profile"
                            className="w-20 h-20 sm:w-24 sm:h-24 rounded-full object-cover"
                        />
                        <button
                            className="absolute -bottom-2 -right-2 bg-primary-foreground border border-secondary-light rounded-full p-2 hover:bg-secondary-background transition-colors"
                            aria-label="Edit profile picture"
                        >
                            <img
                                src="/images/img_icon_outline_pencil.svg"
                                alt=""
                                className="w-4 h-4"
                            />
                        </button>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="px-4 sm:px-6 lg:px-8 py-6 space-y-8">

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Username */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700 flex items-center">
                                Username
                            </label>
                            <div className="relative">
                                <input
                                    type="text"
                                    value={username}
                                    disabled
                                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-600 cursor-not-allowed"
                                />
                            </div>
                        </div>

                        {/* Email */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700 flex items-center">
                                Email Address
                            </label>
                            <div className="relative">
                                <input
                                    type="email"
                                    value={email}
                                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-600 cursor-not-allowed"
                                    disabled
                                />
                            </div>
                        </div>

                        {/* Job Title */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700 flex items-center">
                                Job Title
                            </label>
                            <input
                                type="text"
                                value={jobTitle}
                                onChange={(e) => setJobTitle(e.target.value)}
                                placeholder="e.g. Compliance Officer"
                                className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                            />
                        </div>

                        {/* Phone Number */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700 flex items-center">
                                Phone Number
                            </label>
                            <div className="flex gap-3">
                                <select
                                    value={countryCode}
                                    onChange={handleCountryChange}
                                    className="border border-gray-300 rounded-xl px-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 min-w-[140px]"
                                >
                                    {countryCodes.map((c) => (
                                        <option key={c.dial_code} value={c.dial_code}>
                                            {c.dial_code} {c.name}
                                        </option>
                                    ))}
                                </select>
                                <input
                                    type="text"
                                    value={phoneNumber}
                                    onChange={handlePhoneChange}
                                    placeholder="Enter phone number"
                                    className={`flex-1 border ${error ? "border-red-300" : "border-gray-300"
                                        } rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 ${error ? "focus:ring-red-500" : "focus:ring-blue-500"
                                        } focus:border-transparent transition-all duration-200`}
                                />
                            </div>
                            {error && <p className="text-red-500 text-xs mt-1 flex items-center">
                                <span className="w-1 h-1 bg-red-500 rounded-full mr-2"></span>
                                {error}
                            </p>}
                        </div>
                    </div>

                    {/* Professional Information */}
                    <div className="space-y-6">
                        {/* Role */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700">Your Role</label>
                            <div className="relative">
                                <select
                                    value={role}
                                    onChange={(e) => setRole(e.target.value)}
                                    className="appearance-none w-full border border-gray-300 rounded-xl px-4 py-3 text-sm cursor-pointer pr-10 bg-secondary focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                                    required
                                >
                                    <option value="">Select your role</option>
                                    <option>Founder / CEO</option>
                                    <option>Head of Legal</option>
                                    <option>Compliance Officer</option>
                                    <option>Head of Product</option>
                                    <option>VC / Investor</option>
                                    <option>Other</option>
                                </select>
                                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
                                    <ChevronDown className="w-5 h-5 text-gray-400" />
                                </div>
                            </div>
                            <p className="text-xs text-gray-500">Used to personalize your dashboard and alerts</p>
                        </div>

                        {/* Focus Areas */}
                        <div className="space-y-3">
                            <label className="text-sm font-medium text-gray-700">Focus Areas</label>
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                                {[
                                    "AI",
                                    "Crypto",
                                    "DeFi",
                                    "Blockchain Infrastructure",
                                    "Data Privacy",
                                    "Financial Services",
                                    "International Compliance"
                                ].map((item) => (
                                    <label
                                        key={item}
                                        className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl border text-sm cursor-pointer transition-all duration-200 hover:scale-105 ${focusAreas.includes(item)
                                            ? "bg-blue-50 text-blue-700 border-blue-200 shadow-sm"
                                            : "bg-secondary text-gray-700 border-gray-200 hover:bg-gray-50"
                                            }`}
                                    >
                                        <input
                                            type="checkbox"
                                            value={item}
                                            checked={focusAreas.includes(item)}
                                            onChange={(e) => {
                                                const checked = e.target.checked;
                                                setFocusAreas((prev) =>
                                                    checked ? [...prev, item] : prev.filter((v) => v !== item)
                                                );
                                            }}
                                            className="hidden"
                                        />
                                        <span className="text-center">{item}</span>
                                    </label>
                                ))}
                            </div>
                            <p className="text-xs text-gray-500">Select the regulatory domains that matter most to you</p>
                        </div>

                        {/* Jurisdictions */}
                        <div className="space-y-3">
                            <label className="text-sm font-medium text-gray-700 flex items-center">
                                Jurisdictions
                            </label>
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                                {[
                                    "U.S. Federal",
                                    "SEC",
                                    "EU",
                                    // "ESMA",
                                    // "UK",
                                    // "Global",
                                    // "Other",
                                ].map((item) => (
                                    <label key={item} className="flex items-center space-x-3 p-3 rounded-xl border border-gray-200 hover:bg-gray-50 cursor-pointer transition-all duration-200">
                                        <input
                                            type="checkbox"
                                            value={item}
                                            checked={jurisdictions.includes(item)}
                                            onChange={(e) => {
                                                if (e.target.checked) {
                                                    setJurisdictions([...jurisdictions, item]);
                                                } else {
                                                    setJurisdictions(jurisdictions.filter((j) => j !== item));
                                                }
                                            }}
                                            className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                                        />
                                        <span className="text-sm text-gray-700">{item}</span>
                                    </label>
                                ))}
                            </div>
                            <p className="text-xs text-gray-500">Select the jurisdictions or regulators relevant to you</p>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex justify-end pt-6 border-t border-gray-100">
                        <Button
                            text={isSubmitting ? "Saving..." : "Save Changes"}
                            type="submit"
                            disabled={!isFormValid || isSubmitting}
                            className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-[#ffffff] font-semibold rounded-xl transition-all duration-200 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
                            text_font_size="text-sm"
                            text_font_weight="font-semibold"
                            fill_background_color="bg-blue-600"
                            border_border_radius="rounded-xl"
                            padding="py-3,px-8"
                        />
                    </div>
                </form>
            </div>
        </div>
    )
}