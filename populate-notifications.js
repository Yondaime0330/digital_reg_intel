// Simple script to populate notifications database
// Run with: node populate-notifications.js

const { MongoClient } = require('mongodb');

// Mock notification data
const mockNotificationData = [
  {
    user_id: "68db3aaa32989ed02c124a4d",
    type: "regulatory",
    title: "New Assessment is coming, suitable to you filters.",
    description: "Commission Delegated Regulation (EU) 2025/300 of 10 October 2024 supplementing Regulation (EU) 2023/1114 of the European Parliament and of the Council with regard to regulatory technical standards on information to be exchanged between competent authorities",
    isRead: false,
    hasAction: true,
    actionText: "+ Add to Assessment",
    actionCompleted: false,
    category: "jurisdiction",
    created_at: new Date(),
  },
  {
    user_id: "68db3aaa32989ed02c124a4d",
    type: "assessment",
    title: "Compliance Readiness Scorecards is going high reaching to 10+",
    description: "Your compliance readiness score has improved significantly, reaching 10+ points this week. Continue monitoring for sustained growth.",
    isRead: false,
    hasAction: false,
    actionCompleted: false,
    category: "all",
    created_at: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
  },
  {
    user_id: "68db3aaa32989ed02c124a4d",
    type: "regulatory",
    title: "New Assessment is coming, suitable to you filters.",
    description: "Compare the regulatory risk in the U.S. vs EU for token issuers.",
    isRead: false,
    hasAction: true,
    actionText: "+ Add to Assessment",
    actionCompleted: false,
    category: "crypto",
    created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
  },
  {
    user_id: "68db3aaa32989ed02c124a4d",
    type: "regulatory",
    title: "New Assessment is coming, suitable to you filters.",
    description: "EY_review.pdf 2mb",
    isRead: false,
    hasAction: false,
    actionCompleted: false,
    category: "finance",
    attachment: {
      name: "EY_review.pdf",
      size: "2mb",
      type: "application/pdf"
    },
    created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
  },
  {
    user_id: "68db3aaa32989ed02c124a4d",
    type: "regulatory",
    title: "New Assessment is coming, suitable to you filters.",
    description: "Compare the regulatory risk in the U.S. vs EU for token issuers.",
    isRead: false,
    hasAction: true,
    actionText: "+ Add to Assessment",
    actionCompleted: false,
    category: "jurisdiction",
    created_at: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000), // 4 days ago
  },
  // Add more notifications here...
  {
    user_id: "68db3aaa32989ed02c124a4d",
    type: "scorecard",
    title: "Weekly Compliance Score: 85/100",
    description: "Your weekly compliance score has improved by 5 points. Focus areas: Data protection (90%), AML compliance (80%), and reporting accuracy (85%).",
    isRead: false,
    hasAction: true,
    actionText: "View Scorecard",
    actionCompleted: false,
    category: "all",
    created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
  },
  {
    user_id: "68db3aaa32989ed02c124a4d",
    type: "system",
    title: "System Maintenance Scheduled",
    description: "Scheduled maintenance will occur on Sunday, 2:00 AM - 4:00 AM UTC. Some features may be temporarily unavailable.",
    isRead: false,
    hasAction: false,
    actionCompleted: false,
    category: "all",
    created_at: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
  },
  {
    user_id: "68db3aaa32989ed02c124a4d",
    type: "regulatory",
    title: "EU MiCA Regulation Update",
    description: "The European Union's Markets in Crypto-Assets (MiCA) regulation introduces new requirements for crypto asset service providers.",
    isRead: true,
    hasAction: true,
    actionText: "Review Requirements",
    actionCompleted: false,
    category: "crypto",
    created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
  }
];

async function populateNotifications() {
  const uri = 'mongodb+srv://jamesunicorn46:V6vDTrjgl04mzfi1@regintelx.vhaehff.mongodb.net/regulatory_intel';
  const client = new MongoClient(uri);
  
  try {
    await client.connect();
    console.log('Connected to MongoDB');
    
    const db = client.db();
    const collection = db.collection('notifications');
    
    // Clear existing notifications
    await collection.deleteMany({});
    console.log('Cleared existing notifications');
    
    // Insert mock data
    const result = await collection.insertMany(mockNotificationData);
    console.log(`Successfully inserted ${result.insertedCount} notifications`);
    
  } catch (error) {
    console.error('Error populating notifications:', error);
  } finally {
    await client.close();
  }
}

// Run the population script
populateNotifications();
