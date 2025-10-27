'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Tabs, TabsContent } from 'components/ui/tabs';
import { Input } from 'components/ui/input';
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from 'components/ui/form';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { z } from 'zod';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Button from 'components/ui/Button';
import { PasswordInput } from '../ui/PasswordInput';
import toast from 'react-hot-toast';
import Bowser from 'bowser';
import { registerSchema } from 'lib/schemas/registerSchema';
import { useSearchParams } from 'next/navigation';
import { useAuth } from 'lib/context/User.context';
import AuthPanel from './AuthPanel';

export default function SignUp() {
  const router = useRouter();
  const { isAuthenticated, loading: authLoading, checkAuth } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otp, setOtp] = useState('');
  const [storedEmail, setStoredEmail] = useState('');
  const [resendTimer, setResendTimer] = useState(60);
  const [isResendDisabled, setIsResendDisabled] = useState(true);
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [inviteId, setInviteId] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<'monthly' | 'yearly'>('yearly');
  const searchParams = useSearchParams();
  const tabParam = searchParams?.get('tab');
  const [tab, setTab] = useState(tabParam || 'login');

  useEffect(() => {
    if (tabParam) setTab(tabParam);
    
    // Handle plan parameter from URL
    const planParam = searchParams?.get('plan');
    if (planParam === 'monthly' || planParam === 'yearly') {
      setSelectedPlan(planParam);
    }
  }, [tabParam, searchParams]);

  // Redirect to dashboard if user is already authenticated
  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      router.push('/dashboard');
    }
  }, [isAuthenticated, authLoading, router]);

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
      toast.success('Email already verified');
      return;
    }

    const emailValue = registerForm.getValues('email');
    if (!emailValue) {
      toast.error('Please enter your email first');
      return;
    }

    const emailToSend = emailValue.toLowerCase();

    if (!/\S+@\S+\.\S+/.test(emailToSend)) {
      toast.error('Please enter a valid email address');
      return;
    }

    try {
      setIsSendingOtp(true);
      const res = await fetch('/api/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailToSend }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setStoredEmail(emailToSend);
        setShowOtpModal(true);
        toast.success('OTP sent!');
      } else {
        toast.error(data.message || 'Failed to send OTP');
      }
    } catch (error) {
      toast.error('Something went wrong while sending OTP');
    } finally {
      setIsSendingOtp(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (otp.length !== 6) {
      toast.error('Please enter a 6-digit OTP');
      return;
    }

    try {
      const res = await fetch('/api/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: storedEmail,
          otp: otp,
        }),
      });

      const data = await res.json();
      if (data.verified) {
        setIsEmailVerified(true);
        setShowOtpModal(false);
        setOtp('');
        toast.success('Email verified successfully!');
      } else {
        toast.error(data.message || 'Invalid OTP');
      }
    } catch (error) {
      toast.error('Something went wrong while verifying OTP');
    }
  };

  const handleResendOtp = async () => {
    if (isResending) return;

    try {
      setIsResending(true);
      const res = await fetch('/api/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: storedEmail }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setResendTimer(60);
        setIsResendDisabled(true);
        toast.success('OTP resent!');
      } else {
        toast.error(data.message || 'Failed to resend OTP');
      }
    } catch (error) {
      toast.error('Something went wrong while resending OTP');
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
      registerForm.setValue('email', email as string);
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
          toast.error('User already exists with this email.');
          return;
        }
      }

      // 2. Validate invite (if applicable)
      if (inviteId) {
        const res = await fetch(`/api/invite/${inviteId}`);
        const inviteData = await res.json();

        if (!res.ok || !inviteData) {
          toast.error('Invalid invite link or invite not found.');
          return;
        }

        if (inviteData.invited_email !== values.email) {
          toast.error('Invite does not match the provided email.');
          return;
        }

        (values as any).company_id = inviteData.company_id;
        (values as any).invite_id = inviteId;
      }

      // 3. Create Stripe checkout session for signup with payment
      const checkoutResponse = await fetch('/api/auth/signup-checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: values.username,
          email: values.email,
          password: values.password,
          plan: selectedPlan,
          inviteId: inviteId,
        }),
      });

      const checkoutData = await checkoutResponse.json();

      if (!checkoutResponse.ok || !checkoutData.success) {
        toast.error(checkoutData.message || 'Failed to create checkout session');
        return;
      }

      // Redirect to Stripe checkout
      if (checkoutData.url) {
        window.location.href = checkoutData.url;
      } else {
        toast.error('No checkout URL received');
      }
    } catch (err) {
      console.error('Unexpected error during registration:', err);
      toast.error('Unexpected error during registration.');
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

  const handleOtpPaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').replace(/\D/g, ''); // Remove non-digits
    
    if (pastedData.length === 6) {
      // If pasted data is exactly 6 digits, distribute it across all inputs
      const otpArray = pastedData.split('');
      setOtp(pastedData);
      
      // Focus the last input
      inputRefs[5].current?.focus();
    } else if (pastedData.length > 0) {
      // If pasted data is less than 6 digits, fill from the current position
      const currentIndex = inputRefs.findIndex(ref => ref.current === e.target);
      const newOtp = otp.split('');
      
      for (let i = 0; i < pastedData.length && currentIndex + i < 6; i++) {
        newOtp[currentIndex + i] = pastedData[i];
      }
      
      setOtp(newOtp.join(''));
      
      // Focus the next empty input or the last filled input
      const nextIndex = Math.min(currentIndex + pastedData.length, 5);
      inputRefs[nextIndex].current?.focus();
    }
  };

  // Show loading while checking authentication
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex items-center gap-2">
          <Loader2 className="w-6 h-6 animate-spin" />
          <span>Loading...</span>
        </div>
      </div>
    );
  }

  // Don't render the form if user is authenticated (will redirect)
  if (isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      {/* Hero Section - Left */}
      <AuthPanel />

      {/* Form - Right */}
      <div className="w-full md:w-1/2 flex items-center justify-center">
        <div className="flex flex-col w-full max-w-[560px] gap-[32px] p-6 sm:p-8 md:p-10 lg:p-14 xl:p-16 ">
          <div className="text-center">
            <h1 className="text-[26px] sm:text-3xl font-bold">Start Your Free Trial</h1>
            <p className="text-[14px]">
              Choose your plan and start your 14-day free trial with credit card
            </p>
          </div>
          <FormProvider {...registerForm}>
            <Form
              form={registerForm}
              onSubmit={registerForm.handleSubmit(onSubmitRegister)}
              className="space-y-4"
            >
              <FormField
                control={registerForm.control}
                name="username"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel className="text-[#999999] text-[14px]">Username</FormLabel>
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
                  <FormItem className="flex flex-col">
                    <FormLabel className="text-[#999999] text-[14px]">Email</FormLabel>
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
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : isEmailVerified ? (
                          'Verified'
                        ) : (
                          'Verify'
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
                  <FormItem className="flex flex-col">
                    <FormLabel className="text-[#999999] text-[14px]">Password</FormLabel>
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
                  <FormItem className="flex flex-col">
                    <FormLabel className="text-[#999999] text-[14px]">Confirm Password</FormLabel>
                    <FormControl>
                      <PasswordInput placeholder="Re-enter your password" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Plan Selection */}
              <div className="flex flex-col gap-3">
                <label className="text-[#999999] text-[14px]">Choose Your Plan</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedPlan('yearly')}
                    className={`p-3 rounded-lg border-2 transition-all ${
                      selectedPlan === 'yearly'
                        ? 'border-[#295fd8] bg-[#295fd8]/10'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    <div className="text-left">
                      <div className="font-semibold text-[20px]">Yearly</div>
                      <div className="text-[15px] text-gray-600">$325/month</div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedPlan('monthly')}
                    className={`p-3 rounded-lg border-2 transition-all ${
                      selectedPlan === 'monthly'
                        ? 'border-[#295fd8] bg-[#295fd8]/10'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    <div className="text-left">
                      <div className="font-semibold text-[20px]">Monthly</div>
                      <div className="text-[15px] text-gray-600">$395/month</div>
                    </div>
                  </button>
                </div>
              </div>


              <Button
                type="submit"
                className="w-full bg-gray-400 text-[14px]"
                disabled={!isEmailVerified || isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  'Continue to Payment'
                )}
              </Button>
            </Form>
          </FormProvider>

          <div className="flex justify-center items-center gap-[3px]">
            <p className="m-0 p-0 text-gray-600 font-bold text-[14px]">Already have an account?</p>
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
            <p className="text-gray-600 mb-4">We've sent a 6-digit code to {storedEmail}</p>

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
                  onPaste={handleOtpPaste}
                  className="w-12 h-12 text-center text-lg font-bold pr-[16px]"
                />
              ))}
            </div>

            <div className="flex gap-2 mb-4">
              <Button onClick={handleVerifyOtp} disabled={otp.length !== 6} className="flex-1">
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
