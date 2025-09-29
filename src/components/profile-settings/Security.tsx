import { useEffect, useState } from "react";
import { formatDistanceToNow, format } from 'date-fns';
import { useRouter } from "next/navigation"
import { Session } from '@supabase/supabase-js';
import { Eye, EyeOff, Loader2, Smartphone } from 'lucide-react';
import Button from "../ui/Button";
import toast from "react-hot-toast";
import QRCode from 'qrcode';
import { supabase } from "@/lib/supabaseClient";
import speakeasy from 'speakeasy';
import base32Decode from 'base32-decode';
import Image from 'next/image';

// Type declarations for missing modules
declare module 'qrcode' {
    export function toDataURL(url: string): Promise<string>;
}

declare module 'speakeasy' {
    export function generateSecret(options: any): any;
    export const totp: {
        verify(options: any): boolean;
    };
}

interface DeviceLog {
    id: string;
    browser: string;
    device: string;
    location: string;
    activity: string;
    created_at: string;
    ip_address?: string;
}

export default function SecuritySettings() {
    const [recentDevices, setRecentDevices] = useState<DeviceLog[]>([]);
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const router = useRouter();
    const [passwordMatchError, setPasswordMatchError] = useState('');
    const [passwordStrengthError, setPasswordStrengthError] = useState('');
    const [session, setSession] = useState<Session | null>(null);
    const [qrCode, setQrCode] = useState('');
    const [secret, setSecret] = useState('');
    const [otp, setOtp] = useState('');
    const [twofaEnabled, setTwofaEnabled] = useState(false);

    useEffect(() => {
        const getSession = async () => {
            const { data } = await supabase.auth.getSession();
            setSession(data.session);
        };

        getSession();
    }, []);

    const isStrongPassword = (password: string) => {
        const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^\w\s]).{8,}$/;
        return regex.test(password);
    };

    const generateSecret = async () => {
        const { data: userData, error: userError } = await supabase.auth.getUser();
        if (userError || !userData?.user?.id) {
            toast.error("User not found");
            return;
        }
        const userId = userData.user.id;

        const generated = speakeasy.generateSecret({
            name: 'DigitalRegIntel',
        });

        const qrDataUrl = await QRCode.toDataURL(generated.otpauth_url || '');
        setQrCode(qrDataUrl);
        setSecret(generated.base32);

        // Store temporary secret (don't enable yet)
        await supabase
            .from('profiles')
            .update({ twofa_secret: generated.base32 })
            .eq('id', userId);
    };

    const check2FAStatus = async () => {
        const { data: userData, error: userError } = await supabase.auth.getUser();
        if (userError || !userData?.user?.id) return;
        const userId = userData.user.id;

        const { data } = await supabase
            .from('profiles')
            .select('twofa_enabled')
            .eq('id', userId)
            .single();
        if (data?.twofa_enabled) setTwofaEnabled(true);
    };

    useEffect(() => {
        check2FAStatus();
    }, []);

    const handleVerify = async () => {
        const { data: userData, error: userError } = await supabase.auth.getUser();
        if (userError || !userData?.user?.id) {
            toast.error("User not found");
            return;
        }
        const userId = userData.user.id;

        if (!otp) {
            toast.error("Missing OTP");
            return;
        }

        const { data, error } = await supabase
            .from('profiles')
            .select('twofa_secret')
            .eq('id', userId)
            .single();

        if (error || !data?.twofa_secret) {
            console.error("❌ Error fetching secret:", error?.message);
            toast.error("2FA secret not found");
            return;
        }

        try {
            // Fix base32Decode usage
            const decodedSecret = Buffer.from(base32Decode(data.twofa_secret, 'RFC4648')).toString('utf-8');

            const isValid = speakeasy.totp.verify({
                secret: decodedSecret,
                encoding: 'ascii',
                token: otp,
                window: 1,
            });

            console.log("✅ isValid:", isValid);

            if (isValid) {
                await supabase
                    .from('profiles')
                    .update({ twofa_enabled: true })
                    .eq('id', userId);

                setTwofaEnabled(true);
                toast.success("2FA enabled successfully");
            } else {
                toast.error("Invalid OTP");
            }
        } catch (err) {
            console.error("❌ Verification exception:", err);
            toast.error("Verification failed. Try again.");
        }
    };

    useEffect(() => {
        const fetchRecentDevices = async () => {
            if (!session?.user?.id) return;

            const { data, error } = await supabase
                .from('device_logs')
                .select('*')
                .eq('user_id', session.user.id)
                .order('created_at', { ascending: false })
                .limit(5);

            if (error) {
                console.error('Error fetching recent devices:', error.message);
            } else {
                setRecentDevices(data || []);
            }

            setLoading(false);
        };

        fetchRecentDevices();
    }, [session]);

    const handleNewPasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setNewPassword(value);

        // Validate match with confirm password
        if (!confirmPassword || value === confirmPassword) {
            setPasswordMatchError('');
        } else {
            setPasswordMatchError('Passwords do not match');
        }

        // Validate strength
        if (!value || isStrongPassword(value)) {
            setPasswordStrengthError('');
        } else {
            setPasswordStrengthError(
                'Password must be at least 8 characters long and include uppercase, lowercase, number, and symbol.'
            );
        }
    };

    const handleConfirmPasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setConfirmPassword(value);

        if (!value || value === newPassword) {
            setPasswordMatchError('');
        } else {
            setPasswordMatchError('Passwords do not match');
        }
    };

    useEffect(() => {
        if (!newPassword && !confirmPassword) {
            setPasswordMatchError('');
        }
    }, [newPassword, confirmPassword]);

    const handleChangePassword = async () => {
        if (!currentPassword || !newPassword || !confirmPassword) {
            return toast.error('Please fill all fields');
        }

        if (newPassword !== confirmPassword) {
            return toast.error('New passwords do not match');
        }

        setLoading(true);

        try {
            const { data: userData, error: userError } = await supabase.auth.getUser();
            const email = userData?.user?.email;

            if (!email || userError) {
                throw new Error('User email not found');
            }

            // Step 1: Re-authenticate with current password
            const { error: signInError } = await supabase.auth.signInWithPassword({
                email,
                password: currentPassword,
            });

            if (signInError) {
                throw new Error('The current password you entered is incorrect. Please try again.');
            }

            // Step 2: Update password
            const { error: updateError } = await supabase.auth.updateUser({
                password: newPassword,
            });

            if (updateError) {
                throw new Error(updateError.message || 'Failed to update password');
            }

            toast.success('Password updated successfully');
            router.push("/auth/login");

            // Reset fields
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');

        } catch (err: any) {
            toast.error(err.message || 'Something went wrong');
        } finally {
            setLoading(false);
        }
    };

    const handlereset = () => {
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('')
    }

    const handleForgotPassword = () => {
        router.push('/forgot-password')
    }

    const utcToLocal = (utcDate: string) => {
        const date = new Date(utcDate);
        // Add 5 hours 30 minutes to convert UTC → IST
        date.setMinutes(date.getMinutes() + 330);
        return date;
    };

    return (
        <div className="w-full max-w-none">
            {/* Main Container */}
            <div className="bg-secondary rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                {/* Header */}
                <div className="px-4 sm:px-6 lg:px-8 py-6 border-b border-gray-100">
                    <div className="flex items-center gap-3">
                        <div>
                            <h1 className="text-xl font-semibold text-white">Security Settings</h1>
                            <p className="text-sm text-muted-light mt-1">Manage your account security and view recent activity</p>
                        </div>
                    </div>
                </div>

                {/* Content */}
                <div className="px-4 sm:px-6 lg:px-8 py-6 space-y-8">
                    {/* Password Change Section */}
                    <section>
                        <div className="mb-6">
                            <h2 className="text-lg font-medium text-white mb-2">Change Password</h2>
                        </div>

                        <div className="space-y-6">
                            {/* Current Password + Forgot Password Row */}
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-end">
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-gray-700">
                                        Current Password
                                    </label>
                                    <div className="relative">
                                        <input
                                            type={showCurrentPassword ? 'text' : 'password'}
                                            placeholder="Enter current password"
                                            value={currentPassword}
                                            onChange={(e) => setCurrentPassword(e.target.value)}
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 pr-12"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                                            className="absolute inset-y-0 right-0 flex items-center pr-4 text-gray-400 hover:text-gray-600 transition-colors duration-200"
                                        >
                                            {showCurrentPassword ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
                                        </button>
                                    </div>
                                </div>
                                <div className="lg:justify-start">
                                    <Button
                                        onClick={handleForgotPassword}
                                        className="w-full lg:w-auto whitespace-nowrap text-[#295fd8]"
                                        variant={"outline"}
                                    >
                                        Forgot Password?
                                    </Button>
                                </div>
                            </div>

                            {/* New Password Fields */}
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                                {/* New Password */}
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-gray-700">
                                        New Password
                                    </label>
                                    <div className="relative">
                                        <input
                                            type={showNewPassword ? 'text' : 'password'}
                                            placeholder="Enter new password"
                                            value={newPassword}
                                            onChange={handleNewPasswordChange}
                                            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 transition-colors duration-200 pr-12 ${passwordStrengthError
                                                ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                                                : 'border-gray-300 focus:border-blue-500'
                                                }`}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowNewPassword(!showNewPassword)}
                                            className="absolute inset-y-0 right-0 flex items-center pr-4 text-gray-400 hover:text-gray-600 transition-colors duration-200"
                                        >
                                            {showNewPassword ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
                                        </button>
                                    </div>
                                    {passwordStrengthError && (
                                        <p className="text-sm text-red-600 mt-2">{passwordStrengthError}</p>
                                    )}
                                </div>

                                {/* Confirm Password */}
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-gray-700">
                                        Confirm New Password
                                    </label>
                                    <div className="relative">
                                        <input
                                            type={showConfirmPassword ? 'text' : 'password'}
                                            placeholder="Confirm new password"
                                            value={confirmPassword}
                                            onChange={handleConfirmPasswordChange}
                                            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 transition-colors duration-200 pr-12 ${passwordMatchError
                                                ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                                                : 'border-gray-300 focus:border-blue-500'
                                                }`}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                            className="absolute inset-y-0 right-0 flex items-center pr-4 text-gray-400 hover:text-gray-600 transition-colors duration-200"
                                        >
                                            {showConfirmPassword ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
                                        </button>
                                    </div>
                                    {passwordMatchError && (
                                        <p className="text-sm text-red-600 mt-2">{passwordMatchError}</p>
                                    )}
                                </div>
                            </div>

                            {/* Save Button */}
                            <div className="flex justify-end pt-4">
                                <Button
                                    onClick={handleChangePassword}
                                    disabled={loading || !currentPassword || !newPassword || !confirmPassword || !!passwordMatchError || !!passwordStrengthError}
                                    className="min-w-[140px]"
                                >
                                    {loading ? (
                                        <>
                                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                            Saving...
                                        </>
                                    ) : (
                                        'Save Changes'
                                    )}
                                </Button>
                            </div>
                        </div>
                    </section>

                    {/* Divider */}
                    <div className="border-t border-gray-200"></div>

                    <div className="bg-secondary rounded-xl p-6 mt-6">
                        <h2 className="text-[18px] text-white font-semibold mb-1">
                            Two-steps Verification
                        </h2>
                        <p className="text-[18px] text-muted mb-2">
                            {twofaEnabled
                                ? 'Two-factor authentication is enabled.'
                                : 'Two-factor authentication is not enabled yet.'}
                        </p>
                        <p className="text-[14px] text-muted mb-5">
                            Two-factor authentication adds an additional layer of security to your
                            account by requiring more than just a password to log in.
                        </p>

                        {twofaEnabled ? (
                            <button className="bg-gray-300 text-gray-600 px-6 py-3 rounded-xl text-[14px]" disabled>
                                Enabled
                            </button>
                        ) : qrCode ? (
                            <>
                                <div className="mb-4">
                                    <Image src={qrCode} alt="2FA QR Code" width={200} height={200} />
                                    <p className="text-sm mt-2 text-muted-light">Scan this QR in Google Authenticator</p>
                                </div>
                                <input
                                    type="text"
                                    placeholder="Enter OTP"
                                    value={otp}
                                    onChange={(e) => setOtp(e.target.value)}
                                    className="border px-3 py-2 rounded-lg text-sm w-full max-w-xs mb-4"
                                />
                                <button
                                    onClick={handleVerify}
                                    className="bg-[#2A5BD7] ml-2 cursor-pointer text-white px-6 py-3 rounded-xl text-[14px]"
                                    disabled={loading}
                                >
                                    {loading ? 'Verifying...' : 'Verify & Enable'}
                                </button>
                            </>
                        ) : (
                            <button
                                className="bg-[#2A5BD7] px-6 py-3 cursor-pointer rounded-xl text-[14px] text-[#ffffff]"
                                onClick={generateSecret}
                            >
                                Enable Two-Factor Authentication
                            </button>
                        )}
                    </div>

                    {/* Divider */}
                    <div className="border-t border-gray-200"></div>
                    {/* Recent Devices Section */}
                    <section>
                        <div className="mb-6">
                            <div className="flex items-center gap-3 mb-2">
                                <h2 className="text-lg font-medium text-white">Recent Device Activity</h2>
                            </div>
                        </div>

                        {/* Device List */}
                        <div className="bg-gray-50 rounded-lg border border-gray-200 overflow-hidden">
                            {loading ? (
                                <div className="flex items-center justify-center py-12">
                                    <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
                                    <span className="ml-3 text-muted-light">Loading device activity...</span>
                                </div>
                            ) : recentDevices.length === 0 ? (
                                <div className="text-center py-12">
                                    <Smartphone className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                                    <p className="text-muted-light">No recent device activity found</p>
                                </div>
                            ) : (
                                <>
                                    {/* Desktop Table View */}
                                    <div className="hidden lg:block overflow-x-auto">
                                        <table className="w-full">
                                            <thead className="bg-secondary border-b border-gray-200">
                                                <tr>
                                                    <th className="px-6 py-4 text-left text-xs font-medium text-muted-light uppercase tracking-wider">
                                                        Browser & Device
                                                    </th>
                                                    <th className="px-6 py-4 text-left text-xs font-medium text-muted-light uppercase tracking-wider">
                                                        Location
                                                    </th>
                                                    <th className="px-6 py-4 text-left text-xs font-medium text-muted-light uppercase tracking-wider">
                                                        Status
                                                    </th>
                                                    <th className="px-6 py-4 text-left text-xs font-medium text-muted-light uppercase tracking-wider">
                                                        Time
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-200">
                                                {recentDevices.map((device, index) => (
                                                    <tr key={device.id} className="bg-secondary hover:bg-gray-50 transition-colors duration-150">
                                                        <td className="px-6 py-4">
                                                            <div>
                                                                <div className="text-sm font-medium text-white">{device.browser}</div>
                                                                <div className="text-sm text-muted-light">{device.device}</div>
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4">
                                                            <div className="text-sm text-white">{device.location}</div>
                                                            <div className="text-xs text-muted-light">{device.ip_address}</div>
                                                        </td>
                                                        <td className="px-6 py-4">
                                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${device.activity === 'Logged In'
                                                                ? 'bg-green-100 text-green-800'
                                                                : device.activity === 'Logged Out'
                                                                    ? 'bg-red-100 text-red-800'
                                                                    : 'bg-gray-100 text-gray-800'
                                                                }`}>
                                                                {device.activity}
                                                            </span>
                                                        </td>
                                                        <td className="px-6 py-4">
                                                            <div className="text-sm text-white">
                                                                {formatDistanceToNow(utcToLocal(device.created_at), { addSuffix: true })}
                                                            </div>
                                                            <div className="text-xs text-muted-light">
                                                                {format(utcToLocal(device.created_at), 'MMM d, h:mm a')}
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>

                                    {/* Mobile Card View */}
                                    <div className="lg:hidden divide-y divide-gray-200">
                                        {recentDevices.map((device, index) => (
                                            <div key={device.id} className="p-4 bg-secondary">
                                                <div className="flex items-start justify-between mb-3">
                                                    <div className="flex-1">
                                                        <div className="font-medium text-white text-sm">{device.browser}</div>
                                                        <div className="text-muted-light text-sm">{device.device}</div>
                                                    </div>
                                                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ml-3 ${device.activity === 'Logged In'
                                                        ? 'bg-green-100 text-green-800'
                                                        : device.activity === 'Logged Out'
                                                            ? 'bg-red-100 text-red-800'
                                                            : 'bg-gray-100 text-gray-800'
                                                        }`}>
                                                        {device.activity}
                                                    </span>
                                                </div>
                                                <div className="space-y-1">
                                                    <div className="text-sm text-white">{device.location}</div>
                                                    <div className="text-xs text-muted-light">{device.ip_address}</div>
                                                    <div className="text-xs text-muted-light">
                                                        {formatDistanceToNow(utcToLocal(device.created_at), { addSuffix: true })} • {format(utcToLocal(device.created_at), 'MMM d, h:mm a')}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </>
                            )}
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
}