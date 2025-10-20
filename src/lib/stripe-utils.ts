import { SubscriptionData } from '@/models/User';

/**
 * Convert Stripe subscription data to our internal subscription format
 */
export function convertStripeSubscriptionToInternal(
  stripeSubscription: any,
  cardDetails?: {
    brand?: string;
    last4?: string;
    exp_month?: number;
    exp_year?: number;
    cardholder_name?: string;
  }
): SubscriptionData {
  const now = new Date();
  
  // Extract plan data from items.data[0]
  const subscriptionItem = stripeSubscription.items?.data?.[0];
  const plan = subscriptionItem?.plan || subscriptionItem?.price;
  const product = plan?.product;
  
  return {
    id: stripeSubscription.id,
    status: stripeSubscription.status,
    trial_start: stripeSubscription.trial_start,
    trial_end: stripeSubscription.trial_end,
    current_period_start: subscriptionItem?.current_period_start || stripeSubscription.current_period_start,
    current_period_end: subscriptionItem?.current_period_end || stripeSubscription.current_period_end,
    plan_name: plan?.nickname || product?.name || 'Unknown Plan',
    amount: plan?.amount || 0,
    interval: plan?.interval || 'month',
    currency: stripeSubscription.currency || 'usd',
    card_last4: cardDetails?.last4,
    card_exp_month: cardDetails?.exp_month,
    card_exp_year: cardDetails?.exp_year,
    card_brand: cardDetails?.brand,
    cardholder_name: cardDetails?.cardholder_name,
    created_at: now,
    updated_at: now,
  };
}

/**
 * Extract card details from Stripe payment method
 */
export async function extractCardDetails(stripe: any, paymentMethodId: string) {
  if (!paymentMethodId) return {};
  
  try {
    const paymentMethod = await stripe.paymentMethods.retrieve(paymentMethodId);
    const card = paymentMethod.card;
    
    if (!card) return {};
    
    return {
      brand: card.brand,
      last4: card.last4,
      exp_month: card.exp_month,
      exp_year: card.exp_year,
      cardholder_name: paymentMethod.billing_details?.name,
    };
  } catch (error) {
    console.error('Error extracting card details:', error);
    return {};
  }
}
