'use client';
import React, { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import Link from "next/link";

export default function ResetPassword() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [isValidating, setIsValidating] = useState(true);

  useEffect(() => {
    const tokenParam = searchParams.get('token');
    if (!tokenParam) {
      toast.error('Invalid reset link. Please request a new password reset.');
      router.push('/auth/forgot-password');
      return;
    }
    setToken(tokenParam);
    setIsValidating(false);
  }, [searchParams, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!token) {
      toast.error('Invalid reset token');
      return;
    }

    if (!password) {
      toast.error('Password is required');
      return;
    }

    if (password.length < 8) {
      toast.error('Password must be at least 8 characters long');
      return;
    }

    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        toast.success('Password reset successfully! Redirecting to login...');
        setTimeout(() => {
          router.push('/auth/login');
        }, 2000);
      } else {
        toast.error(data.message || 'Failed to reset password');
      }
    } catch (error) {
      console.error('Reset password error:', error);
      toast.error('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (isValidating) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-[#4D4D4D] text-[14px]">Validating reset link...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-full flex items-center justify-center">
        <div className="p-8 max-w-md w-full flex flex-col gap-[32px]">
          <div className='flex flex-col gap-[4px] text-center'>
            <h2 className="text-[24px] font-medium text-[#333333]">Reset Your Password</h2>
            <p className="text-[10px] text-[#4D4D4D]">
              Enter your new password below
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-[16px]">
            <div className='flex flex-col gap-[4px]'>
              <label htmlFor="password" className="text-[#999999] text-[10px]">
                New Password
              </label>
              <input
                id="password"
                type="password"
                placeholder="Enter new password (min. 8 characters)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
                className="border border-[#D4D4D4] w-full rounded-[8px] text-[#999999] outline-none px-[16px] py-[8px] text-[10px]"
              />
            </div>

            <div className='flex flex-col gap-[4px]'>
              <label htmlFor="confirmPassword" className="text-[#999999] text-[10px]">
                Confirm Password
              </label>
              <input
                id="confirmPassword"
                type="password"
                placeholder="Confirm new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={8}
                className="border border-[#D4D4D4] w-full rounded-[8px] text-[#999999] outline-none px-[16px] py-[8px] text-[10px]"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-[#2A5BD7] text-[#FFFFFF] text-[12px] rounded-md px-[16px] py-[8px] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={loading || !token}
            >
              {loading ? 'Resetting Password...' : 'Reset Password'}
            </button>
          </form>

          <p className="text-center flex justify-center gap-[5px] text-[10px] font-bold">
            <label>Remember your password?</label>
            <Link
              href="/auth/login"
              className="text-[#2A5BD7] cursor-pointer hover:underline"
            >
              Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

