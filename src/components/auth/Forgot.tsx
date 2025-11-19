'use client';
import React, { useState } from 'react';
import { toast } from 'react-hot-toast';
import Link from "next/link"

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    setLoading(true);
  
    const res = await fetch('/api/request-reset', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
  
    const data = await res.json();
  
    if (res.ok) {
      toast.success('Reset link sent to your email');
    } else {
      toast.error(data.message || 'Something went wrong');
    }
  
    setLoading(false);
  };
  

  return (
    <div className="min-h-screen flex items-center justify-center">
        <div className="w-full flex items-center justify-center">
          <div className="p-8 max-w-md w-full flex flex-col gap-[32px]">
            <div className='flex flex-col gap-[4px] text-center'>
                <h2 className="text-[24px] font-medium text-[#333333]">Forgot Password?</h2>
                <p className="text-[10px] text-[#4D4D4D]">
                Enter your email and we’ll send you instructions to reset your password
                </p>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-[16px]">
              <div className='flex flex-col gap-[4px]'>
                <label htmlFor="email" className="text-[#999999] text-[10px]">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="border border-[#D4D4D4] w-full rounded-[8px] text-[#999999] outline-none px-[16px] py-[8px] text-[10px]"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-[#2A5BD7] text-[#FFFFFF] text-[12px] rounded-md px-[16px] py-[8px] cursor-pointer"
                disabled={loading}
              >
                {loading ? 'Sending...' : 'Send Reset Link'}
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
