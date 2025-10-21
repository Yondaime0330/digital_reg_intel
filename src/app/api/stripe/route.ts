import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { connectToMongoDB } from '@/lib/mongodb';
import { User } from '@/models';
import { convertStripeSubscriptionToInternal, extractCardDetails } from '@/lib/stripe-utils';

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
      console.log(session)

      const customerId = session.customer as string;
      const subscriptionId = session.subscription as string;
      const email = session.customer_details?.email;

      // const customerId = "68f64d5be99782b6fbaf60d4";
      // const subscriptionId = "sub_1SKKUDKKqEBJoUNh5Z5EfMSK";
      // const email = "shadowhunter.lucky@gmail.com";

      if (email && customerId && subscriptionId) {
        // Retrieve subscription to get full details
        const subscription = await stripe.subscriptions.retrieve(subscriptionId);
        const paymentMethodId = subscription.default_payment_method as string;
        // Extract card details
        const cardDetails = await extractCardDetails(stripe, paymentMethodId);
        
        // Convert Stripe subscription to our internal format
        const subscriptionData = convertStripeSubscriptionToInternal(subscription, cardDetails);
        console.log(subscription)
        // Update MongoDB with subscription data
        const updatedUser = await User.findOneAndUpdate(
          { email: email.toLowerCase() },
          {
            stripe_customer_id: customerId,
            stripe_subscription_id: subscriptionId,
            stripe_payment_method: paymentMethodId,
            subscription: subscriptionData,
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
          // Get the subscription details for this customer
          const subscriptions = await stripe.subscriptions.list({
            customer: customerId,
            status: 'active',
            limit: 1,
          });

          if (subscriptions.data.length > 0) {
            const subscription = subscriptions.data[0];
            const paymentMethodId = subscription.default_payment_method as string;
            const cardDetails = await extractCardDetails(stripe, paymentMethodId);
            const subscriptionData = convertStripeSubscriptionToInternal(subscription, cardDetails);

            const updatedUser = await User.findOneAndUpdate(
              { email: email.toLowerCase() },
              {
                subscription: subscriptionData,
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
          // Update subscription status to reflect cancellation
          const subscriptionData = convertStripeSubscriptionToInternal(subscription);
          
          const updatedUser = await User.findOneAndUpdate(
            { email: email.toLowerCase() },
            {
              subscription: subscriptionData,
              updated_at: new Date(),
            },
            { new: true }
          );

          if (!updatedUser) {
            console.error('❌ User not found for email:', email);
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
          }

          console.log(`✅ Subscription status updated for ${email}`);
        }
      }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('❌ Webhook handler error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
