import { NextRequest, NextResponse } from 'next/server';
import { connectToMongoDB } from '@/lib/mongodb';
import { Notification } from '@/models/Notification';

export const dynamic = 'force-dynamic';

// POST /api/notifications/populate-sample - Create sample notifications for testing
export async function POST(request: NextRequest) {
  try {
    await connectToMongoDB();

    const body = await request.json();
    const { userId, count = 10 } = body;

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    // Clear existing notifications for this user
    await Notification.deleteMany({ user_id: userId });

    // Sample notification data
    const sampleNotifications = [
      {
        user_id: userId,
        type: 'regulatory',
        title: 'New Regulatory Update: EU Digital Services Act',
        description: 'The European Union has published new guidelines for digital service providers under the Digital Services Act. This affects all companies providing digital services in the EU market.',
        category: 'jurisdiction',
        hasAction: true,
        actionText: 'Add to Assessment',
        isRead: false
      },
      {
        user_id: userId,
        type: 'assessment',
        title: 'Compliance Assessment Required',
        description: 'Your quarterly compliance assessment is due. Please review the latest regulatory changes and update your compliance framework accordingly.',
        category: 'finance',
        hasAction: true,
        actionText: 'Start Assessment',
        isRead: false
      },
      {
        user_id: userId,
        type: 'scorecard',
        title: 'Compliance Scorecard Update',
        description: 'Your compliance readiness score has improved to 85%. Review the detailed breakdown to identify areas for further improvement.',
        category: 'all',
        isRead: true
      },
      {
        user_id: userId,
        type: 'regulatory',
        title: 'Crypto Regulation Update: MiCA Framework',
        description: 'New Markets in Crypto-Assets (MiCA) regulation has been finalized. Review the requirements for crypto asset service providers.',
        category: 'crypto',
        hasAction: true,
        actionText: 'Review Requirements',
        isRead: false,
        attachment: {
          name: 'MiCA_Framework_2024.pdf',
          size: '2.3MB',
          type: 'pdf'
        }
      },
      {
        user_id: userId,
        type: 'system',
        title: 'AI Model Update Available',
        description: 'A new version of the regulatory AI model is available with improved accuracy for financial regulations.',
        category: 'ai',
        hasAction: true,
        actionText: 'Update Model',
        isRead: false
      },
      {
        user_id: userId,
        type: 'assessment',
        title: 'Risk Assessment Completed',
        description: 'Your automated risk assessment has been completed. No high-risk issues were identified in your current operations.',
        category: 'finance',
        isRead: true,
        hasAction: true,
        actionText: 'View Report',
        actionCompleted: true
      },
      {
        user_id: userId,
        type: 'regulatory',
        title: 'GDPR Compliance Reminder',
        description: 'Annual GDPR compliance review is due in 30 days. Ensure all data processing activities are properly documented.',
        category: 'jurisdiction',
        hasAction: true,
        actionText: 'Start Review',
        isRead: false
      },
      {
        user_id: userId,
        type: 'scorecard',
        title: 'Industry Benchmark Update',
        description: 'Your compliance score is above industry average (78%). Continue monitoring regulatory changes to maintain this position.',
        category: 'all',
        isRead: true
      },
      {
        user_id: userId,
        type: 'assessment',
        title: 'Regulatory Change Impact Analysis',
        description: 'New banking regulations may impact your current compliance framework. Review the impact assessment and update your procedures.',
        category: 'finance',
        hasAction: true,
        actionText: 'Review Impact',
        isRead: false
      },
      {
        user_id: userId,
        type: 'system',
        title: 'Scheduled Maintenance',
        description: 'System maintenance is scheduled for this weekend. All services will be temporarily unavailable.',
        category: 'all',
        isRead: true
      }
    ];

    // Create notifications
    const createdNotifications = await Notification.insertMany(sampleNotifications.slice(0, count));

    return NextResponse.json({
      success: true,
      message: `Created ${createdNotifications.length} sample notifications`,
      count: createdNotifications.length
    });

  } catch (error) {
    console.error('Error creating sample notifications:', error);
    return NextResponse.json(
      { error: 'Failed to create sample notifications' },
      { status: 500 }
    );
  }
}
