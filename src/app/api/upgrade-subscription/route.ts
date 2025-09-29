import { supabase } from '@/lib/supabaseClient';
import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';

// Initialize Stripe
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST(request: NextRequest) {
    try {
        const { priceId, userId, email } = await request.json();

        if (!priceId || !userId || !email) {
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
        }

        const { data: userData, error: userError } = await supabase
            .from("profiles")
            .select("*")
            .eq("id", userId)
            .single();

        if (userError || !userData) {
            return NextResponse.json({ error: "User not found" }, { status: 404 });
        }

        const origin = request.headers.get('origin') || process.env.NEXT_PUBLIC_APP_URL;

        const session = await stripe.checkout.sessions.create({
            mode: "subscription",
            payment_method_types: ["card"],
            line_items: [
                {
                    price: priceId, // dynamic pricing
                    quantity: 1,
                },
            ],
            customer_email: email,
            subscription_data: {
                trial_period_days: 14, // ← 14-day free trial
            },
            metadata: {
                userId: userId,
                type: "upgrade",
            },
            allow_promotion_codes: true,
            success_url: `${origin}/upgrade-payment-success?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${origin}/dashboard/profile?canceled=true`,
        });

        return NextResponse.json({ url: session.url }, { status: 200 });
    } catch (error: any) {
        console.error("Stripe session error:", error);
        return NextResponse.json(
            { error: error.message || "Stripe session creation failed" },
            { status: 500 }
        );
    }
}