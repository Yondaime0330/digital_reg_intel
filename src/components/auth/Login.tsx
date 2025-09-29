'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link'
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
// import { supabase } from 'lib/supabaseClient';
import toast from 'react-hot-toast';
import Bowser from 'bowser';
import { registerSchema } from 'lib/schemas/registerSchema';
import { useSearchParams } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';
import { useAuth } from '@/lib/context/User.context';
const loginSchema = z.object({
    email: z
        .string()
        .min(1, "Email or username is required")
        .refine(
            (val) =>
                /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val) || /^[a-zA-Z0-9_.-]+$/.test(val),
            {
                message: "Enter a valid email or username",
            }
        ),
    password: z.string().min(1, "Password is required"),
});

export default function Login() {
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

    const { login } = useAuth();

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

    const loginForm = useForm({
        resolver: zodResolver(loginSchema),
        defaultValues: {
            email: '',
            password: '',
        },
    });

    const registerForm = useForm({
        resolver: zodResolver(registerSchema),
        defaultValues: {
            username: '',
            email: '',
            password: '',
            confirmPassword: '',
        },
    });


    const onSubmitLogin = async (values: z.infer<typeof loginSchema>) => {
        setIsLoading(true);
        try {
            const result = await login(values.email, values.password);

            if (!result.success) {
                toast.error(result.message);
                return;
            }
            toast.success('Login successful');
            try {
                const parser = Bowser.getParser(window.navigator.userAgent);
                const browserName = parser.getBrowserName();
                const osName = parser.getOSName();
                const platformType = parser.getPlatformType();

                let deviceType = platformType || 'unknown';
                if (window.innerWidth > 768 && (deviceType === 'mobile' || deviceType === 'tablet')) {
                    deviceType = 'desktop';
                }

                switch (platformType) {
                    case "mobile":
                        deviceType = "Mobile";
                        break;
                    case "tablet":
                        deviceType = "Tablet";
                        break;
                    case "desktop":
                        deviceType = "Desktop";
                        break;
                    default:
                        deviceType = "Unknown";
                }

                const deviceInfo = `${deviceType} (${osName})`;

                const ipRes = await fetch("https://api.ipify.org?format=json");
                const ipData = await ipRes.json();
                const ipAddress = ipData.ip;

                const geoRes = await fetch(`https://ipapi.co/${ipAddress}/json/`);
                const geoData = await geoRes.json();
                const location = `${geoData.city}, ${geoData.region}`;

                await supabase.from('device_logs').insert({
                    user_id: JSON.parse(localStorage.getItem('user') || '{}').id,
                    browser: browserName,
                    device: deviceInfo,
                    ip_address: ipAddress,
                    location,
                    activity: "Logged In",
                });
            } catch (logErr) {
                console.error("Device log failed:", logErr);
            }
            router.push('/dashboard');

        } catch (error) {
            console.error('Login error:', error);
            toast.error('An unexpected error occurred');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (email && inviteId) {
            registerForm.setValue("email", email as string);
            setIsEmailVerified(true); // Since it's invite based
        }
    }, [email, inviteId]);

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
                        <h1 className="text-[26px] sm:text-3xl font-bold">Welcome back 👋</h1>
                        <p className='text-[10px]'>Empower your experience by login to your account</p>
                    </div>
                    <FormProvider {...loginForm}>
                        <Form form={loginForm}
                            onSubmit={loginForm.handleSubmit(onSubmitLogin)}
                            className="flex flex-col gap-[16px]">
                            <FormField
                                control={loginForm.control}
                                name="email" // keep this as "email" for consistency in backend handling
                                render={({ field }) => (
                                    <FormItem className='flex flex-col'>
                                        <FormLabel className='text-[#999999] text-[10px]'>Email Address</FormLabel>
                                        <FormControl>
                                            <Input
                                                type="text"
                                                placeholder="name@company.com"
                                                autoComplete="username"
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />


                            <FormField
                                control={loginForm.control}
                                name="password"
                                render={({ field }) => {
                                    const [showPassword, setShowPassword] = useState(false);

                                    return (
                                        <FormItem className='flex flex-col'>
                                            <FormLabel className='text-[#999999] text-[10px]'>Password</FormLabel>
                                            <FormControl>
                                                <Input
                                                    type={showPassword ? "text" : "password"}
                                                    placeholder="••••••••••••"
                                                    {...field}
                                                    rightElement={
                                                        showPassword ? (
                                                            <Eye size={18} onClick={() => setShowPassword(false)} />
                                                        ) : (
                                                            <EyeOff size={18} onClick={() => setShowPassword(true)} />
                                                        )
                                                    }
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    );
                                }}
                            />

                            <div className='flex justify-center'>
                                <Link
                                    className="text-sm py-[8px] text-[#1954b3] hover:underline cursor-pointer"
                                    href="/auth/forgot-password"
                                >
                                    Forgot password
                                </Link>
                            </div>

                            {/* Primary Sign In button */}
                            <button type="submit"
                                className="w-full h-11 rounded-full bg-[#2B58D8] text-[#ffffff] font-medium transition-colors hover:bg-[#1f46b5] disabled:opacity-50 disabled:cursor-not-allowed"
                                disabled={isLoading}>
                                {isLoading ? (
                                    <span className="inline-flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" /> Signing in...</span>
                                ) : (
                                    'Sign In'
                                )}
                            </button>
                        </Form>
                    </FormProvider>
                    <div className="flex justify-center items-center text-sm gap-[3px]">
                        <p className="m-0 p-0 text-gray-600 font-bold">Don’t have an account?</p>
                        <Link
                            className="p-0 h-auto text-[#1954b3] hover:underline cursor-pointer"
                            href="/auth/sign-up"
                        >
                            Sign up
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}