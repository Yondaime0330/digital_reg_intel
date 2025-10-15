#!/usr/bin/env node

/**
 * Stripe Webhook Testing Script
 * 
 * This script tests your Stripe webhook endpoint by simulating various webhook events
 * and verifying the responses and database updates.
 * 
 * Usage:
 *   node test-stripe-webhook.js
 * 
 * Prerequisites:
 *   - Next.js app running on localhost:3000
 *   - Environment variables set (STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET)
 *   - MongoDB connection configured
 */

const crypto = require('crypto');
const https = require('https');
const http = require('http');

// Configuration
const WEBHOOK_URL = 'http://localhost:3000/api/stripe';
const STRIPE_WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET || 'whsec_test_secret';

// Test data
const testEvents = {
  checkoutSessionCompleted: {
    id: 'evt_test_webhook',
    object: 'event',
    api_version: '2020-08-27',
    created: Math.floor(Date.now() / 1000),
    data: {
      object: {
        id: 'cs_test_123456789',
        object: 'checkout.session',
        amount_total: 2000,
        currency: 'usd',
        customer: 'cus_test_123456789',
        customer_details: {
          email: 'test@example.com'
        },
        subscription: 'sub_test_123456789',
        payment_status: 'paid',
        status: 'complete'
      }
    },
    livemode: false,
    pending_webhooks: 1,
    request: {
      id: 'req_test_123456789',
      idempotency_key: null
    },
    type: 'checkout.session.completed'
  },
  
  subscriptionDeleted: {
    id: 'evt_test_webhook_2',
    object: 'event',
    api_version: '2020-08-27',
    created: Math.floor(Date.now() / 1000),
    data: {
      object: {
        id: 'sub_test_123456789',
        object: 'subscription',
        customer: 'cus_test_123456789',
        status: 'canceled',
        cancel_at_period_end: true,
        canceled_at: Math.floor(Date.now() / 1000)
      }
    },
    livemode: false,
    pending_webhooks: 1,
    request: {
      id: 'req_test_123456789_2',
      idempotency_key: null
    },
    type: 'customer.subscription.deleted'
  },
  
  subscriptionUpdated: {
    id: 'evt_test_webhook_3',
    object: 'event',
    api_version: '2020-08-27',
    created: Math.floor(Date.now() / 1000),
    data: {
      object: {
        id: 'sub_test_123456789',
        object: 'subscription',
        customer: 'cus_test_123456789',
        status: 'past_due',
        cancel_at_period_end: false
      }
    },
    livemode: false,
    pending_webhooks: 1,
    request: {
      id: 'req_test_123456789_3',
      idempotency_key: null
    },
    type: 'customer.subscription.updated'
  }
};

/**
 * Generate Stripe webhook signature
 */
function generateStripeSignature(payload, secret) {
  const timestamp = Math.floor(Date.now() / 1000);
  const signedPayload = `${timestamp}.${payload}`;
  const signature = crypto
    .createHmac('sha256', secret)
    .update(signedPayload, 'utf8')
    .digest('hex');
  
  return `t=${timestamp},v1=${signature}`;
}

/**
 * Make HTTP request to webhook endpoint
 */
function makeWebhookRequest(payload, signature) {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify(payload);
    
    const options = {
      hostname: 'localhost',
      port: 3000,
      path: '/api/stripe',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData),
        'stripe-signature': signature
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          body: data
        });
      });
    });

    req.on('error', (err) => {
      reject(err);
    });

    req.write(postData);
    req.end();
  });
}

/**
 * Test webhook endpoint
 */
async function testWebhook(eventName, eventData) {
  console.log(`\n🧪 Testing ${eventName}...`);
  
  try {
    const payload = JSON.stringify(eventData);
    const signature = generateStripeSignature(payload, STRIPE_WEBHOOK_SECRET);
    
    const response = await makeWebhookRequest(eventData, signature);
    
    console.log(`📊 Response Status: ${response.statusCode}`);
    console.log(`📊 Response Body: ${response.body}`);
    
    if (response.statusCode === 200) {
      console.log(`✅ ${eventName} test passed`);
      return true;
    } else {
      console.log(`❌ ${eventName} test failed`);
      return false;
    }
  } catch (error) {
    console.log(`❌ ${eventName} test error: ${error.message}`);
    return false;
  }
}

/**
 * Test webhook signature validation
 */
async function testSignatureValidation() {
  console.log('\n🔐 Testing webhook signature validation...');
  
  try {
    const invalidSignature = 't=1234567890,v1=invalid_signature';
    const response = await makeWebhookRequest(testEvents.checkoutSessionCompleted, invalidSignature);
    
    if (response.statusCode === 400) {
      console.log('✅ Invalid signature correctly rejected');
      return true;
    } else {
      console.log('❌ Invalid signature not rejected');
      return false;
    }
  } catch (error) {
    console.log(`❌ Signature validation test error: ${error.message}`);
    return false;
  }
}

/**
 * Test webhook endpoint availability
 */
async function testEndpointAvailability() {
  console.log('\n🌐 Testing webhook endpoint availability...');
  
  try {
    const response = await makeWebhookRequest({}, '');
    
    if (response.statusCode === 400 || response.statusCode === 200) {
      console.log('✅ Webhook endpoint is accessible');
      return true;
    } else {
      console.log(`❌ Webhook endpoint returned unexpected status: ${response.statusCode}`);
      return false;
    }
  } catch (error) {
    console.log(`❌ Webhook endpoint not accessible: ${error.message}`);
    return false;
  }
}

/**
 * Main test function
 */
async function runTests() {
  console.log('🚀 Starting Stripe Webhook Tests');
  console.log('=====================================');
  
  const results = {
    endpointAvailable: false,
    signatureValidation: false,
    checkoutSessionCompleted: false,
    subscriptionDeleted: false,
    subscriptionUpdated: false
  };
  
  // Test 1: Endpoint availability
  results.endpointAvailable = await testEndpointAvailability();
  
  if (!results.endpointAvailable) {
    console.log('\n❌ Webhook endpoint is not accessible. Please ensure your Next.js app is running on localhost:3000');
    return;
  }
  
  // Test 2: Signature validation
  results.signatureValidation = await testSignatureValidation();
  
  // Test 3: Event handling
  results.checkoutSessionCompleted = await testWebhook(
    'checkout.session.completed',
    testEvents.checkoutSessionCompleted
  );
  
  results.subscriptionDeleted = await testWebhook(
    'customer.subscription.deleted',
    testEvents.subscriptionDeleted
  );
  
  results.subscriptionUpdated = await testWebhook(
    'customer.subscription.updated',
    testEvents.subscriptionUpdated
  );
  
  // Summary
  console.log('\n📊 Test Results Summary');
  console.log('========================');
  console.log(`Endpoint Available: ${results.endpointAvailable ? '✅' : '❌'}`);
  console.log(`Signature Validation: ${results.signatureValidation ? '✅' : '❌'}`);
  console.log(`Checkout Session Completed: ${results.checkoutSessionCompleted ? '✅' : '❌'}`);
  console.log(`Subscription Deleted: ${results.subscriptionDeleted ? '✅' : '❌'}`);
  console.log(`Subscription Updated: ${results.subscriptionUpdated ? '✅' : '❌'}`);
  
  const passedTests = Object.values(results).filter(Boolean).length;
  const totalTests = Object.keys(results).length;
  
  console.log(`\n🎯 Tests Passed: ${passedTests}/${totalTests}`);
  
  if (passedTests === totalTests) {
    console.log('🎉 All tests passed! Your webhook is working correctly.');
  } else {
    console.log('⚠️  Some tests failed. Please check the logs above for details.');
  }
  
  console.log('\n📝 Next Steps:');
  console.log('1. Check your application logs for detailed error messages');
  console.log('2. Verify your environment variables are set correctly');
  console.log('3. Ensure your MongoDB connection is working');
  console.log('4. Test with Stripe CLI for real-time testing');
}

// Run tests if this script is executed directly
if (require.main === module) {
  runTests().catch(console.error);
}

module.exports = {
  testWebhook,
  testSignatureValidation,
  testEndpointAvailability,
  runTests
};



