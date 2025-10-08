# Stripe Webhook Setup

## Environment Variables Required

Add these environment variables to your `.env.local` file:

```bash
# Stripe Configuration
STRIPE_SECRET_KEY=sk_live_your_stripe_secret_key_here
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret_here

# MongoDB Configuration (if not already set)
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/
MONGODB_DB_NAME=regintelx
```

## Webhook Events Handled

This webhook handles the following Stripe events:

1. **`checkout.session.completed`** - When a customer completes a checkout session
   - Updates user profile with Stripe customer ID, subscription ID, and payment method details
   - Sets `has_paid: true` in the user profile

2. **`customer.subscription.deleted`** - When a subscription is deleted
   - Sets `has_paid: false` in the user profile

3. **`customer.subscription.updated`** - When a subscription is updated
   - Sets `has_paid: false` if subscription is canceled or in a failed state

## Database Schema

The webhook expects a `profiles` collection with the following fields:

```typescript
{
  email: string,
  stripe_customer_id?: string,
  stripe_subscription_id?: string,
  stripe_card_brand?: string,
  stripe_card_last4?: string,
  stripe_card_exp_month?: number,
  stripe_card_exp_year?: number,
  stripe_card_funding?: string,
  stripe_card_country?: string,
  has_paid: boolean
}
```

## Testing the Webhook

1. Use Stripe CLI to forward webhooks to your local development server:
   ```bash
   stripe listen --forward-to localhost:3000/api/stripe
   ```

2. The webhook endpoint is: `POST /api/stripe`

3. Check the console logs for success/error messages with emojis:
   - ✅ Success messages
   - ❌ Error messages
