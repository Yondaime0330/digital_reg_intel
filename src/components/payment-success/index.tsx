'use client';
import { useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/lib/context/User.context';

export default function Upgradepaymentsuccess() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sessionId = searchParams?.get('session_id');
  
  useEffect(() => {
    const completeUpgrade = async () => {
      if (!sessionId) {
        toast.error('No session ID found.');
        return;
      }

      // Check if the user is already authenticated
      const storedUser = localStorage.getItem('user');
      if (!storedUser) {
        toast.error('User not found');
        return;
      }
      const user = JSON.parse(storedUser);
      if (user) {
        const res = await fetch(`/api/get-upgradecustomerid?session_id=${sessionId}`);
        if (!res.ok) {
          toast.error('Failed to fetch customer data from Stripe');
          return;
        }

        const responseData = await res.json();
        const { customerId, subscriptionId } = responseData;

        if (!customerId) {
          toast.error('No customer ID found');
          return;
        }

        // Update the profile with the new subscription details
        const token = localStorage.getItem('access_token');
        const profileResponse = await fetch('/api/user/profile', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            userId: user.id,
            stripe_customer_id: customerId,
            stripe_subscription_id: subscriptionId,
            has_paid: true,
          }),
        });
        if (!profileResponse.ok) {
          toast.error('Profile update failed');
          return;
        }

        toast.success('Subscription upgrade successful!');
        router.push('/dashboard');
      } else {
        const stored = localStorage.getItem('pendingUser');

        if (!stored) {
          toast.error('No user data found');
          router.push('/auth/login');
          return;
        }

        const values = JSON.parse(stored);

        try {
          const signupResponse = await fetch('/api/auth/signup', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              username: values.username,
              email: values.email,
              password: values.password,
            }),
          });

          if (!signupResponse.ok) {
            toast.error('Signup failed');
            return;
          }

          const signupData = await signupResponse.json();
          const user = signupData.user;
          if (!user) return;
          // Store tokens
          localStorage.setItem('access_token', signupData.session.access_token);
          localStorage.setItem('refresh_token', signupData.session.refresh_token);
          localStorage.setItem('user', JSON.stringify(user));

          // Fetch customer ID from Stripe using session_id
          const res = await fetch(`/api/get-upgradecustomerid?session_id=${sessionId}`);
          if (!res.ok) {
            toast.error('Failed to fetch customer data from Stripe');
            return;
          }

          const responseData = await res.json();
          const { customerId, subscriptionId } = responseData;

          if (!customerId) {
            toast.error('No customer ID found');
            return;
          }

          // Update profile with Stripe info
          const token = signupData.session.access_token;
          const profileResponse = await fetch('/api/user/profile', {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              userId: user.id,
              stripe_customer_id: customerId,
              stripe_subscription_id: subscriptionId,
              has_paid: true,
            }),
          });

          if (!profileResponse.ok) {
            toast.error('Profile insert failed');
            return;
          }

          toast.success('Registration complete!');
          localStorage.removeItem('pendingUser');
          router.push('/dashboard');
        } catch (err) {
          console.error(err);
          toast.error('Unexpected error');
        }
      }
    };
  
    completeUpgrade();
  }, [router, sessionId]);

  return <p className="text-center mt-10">Finalizing your registration...</p>;
}
