// Test script for assessment preferences API
const testAssessmentPreferences = async () => {
  const baseUrl = 'http://localhost:3000';
  
  // Test data
  const testUserId = 'test-user-123';
  const testCompanyId = 'test-company-123';
  const testPreferences = {
    industry_focus: ['AI', 'Blockchain'],
    jurisdictions: ['US', 'EU'],
    digital_assets: true,
    customer_financial_data: false,
    institutional_investors: true,
    trained_AI_models: false,
    custodial_services_or_crypto_wallets: true,
    decentralized_governance: false,
    financial_regulator: true,
    compliance_audits: false,
  };

  try {
    console.log('🧪 Testing Assessment Preferences API...\n');

    // Test 1: Save preferences
    console.log('1. Testing POST /api/assessment-preferences (save preferences)');
    const saveResponse = await fetch(`${baseUrl}/api/assessment-preferences`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        userId: testUserId,
        companyId: testCompanyId,
        preferences: testPreferences,
      }),
    });

    if (saveResponse.ok) {
      const saveData = await saveResponse.json();
      console.log('✅ Save successful:', saveData.message);
    } else {
      const errorData = await saveResponse.json();
      console.log('❌ Save failed:', errorData.error);
    }

    // Test 2: Retrieve preferences
    console.log('\n2. Testing GET /api/assessment-preferences (retrieve preferences)');
    const getResponse = await fetch(`${baseUrl}/api/assessment-preferences?userId=${testUserId}`);

    if (getResponse.ok) {
      const getData = await getResponse.json();
      console.log('✅ Retrieve successful');
      console.log('📊 Retrieved preferences:', JSON.stringify(getData.preferences, null, 2));
    } else {
      const errorData = await getResponse.json();
      console.log('❌ Retrieve failed:', errorData.error);
    }

    // Test 3: Test with non-existent user
    console.log('\n3. Testing GET /api/assessment-preferences (non-existent user)');
    const nonExistentResponse = await fetch(`${baseUrl}/api/assessment-preferences?userId=non-existent-user`);

    if (nonExistentResponse.ok) {
      const nonExistentData = await nonExistentResponse.json();
      console.log('✅ Non-existent user handled correctly');
      console.log('📊 Response:', JSON.stringify(nonExistentData, null, 2));
    } else {
      const errorData = await nonExistentResponse.json();
      console.log('❌ Non-existent user test failed:', errorData.error);
    }

  } catch (error) {
    console.error('❌ Test failed with error:', error.message);
  }
};

// Run the test
testAssessmentPreferences();
