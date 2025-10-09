import { NextRequest, NextResponse } from 'next/server';
import { connectToMongoDB } from '@/lib/mongodb';
import { AlertPreference } from '@/models/AlertPreference';
import { Notification } from '@/models/Notification';
import { AIAlertResult } from '@/models/AIAlertResult';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    
    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    await connectToMongoDB();

    // Get AI alert results for the user
    const aiAlertResults = await AIAlertResult.find({ user_id: userId })
      .sort({ updated_at: -1 })
      .limit(10)
      .lean()
      .exec();

    // Get recent notifications for the user
    const notifications = await Notification.find({ 
      user_id: userId,
      isRead: false 
    })
    .sort({ created_at: -1 })
    .limit(5);

    // Transform the AI alert results to match the frontend expectations
    const userAlerts: any[] = [];
    
    if (aiAlertResults && aiAlertResults.length > 0) {
      aiAlertResults.forEach((alert, index) => {
        // Extract topic from regintelx_message or use a default
        const topic = alert.regintelx_message 
          ? alert.regintelx_message.substring(0, 50) + (alert.regintelx_message.length > 50 ? '...' : '')
          : `AI Alert ${index + 1}`;
        
        userAlerts.push({
          topic: topic,
          frequency: alert.alert_frequency || 'Daily',
          nextAlert: getNextAlertTime(alert.alert_frequency || 'Daily'),
          riskLevel: alert.risk_level || 'Medium',
          regintelx_message: alert.regintelx_message,
          documents: alert.documents || [],
          final_words: alert.final_words,
          updated_at: alert.updated_at,
          isNew: index === 0, // Mark the most recent as new
          aiAlertId: alert._id
        });
      });
    }

    // Add recent notifications as alerts
    notifications.forEach(notification => {
      userAlerts.push({
        topic: notification.title,
        frequency: "Real-time",
        nextAlert: "Now",
        notificationId: notification._id,
        category: notification.category,
        isNew: true
      });
    });

    return NextResponse.json({ 
      alerts: userAlerts,
      unreadNotifications: notifications.length,
      aiAlertCount: aiAlertResults.length
    });

  } catch (error) {
    console.error('Error fetching user alerts:', error);
    return NextResponse.json(
      { error: 'Failed to fetch user alerts' },
      { status: 500 }
    );
  }
}

function getNextAlertTime(frequency: string): string {
  const now = new Date();
  
  switch (frequency.toLowerCase()) {
    case 'daily':
      const tomorrow = new Date(now);
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(9, 0, 0, 0);
      return `Tomorrow ${tomorrow.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}`;
    
    case 'weekly':
      const nextWeek = new Date(now);
      nextWeek.setDate(nextWeek.getDate() + 7);
      nextWeek.setHours(14, 0, 0, 0);
      return `Next ${nextWeek.toLocaleDateString('en-US', { weekday: 'long' })} ${nextWeek.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}`;
    
    case 'monthly':
      const nextMonth = new Date(now);
      nextMonth.setMonth(nextMonth.getMonth() + 1);
      nextMonth.setHours(10, 0, 0, 0);
      return `Next month ${nextMonth.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
    
    default:
      return 'Tomorrow 9:00 AM';
  }
}
