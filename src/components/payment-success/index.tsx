'use client';
import { useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { useRouter, useSearchParams } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';

export default function Upgradepaymentsuccess() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const sessionId = searchParams?.get('session_id');

    useEffect(() => {
        const completeUpgrade = async () => {
            if (!sessionId) {
                toast.error("No session ID found.");
                return;
            }

            // Check if the user is already authenticated
            const { data: { user }, error: userError } = await supabase.auth.getUser();

            if (userError) {
                toast.error("Error fetching authenticated user.");
                return;
            }

            if (user) {

                const res = await fetch(`/api/get-upgradecustomerid?session_id=${sessionId}`);
                if (!res.ok) {
                    toast.error("Failed to fetch customer data from Stripe");
                    return;
                }

                const responseData = await res.json();
                const { customerId, subscriptionId } = responseData;

                if (!customerId) {
                    toast.error("No customer ID found");
                    return;
                }

                // Update the profile with the new subscription details
                const { error: profileError } = await supabase.from("profiles").upsert([{
                    id: user.id,  // Accessing the 'id' correctly now
                    stripe_customer_id: customerId,
                    stripe_subscription_id: subscriptionId,
                    stripe_payment_method: customerId,
                }]);

                if (profileError) {
                    toast.error("Profile update failed");
                    return;
                }

                toast.success("Subscription upgrade successful!");
                router.push("/dashboard");
            } else {
                const stored = localStorage.getItem("pendingUser");

                if (!stored) {
                    toast.error("No user data found");
                    router.push('/auth/login');
                    return;
                }

                const values = JSON.parse(stored);

                try {
                    const { data, error } = await supabase.auth.signUp({
                        email: values.email,
                        password: values.password,
                    });

                    if (error) {
                        toast.error(error.message);
                        return;
                    }

                    const user = data.user;
                    if (!user) return;

                    // Fetch customer ID from Stripe using session_id
                    const res = await fetch(`/api/get-upgradecustomerid?session_id=${sessionId}`);
                    if (!res.ok) {
                        toast.error("Failed to fetch customer data from Stripe");
                        return;
                    }

                    const responseData = await res.json();
                    const { customerId, subscriptionId } = responseData;

                    if (!customerId) {
                        toast.error("No customer ID found");
                        return;
                    }

                    const { error: profileError } = await supabase.from("profiles").insert([{
                        id: user.id,
                        username: values.username,
                        email: values.email,
                        stripe_customer_id: customerId,
                        stripe_subscription_id: subscriptionId,
                        stripe_payment_method: customerId,
                    }]);

                    if (profileError) {
                        toast.error("Profile insert failed");
                        return;
                    }

                    toast.success("Registration complete!");
                    localStorage.removeItem("pendingUser");
                    router.push("/dashboard");
                } catch (err) {
                    console.error(err);
                    toast.error("Unexpected error");
                }
            }
        };

        completeUpgrade();
    }, [router, sessionId]);

    return <p className="text-center mt-10">Finalizing your registration...</p>;
}
