'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Loader2, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

function SignupPaymentSuccessContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sessionId = searchParams.get('session_id');
  const [isProcessing, setIsProcessing] = useState(true);
  const [isComplete, setIsComplete] = useState(false);

  useEffect(() => {
    const completeSignup = async () => {
      if (!sessionId) {
        toast.error('No session ID found.');
        router.push('/auth/sign-up');
        return;
      }

      try {
        // Get session details from Stripe
        const sessionRes = await fetch(`/api/get-signup-session?session_id=${sessionId}`);
        if (!sessionRes.ok) {
          toast.error('Failed to verify payment session');
          router.push('/auth/sign-up');
          return;
        }

        const sessionData = await sessionRes.json();
        const { customerId, subscriptionId } = sessionData;

        if (!customerId || !subscriptionId) {
          toast.error('Invalid session data');
          router.push('/auth/sign-up');
          return;
        }

        // Complete the signup process
        const completeRes = await fetch('/api/auth/complete-signup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            customerId,
            subscriptionId,
            sessionId,
          }),
        });

        const completeData = await completeRes.json();

        if (!completeRes.ok || !completeData.success) {
          toast.error(completeData.message || 'Failed to complete signup');
          router.push('/auth/sign-up');
          return;
        }

        // Store tokens and user data
        localStorage.setItem('access_token', completeData.session.access_token);
        localStorage.setItem('refresh_token', completeData.session.refresh_token);
        localStorage.setItem('user', JSON.stringify(completeData.user));

        setIsComplete(true);
        toast.success('Signup completed successfully!');

        // Redirect to dashboard after a short delay
        setTimeout(() => {
          router.push('/dashboard');
        }, 2000);
      } catch (error) {
        console.error('Error completing signup:', error);
        toast.error('An error occurred while completing your signup');
        router.push('/auth/sign-up');
      } finally {
        setIsProcessing(false);
      }
    };

    completeSignup();
  }, [sessionId, router]);

  if (isProcessing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4 text-blue-600" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Processing Your Payment</h2>
          <p className="text-gray-600">Please wait while we complete your signup...</p>
        </div>
      </div>
    );
  }

  if (isComplete) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <CheckCircle className="w-16 h-16 mx-auto mb-4 text-green-600" />
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">Welcome to DigitalRegIntel!</h2>
          <p className="text-gray-600 mb-4">Your account has been created successfully.</p>
          <p className="text-sm text-gray-500">Redirecting to your dashboard...</p>
        </div>
      </div>
    );
  }

  return null;
}

export default function SignupPaymentSuccess() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4 text-blue-600" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Loading...</h2>
          <p className="text-gray-600">Please wait...</p>
        </div>
      </div>
    }>
      <SignupPaymentSuccessContent />
    </Suspense>
  );
}
