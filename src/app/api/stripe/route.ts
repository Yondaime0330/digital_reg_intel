import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { connectToMongoDB } from '@/lib/mongodb';
import { User } from '@/models';

type CardDetails = {
  brand: string | null;
  last4: string | null;
  exp_month: number | null;
  exp_year: number | null;
  funding: string | null;
  country: string | null;
};

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST(req: NextRequest) {
  try {
    await connectToMongoDB();

    const body = await req.text();
    const sig = req.headers.get('stripe-signature')!;

    let event: Stripe.Event;

    try {
      event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!);
    } catch (err: any) {
      console.error('Webhook error:', err.message);
      return NextResponse.json({ error: `Webhook Error: ${err.message}` }, { status: 400 });
    }

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as Stripe.Checkout.Session;

      const customerId = session.customer as string;
      const subscriptionId = session.subscription as string;
      const email = session.customer_details?.email;

      if (email && customerId && subscriptionId) {
        // Retrieve subscription to get default payment method
        const subscription = await stripe.subscriptions.retrieve(subscriptionId);
        const paymentMethodId = subscription.default_payment_method as string;

        let cardDetails: CardDetails = {
          brand: null,
          last4: null,
          exp_month: null,
          exp_year: null,
          funding: null,
          country: null,
        };

        if (paymentMethodId) {
          const paymentMethod = await stripe.paymentMethods.retrieve(paymentMethodId);
          const card = paymentMethod.card;

          if (card) {
            cardDetails = {
              brand: paymentMethod.card?.brand ?? null,
              last4: paymentMethod.card?.last4 ?? null,
              exp_month: paymentMethod.card?.exp_month ?? null,
              exp_year: paymentMethod.card?.exp_year ?? null,
              funding: paymentMethod.card?.funding ?? null,
              country: paymentMethod.card?.country ?? null,
            };
          }
        }

        // Update MongoDB with all data using Mongoose
        const updatedUser = await User.findOneAndUpdate(
          { email: email.toLowerCase() },
          {
            stripe_customer_id: customerId,
            stripe_subscription_id: subscriptionId,
            stripe_payment_method: paymentMethodId,
            has_paid: true,
            updated_at: new Date(),
          },
          { new: true }
        );

        if (!updatedUser) {
          console.error('❌ User not found for email:', email);
          return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        console.log(`✅ Successfully updated profile for ${email}`);
      }
    }

    // Handle recurring payment success
    if (event.type === 'invoice.payment_succeeded') {
      const invoice = event.data.object as Stripe.Invoice;

      // Skip the first invoice (it's handled by checkout.session.completed)
      if (invoice.billing_reason !== 'subscription_create') {
        const customerId = invoice.customer as string;
        const customer = await stripe.customers.retrieve(customerId);
        const email = (customer as Stripe.Customer).email;

        if (email) {
          const updatedUser = await User.findOneAndUpdate(
            { email: email.toLowerCase() },
            {
              has_paid: true,
              updated_at: new Date(),
            },
            { new: true }
          );

          if (updatedUser) {
            console.log(`✅ Recurring payment successful for ${email}`);
          }
        }
      }
    }

    if (
      event.type === 'customer.subscription.deleted' ||
      event.type === 'customer.subscription.updated'
    ) {
      const subscription = event.data.object as Stripe.Subscription;

      const customerId = subscription.customer as string;
      const isCanceled =
        subscription.status === 'canceled' ||
        subscription.cancel_at_period_end === true ||
        ['incomplete_expired', 'unpaid', 'past_due'].includes(subscription.status);

      if (isCanceled) {
        const customer = await stripe.customers.retrieve(customerId);
        const email = (customer as Stripe.Customer).email;

        if (email) {
          const updatedUser = await User.findOneAndUpdate(
            { email: email.toLowerCase() },
            {
              has_paid: false,
              updated_at: new Date(),
            },
            { new: true }
          );

          if (!updatedUser) {
            console.error('❌ User not found for email:', email);
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
          }

          console.log(`✅ has_paid set to false for ${email}`);
        }
      }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('❌ Webhook handler error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
