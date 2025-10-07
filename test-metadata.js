// Test script to verify metadata saving in UserActivity
const mongoose = require('mongoose');

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/digital_reg_intel_demo');
    console.log('Connected to MongoDB');
  } catch (error) {
    console.error('MongoDB connection error:', error);
  }
};

// Test metadata saving
const testMetadataSaving = async () => {
  try {
    await connectDB();
    
    // Create a test activity with metadata
    const testActivity = {
      user_id: 'test-user-123',
      action_type: 'scorecard',
      action_description: 'Test scorecard creation',
      metadata: {
        scorecard_id: 'test-scorecard-123',
        title: 'Test Scorecard for Acme Corp (8/10)',
        link: '/scorecard/details?id=test-scorecard-123',
        compliance_score: 8,
        risk_level: 'medium',
        action: 'create'
      },
      created_at: new Date()
    };
    
    // Import the UserActivity model
    const { UserActivity } = require('./src/models/UserActivity.ts');
    
    // Create and save the activity
    const newActivity = new UserActivity(testActivity);
    const savedActivity = await newActivity.save();
    
    console.log('Test activity saved:', savedActivity);
    console.log('Metadata saved:', savedActivity.metadata);
    
    // Retrieve and verify
    const retrievedActivity = await UserActivity.findById(savedActivity._id);
    console.log('Retrieved activity:', retrievedActivity);
    console.log('Retrieved metadata:', retrievedActivity.metadata);
    
    // Clean up
    await UserActivity.findByIdAndDelete(savedActivity._id);
    console.log('Test activity cleaned up');
    
  } catch (error) {
    console.error('Test failed:', error);
  } finally {
    await mongoose.disconnect();
  }
};

// Run the test
testMetadataSaving();
