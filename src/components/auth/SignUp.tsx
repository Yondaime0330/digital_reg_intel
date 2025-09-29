'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link'
import {
    Tabs,
    TabsContent
} from 'components/ui/tabs';
import { Input } from 'components/ui/input';
import {
    Form,
    FormField,
    FormItem,
    FormLabel,
    FormControl,
    FormMessage,
} from 'components/ui/form';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { z } from 'zod';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Button from "components/ui/Button"
import { PasswordInput } from '../ui/PasswordInput';
import toast from 'react-hot-toast';
import Bowser from 'bowser';
import { registerSchema } from 'lib/schemas/registerSchema';
import { useSearchParams } from 'next/navigation';

import { supabase } from '@/lib/supabaseClient';

export default function SignUp() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [isEmailVerified, setIsEmailVerified] = useState(false);
    const [showOtpModal, setShowOtpModal] = useState(false);
    const [otp, setOtp] = useState('');
    const [storedEmail, setStoredEmail] = useState("");
    const [resendTimer, setResendTimer] = useState(60);
    const [isResendDisabled, setIsResendDisabled] = useState(true);
    const [isSendingOtp, setIsSendingOtp] = useState(false);
    const [isResending, setIsResending] = useState(false);
    const [inviteId, setInviteId] = useState<string | null>(null);
    const [email, setEmail] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const searchParams = useSearchParams();
    const tabParam = searchParams?.get('tab');
    const [tab, setTab] = useState(tabParam || 'login');

    useEffect(() => {
        if (tabParam) setTab(tabParam);
    }, [tabParam]);

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const invitedId = params.get('invite_id');
        const email = params.get('email');
        setInviteId(invitedId);
        setEmail(email);
    }, []);

    const inputRefs = Array.from({ length: 6 }, () => useRef<HTMLInputElement>(null));

    useEffect(() => {
        if (showOtpModal) {
            setIsResendDisabled(true);
            setResendTimer(60); // Reset timer

            const interval = setInterval(() => {
                setResendTimer((prev) => {
                    if (prev === 1) {
                        clearInterval(interval);
                        setIsResendDisabled(false);
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);

            return () => clearInterval(interval); // Clean up when modal unmounts
        }
    }, [showOtpModal]);

    const handleSendOtp = async () => {
        if (isEmailVerified) {
            toast.success("Email already verified");
            return;
        }

        const emailValue = registerForm.getValues("email");
        if (!emailValue) {
            toast.error("Please enter your email first");
            return;
        }

        const emailToSend = emailValue.toLowerCase();

        if (!/\S+@\S+\.\S+/.test(emailToSend)) {
            toast.error("Please enter a valid email address");
            return;
        }

        try {
            setIsSendingOtp(true);
            const res = await fetch("/api/send-otp", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: emailToSend }),
            });

            const data = await res.json();

            if (res.ok && data.success) {
                setStoredEmail(emailToSend);
                setShowOtpModal(true);
                toast.success("OTP sent!");
            } else {
                toast.error(data.message || "Failed to send OTP");
            }
        } catch (error) {
            toast.error("Something went wrong while sending OTP");
        } finally {
            setIsSendingOtp(false);
        }
    };

    const handleVerifyOtp = async () => {
        if (otp.length !== 6) {
            toast.error("Please enter a 6-digit OTP");
            return;
        }

        try {
            const res = await fetch("/api/verify-otp", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    email: storedEmail,
                    otp: otp
                }),
            });

            const data = await res.json();
            if (data.verified) {
                setIsEmailVerified(true);
                setShowOtpModal(false);
                setOtp('');
                toast.success("Email verified successfully!");
            } else {
                toast.error(data.message || "Invalid OTP");
            }
        } catch (error) {
            toast.error("Something went wrong while verifying OTP");
        }
    };

    const handleResendOtp = async () => {
        if (isResending) return;

        try {
            setIsResending(true);
            const res = await fetch("/api/send-otp", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: storedEmail }),
            });

            const data = await res.json();

            if (res.ok && data.success) {
                setResendTimer(60);
                setIsResendDisabled(true);
                toast.success("OTP resent!");
            } else {
                toast.error(data.message || "Failed to resend OTP");
            }
        } catch (error) {
            toast.error("Something went wrong while resending OTP");
        } finally {
            setIsResending(false);
        }
    };

    const registerForm = useForm({
        resolver: zodResolver(registerSchema),
        defaultValues: {
            username: '',
            email: '',
            password: '',
            confirmPassword: '',
        },
    });

    useEffect(() => {
        if (email && inviteId) {
            registerForm.setValue("email", email as string);
            setIsEmailVerified(true); // Since it's invite based
        }
    }, [email, inviteId]);

    const onSubmitRegister = async (values: z.infer<typeof registerSchema>) => {
        setIsLoading(true);

        try {
            // 1. Check if user already exists
            if (!inviteId) {
                const checkRes = await fetch('/api/auth/check-user', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email: values.email }),
                });

                const checkData = await checkRes.json();
                if (checkData.exists) {
                    toast.error("User already exists with this email.");
                    return;
                }
            }

            // 2. Validate invite (if applicable)
            if (inviteId) {
                const res = await fetch(`/api/invite/${inviteId}`);
                const inviteData = await res.json();

                if (!res.ok || !inviteData) {
                    toast.error("Invalid invite link or invite not found.");
                    return;
                }

                if (inviteData.invited_email !== values.email) {
                    toast.error("Invite does not match the provided email.");
                    return;
                }

                (values as any).company_id = inviteData.company_id;
                (values as any).invite_id = inviteId;
            }

            // 3. Sign up the user
            const { data, error } = await supabase.auth.signUp({
                email: values.email,
                password: values.password,
            });

            if (error) {
                toast.error(error.message);
                return;
            }

            const user = data.user;
            if (!user) {
                toast.error("User creation failed.");
                return;
            }

            // 5. Insert into profiles table
            const { error: insertError } = await supabase.from("profiles").insert([{
                id: user.id,
                username: values.username,
                email: values.email,
                company_id: (values as any).company_id || null,
                has_paid: false,
                // avatar_url: avatarUrl,
            }]);

            if (insertError) {
                console.error("Error inserting into profiles:", insertError);
                toast.error("Failed to save user profile.");
                return;
            }

            // 6. Save to localStorage
            localStorage.setItem("pendingUser", JSON.stringify({
                email: values.email,
                username: values.username,
            }));

            // 7. Welcome email
            await fetch('/api/welcome-email', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: values.email,
                    username: values.username,
                }),
            });

            toast.success("Signup successful! Please choose a plan.");
            router.push("/dashboard");

        } catch (err) {
            console.error("Unexpected error during registration:", err);
            toast.error("Unexpected error during registration.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleOtpChange = (index: number, value: string) => {
        if (value.length > 1) return; // Prevent multiple characters

        const newOtp = otp.split('');
        newOtp[index] = value;
        const updatedOtp = newOtp.join('');
        setOtp(updatedOtp);

        // Auto-focus next input
        if (value && index < 5) {
            inputRefs[index + 1].current?.focus();
        }
    };

    const handleOtpKeyDown = (index: number, e: React.KeyboardEvent) => {
        if (e.key === 'Backspace' && !otp[index] && index > 0) {
            inputRefs[index - 1].current?.focus();
        }
    };

    return (
        <div className="min-h-screen flex flex-col md:flex-row">
            {/* Hero Section - Left */}
            <div className="w-full md:w-1/2 bg-[url(/images/auth/background.jpg)] bg-cover bg-center">
                <div className="h-full w-full backdrop-brightness-50 md:backdrop-brightness-50">
                    <div className="p-6 sm:p-8 md:p-10 lg:p-14 xl:p-16 h-full flex flex-col gap-[50px]">
                        <div className="flex items-center gap-2">
                            <Link href="/">
                                <Image src="/images/sidebar-logo.png" alt="Logo" width={210} height={32} className="h-[50px] w-auto" />
                            </Link>
                        </div>
                        <div className="flex flex-col max-w-2xl text-[#ffffff] gap-[48px]">
                            <div className='flex flex-col gap-[8px]'>
                                <h1 className="text-3xl sm:text-4xl md:text-[40px] leading-tight font-bold">
                                    Regulatory Intelligence for
                                    <br />
                                    AI, Blockchain, Crypto & DeFi
                                </h1>
                                <p className="text-base md:text-lg text-gray-200">
                                    Built for innovators and investors who need clarity — not complexity.
                                </p>
                            </div>
                            <div className="flex flex-col gap-[24px]">
                                {[
                                    {
                                        emoji: "/images/auth/bullet1.png",
                                        title: "RegIntelX",
                                        desc: "24/7 AI advisor for your toughest regulatory questions.",
                                    },
                                    {
                                        emoji: "/images/auth/bullet2.png",
                                        title: "Real-Time Alerts",
                                        desc: "Know when rules change — across agencies and jurisdictions.",
                                    },
                                    {
                                        emoji: "/images/auth/bullet3.png",
                                        title: "Compliance Assessments",
                                        desc: "Get a clear roadmap to reduce risk and stay ahead.",
                                    },
                                ].map((item, i) => (
                                    <div key={i} className="flex items-center gap-[16px]">
                                        <Image src={item.emoji} alt="bullet" width={36} height={36} className="h-[36px] w-auto" />
                                        <div>
                                            <h3 className="font-semibold text-lg md:text-xl">{item.title}</h3>
                                            <p className="text-gray-300 text-sm md:text-base">{item.desc}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="mt-auto mx-auto pt-8 text-white/80 text-xs sm:text-sm flex gap-4 flex-wrap items-center">
                            <Link className="hover:underline" href="/terms">Term & Conditions</Link>
                            <div className='w-[5px] h-[5px] rounded bg-white/80'></div>
                            <Link className="hover:underline" href="/privacy">Privacy Policy</Link>
                            <div className='w-[5px] h-[5px] rounded bg-white/80'></div>
                            <Link className="hover:underline" href="/contact">Contact Us</Link>
                        </div>
                    </div>
                </div>
            </div>

            {/* Form - Right */}
            <div className="w-full md:w-1/2 flex items-center justify-center">
                <div className="flex flex-col w-full max-w-[560px] gap-[32px] p-6 sm:p-8 md:p-10 lg:p-14 xl:p-16 ">
                    <div className="text-center">
                        <h1 className="text-[26px] sm:text-3xl font-bold">Sign up with free trial</h1>
                        <p className='text-[10px]'>Empower your experience, register for a free account today</p>
                    </div>
                    <FormProvider {...registerForm}>
                        <Form form={registerForm}
                            onSubmit={registerForm.handleSubmit(onSubmitRegister)}
                            className="space-y-4">
                            <FormField
                                control={registerForm.control}
                                name="username"
                                render={({ field }) => (
                                    <FormItem className='flex flex-col'>
                                        <FormLabel className='text-[#999999] text-[10px]'>Username</FormLabel>
                                        <FormControl>
                                            <Input type="text" placeholder="Username" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={registerForm.control}
                                name="email"
                                render={({ field }) => (
                                    <FormItem className='flex flex-col'>
                                        <FormLabel className='text-[#999999] text-[10px]'>Email</FormLabel>
                                        <div className="flex gap-2">
                                            <FormControl>
                                                <Input
                                                    type="email"
                                                    placeholder="email"
                                                    {...field}
                                                    disabled={Boolean(inviteId)}
                                                />
                                            </FormControl>
                                            <Button
                                                type="button"
                                                onClick={handleSendOtp}
                                                disabled={isSendingOtp || isEmailVerified}
                                            >
                                                {isSendingOtp ? (
                                                    <Loader2 className='w-4 h-4 animate-spin' />
                                                ) : (
                                                    isEmailVerified ? "Verified" : "Verify"
                                                )}
                                            </Button>

                                        </div>
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={registerForm.control}
                                name="password"
                                render={({ field }) => (
                                    <FormItem className='flex flex-col'>
                                        <FormLabel className='text-[#999999] text-[10px]'>Password</FormLabel>
                                        <FormControl>
                                            <PasswordInput placeholder="••••••••" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={registerForm.control}
                                name="confirmPassword"
                                render={({ field }) => (
                                    <FormItem className='flex flex-col'>
                                        <FormLabel className='text-[#999999] text-[10px]'>Confirm Password</FormLabel>
                                        <FormControl>
                                            <PasswordInput placeholder="Re-enter your password" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <Button
                                type="submit"
                                className="w-full bg-gray-400 text-[12px]"
                                disabled={!isEmailVerified || isLoading}
                            >
                                {isLoading ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Registering...
                                    </>
                                ) : (
                                    "Get Started Free"
                                )}
                            </Button>

                        </Form>
                    </FormProvider>

                    <div className="flex justify-center items-center text-sm gap-[3px]">
                        <p className="m-0 p-0 text-gray-600 font-bold">Already have an account?</p>
                        <Link
                            className="p-0 h-auto text-[#1954b3] hover:underline cursor-pointer"
                            href="/auth/login"
                        >
                            Login
                        </Link>
                    </div>
                </div>
            </div>

            {/* OTP Modal */}
            {showOtpModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white p-6 rounded-lg max-w-md w-full mx-4">
                        <h2 className="text-xl font-bold mb-4">Verify Your Email</h2>
                        <p className="text-gray-600 mb-4">
                            We've sent a 6-digit code to {storedEmail}
                        </p>

                        <div className="flex gap-2 mb-4">
                            {Array.from({ length: 6 }, (_, index) => (
                                <Input
                                    key={index}
                                    ref={inputRefs[index]}
                                    type="text"
                                    maxLength={1}
                                    value={otp[index] || ''}
                                    onChange={(e) => handleOtpChange(index, e.target.value)}
                                    onKeyDown={(e) => handleOtpKeyDown(index, e)}
                                    className="w-12 h-12 text-center text-lg font-bold pr-[16px]"
                                />
                            ))}
                        </div>

                        <div className="flex gap-2 mb-4">
                            <Button
                                onClick={handleVerifyOtp}
                                disabled={otp.length !== 6}
                                className="flex-1"
                            >
                                Verify
                            </Button>
                            <Button
                                onClick={handleResendOtp}
                                disabled={isResendDisabled || isResending}
                                variant="outline"
                                className="flex-1  text-[#000000]"
                            >
                                {isResending ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                    `Resend (${resendTimer}s)`
                                )}
                            </Button>
                        </div>

                        <Button
                            onClick={() => setShowOtpModal(false)}
                            variant="outline"
                            className="w-full text-[#000000]"
                        >
                            Cancel
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}
