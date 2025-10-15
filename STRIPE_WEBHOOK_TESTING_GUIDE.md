# Stripe Webhook Testing Guide

This guide provides comprehensive methods to test your Stripe webhook implementation to ensure it's working correctly.

## Prerequisites

1. **Stripe CLI installed** - Download from [stripe.com/docs/stripe-cli](https://stripe.com/docs/stripe-cli)
2. **Environment variables set** - Ensure `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` are configured
3. **Local development server running** - Your Next.js app should be running on `localhost:3000`

## Testing Methods

### Method 1: Stripe CLI (Recommended for Development)

This is the easiest way to test webhooks during development.

#### Step 1: Install and Login to Stripe CLI
```bash
# Install Stripe CLI (if not already installed)
# Windows: Download from https://github.com/stripe/stripe-cli/releases
# Or use: winget install stripe.stripe-cli

# Login to your Stripe account
stripe login
```

#### Step 2: Forward Webhooks to Local Server
```bash
# Forward webhooks to your local development server
stripe listen --forward-to localhost:3000/api/stripe
```

This command will:
- Display your webhook signing secret (copy this to your `.env.local`)
- Show real-time webhook events
- Forward events to your local endpoint

#### Step 3: Trigger Test Events
In a new terminal, trigger test events:

```bash
# Test checkout.session.completed event
stripe trigger checkout.session.completed

# Test subscription events
stripe trigger customer.subscription.created
stripe trigger customer.subscription.updated
stripe trigger customer.subscription.deleted

# Test payment events
stripe trigger payment_intent.succeeded
stripe trigger payment_intent.payment_failed
```

#### Step 4: Monitor Logs
Watch your Next.js console for:
- ✅ Success messages (green checkmarks)
- ❌ Error messages (red X marks)
- Webhook signature validation logs

### Method 2: Manual Webhook Testing Script

Use the provided test script to simulate webhook events:

```bash
# Run the test script
node test-stripe-webhook.js
```

This script will:
- Test webhook signature validation
- Simulate different event types
- Verify database updates
- Check error handling

### Method 3: Production Webhook Testing

For production testing, use Stripe Dashboard:

#### Step 1: Configure Webhook Endpoint
1. Go to [Stripe Dashboard > Webhooks](https://dashboard.stripe.com/webhooks)
2. Click "Add endpoint"
3. Enter your production URL: `https://yourdomain.com/api/stripe`
4. Select events to listen for:
   - `checkout.session.completed`
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`

#### Step 2: Test with Real Data
1. Create a test customer in Stripe Dashboard
2. Create a test subscription
3. Monitor webhook delivery in the dashboard
4. Check your application logs

### Method 4: Using Stripe Test Cards

Test with Stripe's test card numbers:

```javascript
// Test cards for different scenarios
const testCards = {
  success: '4242424242424242',
  decline: '4000000000000002',
  insufficient_funds: '4000000000009995',
  expired: '4000000000000069',
  cvc_fail: '4000000000000127'
};
```

## Event Types to Test

### 1. checkout.session.completed
**What it tests:** Successful payment completion
**Expected behavior:**
- Updates user profile with Stripe data
- Sets `has_paid: true`
- Stores payment method details

### 2. customer.subscription.deleted
**What it tests:** Subscription cancellation
**Expected behavior:**
- Sets `has_paid: false`
- Updates user status

### 3. customer.subscription.updated
**What it tests:** Subscription changes
**Expected behavior:**
- Handles status changes (active, canceled, past_due)
- Updates payment status accordingly

## Verification Checklist

### ✅ Webhook Signature Validation
- [ ] Webhook signature is properly validated
- [ ] Invalid signatures are rejected
- [ ] Correct webhook secret is used

### ✅ Database Updates
- [ ] User profile is updated with Stripe data
- [ ] Payment method details are stored
- [ ] `has_paid` status is correctly set
- [ ] Email matching works correctly

### ✅ Error Handling
- [ ] Invalid events are handled gracefully
- [ ] Database errors are caught and logged
- [ ] Proper HTTP status codes are returned
- [ ] Error messages are descriptive

### ✅ Logging
- [ ] Success messages are logged with ✅
- [ ] Error messages are logged with ❌
- [ ] Webhook events are properly logged
- [ ] Database operations are logged

## Common Issues and Solutions

### Issue: "Webhook Error: No signatures found"
**Solution:** Ensure the webhook secret is correctly set in environment variables

### Issue: "Failed to update profile"
**Solution:** Check MongoDB connection and user email exists in database

### Issue: "Invalid signature"
**Solution:** Verify webhook secret matches between Stripe dashboard and your app

### Issue: Webhook not receiving events
**Solution:** 
1. Check webhook URL is accessible
2. Verify SSL certificate (for production)
3. Check firewall settings

## Monitoring and Debugging

### Real-time Monitoring
```bash
# Monitor webhook events in real-time
stripe listen --forward-to localhost:3000/api/stripe --print-json
```

### Log Analysis
Check your application logs for:
- Webhook signature validation
- Database update operations
- Error messages and stack traces
- Success confirmations

### Stripe Dashboard
Monitor webhook delivery in Stripe Dashboard:
1. Go to Webhooks section
2. Click on your webhook endpoint
3. View delivery attempts and responses
4. Check for failed deliveries

## Production Checklist

Before going live:
- [ ] Test all event types
- [ ] Verify webhook secret is secure
- [ ] Test with real payment methods
- [ ] Monitor webhook delivery success rate
- [ ] Set up error alerting
- [ ] Test subscription lifecycle events
- [ ] Verify database consistency

## Troubleshooting Commands

```bash
# Check webhook endpoint status
curl -X POST https://yourdomain.com/api/stripe \
  -H "Content-Type: application/json" \
  -d '{"test": "webhook"}'

# Test webhook signature validation
stripe webhooks test --endpoint https://yourdomain.com/api/stripe

# View webhook logs
stripe logs tail --webhook-endpoint https://yourdomain.com/api/stripe
```

## Next Steps

1. Run the test script: `node test-stripe-webhook.js`
2. Use Stripe CLI for real-time testing
3. Monitor logs during testing
4. Verify database updates
5. Test error scenarios
6. Set up production monitoring

Remember: Always test in a development environment first before deploying to production!



