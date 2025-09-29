import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { supabase } from '@/lib/supabaseClient';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get('email');

    if (!email || typeof email !== 'string') {
        return NextResponse.json({ error: 'Missing or invalid email' }, { status: 400 });
    }

    try {
        const { data, error } = await supabase
            .from('profiles')
            .select('stripe_payment_method, stripe_subscription_id')
            .ilike('email', email.toLowerCase())
            .single();

        if (error || !data?.stripe_subscription_id) {
            return NextResponse.json({ error: 'Profile not found or no subscription' }, { status: 404 });
        }

        const subscription = await stripe.subscriptions.retrieve(data.stripe_subscription_id, {
            expand: ['items.data.price.product'],
        });

        if (!subscription.items || subscription.items.data.length === 0) {
            return NextResponse.json({ error: 'No subscription items found' }, { status: 404 });
        }

        let cardLast4 = null;
        let cardExpMonth = null;
        let cardExpYear = null;
        let cardholderName = null;
        let cardBrand = null;

        if (subscription.default_payment_method) {
            const paymentMethod = await stripe.paymentMethods.retrieve(subscription.default_payment_method as string);

            if (paymentMethod.card) {
                cardLast4 = paymentMethod.card.last4;
                cardExpMonth = paymentMethod.card.exp_month;
                cardExpYear = paymentMethod.card.exp_year;
                cardBrand = paymentMethod.card.brand;
            }

            if (paymentMethod.billing_details?.name) {
                cardholderName = paymentMethod.billing_details.name;
            }
        }

        const paymentMethods = await stripe.paymentMethods.list({
            customer: subscription.customer as string,
            type: 'card',
        });

        const invoiceList = await stripe.invoices.list({
            customer: subscription.customer as string,
            limit: 5,
        });

        const expandedInvoices = await Promise.all(
            invoiceList.data.map((inv) =>
                stripe.invoices.retrieve(inv.id as string, { expand: ['lines'] })
            )
        );

        const item = subscription.items.data[0];
        const price = item.price;
        const product = price.product as Stripe.Product;

        return NextResponse.json({
            subscription: {
                ...subscription,
                trialStart: subscription.trial_start ? new Date(subscription.trial_start * 1000) : null,
                trialEnd: subscription.trial_end ? new Date(subscription.trial_end * 1000) : null,
                cardLast4,
                cardExpMonth,
                cardExpYear,
                cardholderName,
                cardBrand,
                planName: product.name,
                amount: (price.unit_amount || 0) / 100,
                currency: price.currency.toUpperCase(),
                interval: price.recurring?.interval,
            },
            invoices: expandedInvoices,
            cards: paymentMethods.data,
        });
    } catch (err: any) {
        console.error('[ERROR] Failed to retrieve subscription:', err.message || err);

        if (err instanceof Stripe.errors.StripeError) {
            return NextResponse.json({ error: `Stripe error: ${err.message}` }, { status: 500 });
        }

        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}