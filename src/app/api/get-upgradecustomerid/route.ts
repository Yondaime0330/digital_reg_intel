import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);


export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get('session_id');

    if (!sessionId) {
        return NextResponse.json({ error: 'Session ID is required' }, { status: 400 });
    }

    try {
        const session = await stripe.checkout.sessions.retrieve(sessionId, {
            expand: ['customer', 'subscription', 'payment_intent.charges'],
        });

        const customer = session.customer as Stripe.Customer;
        const subscription = session.subscription as Stripe.Subscription;
        const paymentIntent = session.payment_intent as Stripe.PaymentIntent | null;


        if (paymentIntent) {
            const charge = (paymentIntent as Stripe.PaymentIntent & {
                charges: { data: Stripe.Charge[] };
            }).charges.data[0];

            const cardDetails = charge?.payment_method_details?.card;

            const cardBrand = cardDetails?.brand;
            const cardLast4 = cardDetails?.last4;
            const cardExpMonth = cardDetails?.exp_month;
            const cardExpYear = cardDetails?.exp_year;
            const cardholderName = charge?.billing_details?.name;

            const product = subscription.items.data[0].price.product as Stripe.Product;
            const subscriptionItem = subscription.items.data[0];

            const start = subscriptionItem.current_period_start;
            const end = subscriptionItem.current_period_end;

            const now = Math.floor(Date.now() / 1000);

            const totalDays = Math.ceil((end - start) / (60 * 60 * 24));
            const daysPassed = Math.max(0, Math.floor((now - start) / (60 * 60 * 24)));
            const daysRemaining = Math.max(0, totalDays - daysPassed);
            const progressPercent = Math.min(100, Math.round((daysPassed / totalDays) * 100));

            return NextResponse.json({
                customerId: customer?.id,
                customerEmail: customer?.email,
                subscriptionId: subscription?.id,
                subscriptionStatus: subscription?.status,
                paymentIntentId: paymentIntent?.id,
                paymentStatus: paymentIntent?.status,
                amountPaid: session.amount_total,
                currency: session.currency,
                cardBrand,
                cardLast4,
                cardExpMonth,
                cardExpYear,
                cardholderName,
                planName: product?.name,
                daysRemaining,
                progressPercent,
            });
        } else if (subscription) {
            return NextResponse.json({
                customerId: customer?.id,
                customerEmail: customer?.email,
                subscriptionId: subscription?.id,
                subscriptionStatus: subscription?.status,
                amountPaid: session.amount_total,
                currency: session.currency,
                status: 'Subscription active without direct payment intent',
            });
        } else {
            return NextResponse.json({ error: 'Payment Intent not found for this session' }, { status: 400 });
        }
    } catch (err: any) {
        return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 });
    }
}