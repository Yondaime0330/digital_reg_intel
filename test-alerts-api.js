// Simple test script to verify the alerts API endpoints
const testUserId = 'test-user-123';

async function testUserAlertsAPI() {
  try {
    console.log('Testing User Alerts API...');
    
    const response = await fetch(`http://localhost:3000/api/dashboard/user-alerts?userId=${testUserId}`);
    const data = await response.json();
    
    console.log('User Alerts Response:', JSON.stringify(data, null, 2));
    
    if (response.ok) {
      console.log('✅ User Alerts API working correctly');
    } else {
      console.log('❌ User Alerts API failed:', data.error);
    }
  } catch (error) {
    console.error('❌ Error testing User Alerts API:', error);
  }
}

async function testAlertPreferencesAPI() {
  try {
    console.log('Testing Alert Preferences API...');
    
    // Test GET
    const getResponse = await fetch(`http://localhost:3000/api/dashboard/alert-preferences?userId=${testUserId}`);
    const getData = await getResponse.json();
    
    console.log('Alert Preferences GET Response:', JSON.stringify(getData, null, 2));
    
    if (getResponse.ok) {
      console.log('✅ Alert Preferences GET API working correctly');
    } else {
      console.log('❌ Alert Preferences GET API failed:', getData.error);
    }
    
    // Test POST
    const postResponse = await fetch(`http://localhost:3000/api/dashboard/alert-preferences`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        userId: testUserId,
        preferences: {
          risk_level: 'High',
          alert_frequency: 'Daily',
          preferred_agencies: ['SEC', 'FCA'],
          preferred_jurisdictions: ['US', 'EU'],
          preferred_domains: ['Crypto', 'AI']
        }
      })
    });
    
    const postData = await postResponse.json();
    console.log('Alert Preferences POST Response:', JSON.stringify(postData, null, 2));
    
    if (postResponse.ok) {
      console.log('✅ Alert Preferences POST API working correctly');
    } else {
      console.log('❌ Alert Preferences POST API failed:', postData.error);
    }
    
  } catch (error) {
    console.error('❌ Error testing Alert Preferences API:', error);
  }
}

// Run tests
async function runTests() {
  console.log('🚀 Starting API Tests...\n');
  
  await testUserAlertsAPI();
  console.log('\n');
  await testAlertPreferencesAPI();
  
  console.log('\n✨ Tests completed!');
}

// Only run if this file is executed directly
if (typeof window === 'undefined') {
  runTests();
} else {
  // Browser environment - export functions for manual testing
  window.testUserAlertsAPI = testUserAlertsAPI;
  window.testAlertPreferencesAPI = testAlertPreferencesAPI;
  window.runTests = runTests;
}
