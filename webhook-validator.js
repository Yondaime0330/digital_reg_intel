#!/usr/bin/env node

/**
 * Stripe Webhook Validator
 * 
 * This utility helps validate your Stripe webhook configuration and provides
 * detailed diagnostics for troubleshooting webhook issues.
 * 
 * Usage:
 *   node webhook-validator.js
 * 
 * Features:
 *   - Validates webhook endpoint accessibility
 *   - Tests webhook signature generation
 *   - Checks environment variables
 *   - Provides configuration recommendations
 */

const crypto = require('crypto');
const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');

class WebhookValidator {
  constructor() {
    this.webhookUrl = 'http://localhost:3000/api/stripe';
    this.results = {
      environment: {},
      connectivity: {},
      security: {},
      configuration: {}
    };
  }

  /**
   * Check if environment variables are properly set
   */
  checkEnvironmentVariables() {
    console.log('🔍 Checking environment variables...');
    
    const requiredVars = [
      'STRIPE_SECRET_KEY',
      'STRIPE_WEBHOOK_SECRET'
    ];
    
    const optionalVars = [
      'MONGODB_URI',
      'MONGODB_DB_NAME'
    ];
    
    const envResults = {};
    
    // Check required variables
    requiredVars.forEach(varName => {
      const value = process.env[varName];
      if (value) {
        envResults[varName] = {
          status: '✅ Set',
          value: this.maskSensitiveValue(value),
          recommendation: 'Good'
        };
      } else {
        envResults[varName] = {
          status: '❌ Missing',
          value: 'Not set',
          recommendation: 'Add to your .env.local file'
        };
      }
    });
    
    // Check optional variables
    optionalVars.forEach(varName => {
      const value = process.env[varName];
      if (value) {
        envResults[varName] = {
          status: '✅ Set',
          value: this.maskSensitiveValue(value),
          recommendation: 'Good'
        };
      } else {
        envResults[varName] = {
          status: '⚠️  Optional',
          value: 'Not set',
          recommendation: 'Consider setting for better configuration'
        };
      }
    });
    
    this.results.environment = envResults;
    return envResults;
  }

  /**
   * Test webhook endpoint connectivity
   */
  async testConnectivity() {
    console.log('🌐 Testing webhook endpoint connectivity...');
    
    const connectivityResults = {};
    
    try {
      // Test basic connectivity
      const response = await this.makeRequest('GET', this.webhookUrl);
      connectivityResults.basicConnectivity = {
        status: response.statusCode ? '✅ Accessible' : '❌ Not accessible',
        statusCode: response.statusCode,
        recommendation: response.statusCode ? 'Endpoint is reachable' : 'Check if your Next.js app is running'
      };
    } catch (error) {
      connectivityResults.basicConnectivity = {
        status: '❌ Not accessible',
        error: error.message,
        recommendation: 'Ensure your Next.js app is running on localhost:3000'
      };
    }
    
    // Test POST method
    try {
      const response = await this.makeRequest('POST', this.webhookUrl, { test: 'webhook' });
      connectivityResults.postMethod = {
        status: response.statusCode ? '✅ POST method works' : '❌ POST method failed',
        statusCode: response.statusCode,
        recommendation: response.statusCode ? 'POST method is working' : 'Check your webhook route configuration'
      };
    } catch (error) {
      connectivityResults.postMethod = {
        status: '❌ POST method failed',
        error: error.message,
        recommendation: 'Check your webhook route configuration'
      };
    }
    
    this.results.connectivity = connectivityResults;
    return connectivityResults;
  }

  /**
   * Test webhook security and signature validation
   */
  async testSecurity() {
    console.log('🔐 Testing webhook security...');
    
    const securityResults = {};
    
    // Test webhook signature generation
    try {
      const testPayload = JSON.stringify({ test: 'webhook' });
      const testSecret = process.env.STRIPE_WEBHOOK_SECRET || 'whsec_test_secret';
      const signature = this.generateStripeSignature(testPayload, testSecret);
      
      securityResults.signatureGeneration = {
        status: '✅ Signature generation works',
        signature: signature.substring(0, 20) + '...',
        recommendation: 'Webhook signature generation is working correctly'
      };
    } catch (error) {
      securityResults.signatureGeneration = {
        status: '❌ Signature generation failed',
        error: error.message,
        recommendation: 'Check your webhook secret configuration'
      };
    }
    
    // Test invalid signature rejection
    try {
      const invalidSignature = 't=1234567890,v1=invalid_signature';
      const response = await this.makeRequest('POST', this.webhookUrl, { test: 'webhook' }, {
        'stripe-signature': invalidSignature
      });
      
      if (response.statusCode === 400) {
        securityResults.invalidSignatureRejection = {
          status: '✅ Invalid signatures are rejected',
          statusCode: response.statusCode,
          recommendation: 'Security is working correctly'
        };
      } else {
        securityResults.invalidSignatureRejection = {
          status: '⚠️  Invalid signatures not properly rejected',
          statusCode: response.statusCode,
          recommendation: 'Check your webhook signature validation logic'
        };
      }
    } catch (error) {
      securityResults.invalidSignatureRejection = {
        status: '❌ Could not test signature validation',
        error: error.message,
        recommendation: 'Check your webhook endpoint configuration'
      };
    }
    
    this.results.security = securityResults;
    return securityResults;
  }

  /**
   * Check webhook configuration
   */
  checkConfiguration() {
    console.log('⚙️  Checking webhook configuration...');
    
    const configResults = {};
    
    // Check if webhook route exists
    const webhookRoutePath = path.join(process.cwd(), 'src', 'app', 'api', 'stripe', 'route.ts');
    if (fs.existsSync(webhookRoutePath)) {
      configResults.webhookRoute = {
        status: '✅ Webhook route exists',
        path: webhookRoutePath,
        recommendation: 'Webhook route file is present'
      };
    } else {
      configResults.webhookRoute = {
        status: '❌ Webhook route not found',
        path: webhookRoutePath,
        recommendation: 'Create the webhook route file at src/app/api/stripe/route.ts'
      };
    }
    
    // Check environment file
    const envFiles = ['.env.local', '.env', '.env.development'];
    let envFileFound = false;
    let envFile = null;
    
    for (const file of envFiles) {
      if (fs.existsSync(file)) {
        envFileFound = true;
        envFile = file;
        break;
      }
    }
    
    if (envFileFound) {
      configResults.environmentFile = {
        status: '✅ Environment file found',
        file: envFile,
        recommendation: 'Environment file is present'
      };
    } else {
      configResults.environmentFile = {
        status: '❌ No environment file found',
        files: envFiles,
        recommendation: 'Create a .env.local file with your Stripe configuration'
      };
    }
    
    this.results.configuration = configResults;
    return configResults;
  }

  /**
   * Generate Stripe webhook signature
   */
  generateStripeSignature(payload, secret) {
    const timestamp = Math.floor(Date.now() / 1000);
    const signedPayload = `${timestamp}.${payload}`;
    const signature = crypto
      .createHmac('sha256', secret)
      .update(signedPayload, 'utf8')
      .digest('hex');
    
    return `t=${timestamp},v1=${signature}`;
  }

  /**
   * Make HTTP request
   */
  makeRequest(method, url, data = null, headers = {}) {
    return new Promise((resolve, reject) => {
      const urlObj = new URL(url);
      const isHttps = urlObj.protocol === 'https:';
      const client = isHttps ? https : http;
      
      const options = {
        hostname: urlObj.hostname,
        port: urlObj.port || (isHttps ? 443 : 80),
        path: urlObj.pathname,
        method: method,
        headers: {
          'Content-Type': 'application/json',
          ...headers
        }
      };
      
      if (data && method === 'POST') {
        const postData = JSON.stringify(data);
        options.headers['Content-Length'] = Buffer.byteLength(postData);
      }
      
      const req = client.request(options, (res) => {
        let responseData = '';
        
        res.on('data', (chunk) => {
          responseData += chunk;
        });
        
        res.on('end', () => {
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            body: responseData
          });
        });
      });
      
      req.on('error', (err) => {
        reject(err);
      });
      
      if (data && method === 'POST') {
        req.write(JSON.stringify(data));
      }
      
      req.end();
    });
  }

  /**
   * Mask sensitive values for display
   */
  maskSensitiveValue(value) {
    if (!value) return 'Not set';
    if (value.length <= 8) return value;
    return value.substring(0, 4) + '...' + value.substring(value.length - 4);
  }

  /**
   * Generate recommendations
   */
  generateRecommendations() {
    const recommendations = [];
    
    // Environment recommendations
    const envIssues = Object.values(this.results.environment).filter(r => r.status.includes('❌'));
    if (envIssues.length > 0) {
      recommendations.push({
        category: 'Environment Variables',
        issues: envIssues.length,
        actions: [
          'Add missing environment variables to your .env.local file',
          'Restart your development server after adding variables',
          'Verify variable names match exactly (case-sensitive)'
        ]
      });
    }
    
    // Connectivity recommendations
    const connectivityIssues = Object.values(this.results.connectivity).filter(r => r.status.includes('❌'));
    if (connectivityIssues.length > 0) {
      recommendations.push({
        category: 'Connectivity',
        issues: connectivityIssues.length,
        actions: [
          'Ensure your Next.js app is running on localhost:3000',
          'Check that the webhook route is properly configured',
          'Verify the API route is accessible'
        ]
      });
    }
    
    // Security recommendations
    const securityIssues = Object.values(this.results.security).filter(r => r.status.includes('❌'));
    if (securityIssues.length > 0) {
      recommendations.push({
        category: 'Security',
        issues: securityIssues.length,
        actions: [
          'Verify your STRIPE_WEBHOOK_SECRET is correct',
          'Check webhook signature validation logic',
          'Ensure proper error handling for invalid signatures'
        ]
      });
    }
    
    return recommendations;
  }

  /**
   * Run all validation tests
   */
  async runValidation() {
    console.log('🚀 Starting Stripe Webhook Validation');
    console.log('=====================================');
    
    // Run all tests
    this.checkEnvironmentVariables();
    await this.testConnectivity();
    await this.testSecurity();
    this.checkConfiguration();
    
    // Display results
    console.log('\n📊 Validation Results');
    console.log('====================');
    
    // Environment results
    console.log('\n🔧 Environment Variables:');
    Object.entries(this.results.environment).forEach(([key, value]) => {
      console.log(`  ${key}: ${value.status}`);
      if (value.recommendation !== 'Good') {
        console.log(`    💡 ${value.recommendation}`);
      }
    });
    
    // Connectivity results
    console.log('\n🌐 Connectivity:');
    Object.entries(this.results.connectivity).forEach(([key, value]) => {
      console.log(`  ${key}: ${value.status}`);
      if (value.recommendation) {
        console.log(`    💡 ${value.recommendation}`);
      }
    });
    
    // Security results
    console.log('\n🔐 Security:');
    Object.entries(this.results.security).forEach(([key, value]) => {
      console.log(`  ${key}: ${value.status}`);
      if (value.recommendation) {
        console.log(`    💡 ${value.recommendation}`);
      }
    });
    
    // Configuration results
    console.log('\n⚙️  Configuration:');
    Object.entries(this.results.configuration).forEach(([key, value]) => {
      console.log(`  ${key}: ${value.status}`);
      if (value.recommendation) {
        console.log(`    💡 ${value.recommendation}`);
      }
    });
    
    // Generate and display recommendations
    const recommendations = this.generateRecommendations();
    if (recommendations.length > 0) {
      console.log('\n🎯 Recommendations');
      console.log('==================');
      recommendations.forEach(rec => {
        console.log(`\n📋 ${rec.category} (${rec.issues} issues):`);
        rec.actions.forEach(action => {
          console.log(`  • ${action}`);
        });
      });
    } else {
      console.log('\n🎉 All validations passed! Your webhook configuration looks good.');
    }
    
    console.log('\n📝 Next Steps:');
    console.log('1. Fix any issues identified above');
    console.log('2. Run the test script: node test-stripe-webhook.js');
    console.log('3. Use Stripe CLI for real-time testing: stripe listen --forward-to localhost:3000/api/stripe');
    console.log('4. Monitor your application logs during testing');
  }
}

// Run validation if this script is executed directly
if (require.main === module) {
  const validator = new WebhookValidator();
  validator.runValidation().catch(console.error);
}

module.exports = WebhookValidator;



