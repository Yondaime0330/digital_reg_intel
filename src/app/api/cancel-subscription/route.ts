import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { supabase } from '@/lib/supabaseClient';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST(request: NextRequest) {
    try {
        const { subscriptionId, userId } = await request.json();

        if (!subscriptionId || !userId) {
            return NextResponse.json({ error: 'Missing subscriptionId or userId' }, { status: 400 });
        }

        // Cancel Stripe subscription
        await stripe.subscriptions.update(subscriptionId, {
            cancel_at_period_end: true,
        });

        // Update `has_paid` to false in profiles table
        const { error } = await supabase
            .from('profiles')
            .update({ has_paid: false })
            .eq('id', userId); // Match user ID

        if (error) {
            console.error('Supabase update error:', error);
            return NextResponse.json({ error: 'Failed to update user payment status' }, { status: 500 });
        }

        return NextResponse.json({ success: true }, { status: 200 });
    } catch (error) {
        console.error('Error canceling subscription:', error);
        return NextResponse.json({ error: 'Something went wrong' }, { status: 500 });
    }
}