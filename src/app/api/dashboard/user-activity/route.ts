import { NextRequest, NextResponse } from 'next/server';
import { connectToMongoDB } from '@/lib/mongodb';
import { UserActivity, Scorecard, Message, Notification } from '@/models';

// Force dynamic rendering to prevent static generation errors
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    await connectToMongoDB();

    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const limit = parseInt(searchParams.get('limit') || '5');

    if (!userId) {
      return NextResponse.json({ error: 'User ID required' }, { status: 400 });
    }

    // Get recent activities from UserActivity collection
    const activities = await UserActivity.find({ user_id: userId })
      .sort({ created_at: -1 })
      .limit(limit)
      .lean()
      .exec();
    
    console.log('Retrieved activities:', activities);
    console.log('First activity metadata:', activities[0]?.metadata);

    // Transform activities for frontend
    const transformedActivities = activities.map((activity: any) => ({
      action: activity.action_description,
      timestamp: formatTimestamp(activity.created_at),
      link: activity.metadata?.link || getActivityLink(activity.action_type, activity.metadata),
      type: activity.action_type,
      title: activity.metadata?.title || activity.action_description,
      id: activity.metadata?.scorecard_id || activity.metadata?.session_id || activity.metadata?.regulation_id || activity._id,
      metadata: activity.metadata
    }));

    return NextResponse.json({
      activities: transformedActivities,
      total: activities.length
    });

  } catch (error) {
    console.error('Error fetching user activity:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

function formatTimestamp(date: Date | string): string {
  const now = new Date();
  const activityDate = new Date(date);
  const diffInHours = Math.floor((now.getTime() - activityDate.getTime()) / (1000 * 60 * 60));
  const diffInDays = Math.floor(diffInHours / 24);

  if (diffInHours < 1) {
    return 'Just now';
  } else if (diffInHours < 24) {
    return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`;
  } else if (diffInDays < 7) {
    return `${diffInDays} day${diffInDays > 1 ? 's' : ''} ago`;
  } else {
    return activityDate.toLocaleDateString();
  }
}

function getActivityLink(actionType: string, metadata: any): string {
  console.log(metadata)
  switch (actionType) {
    case 'scorecard':
      return metadata?.scorecard_id ? `/scorecard/details?id=${metadata.scorecard_id}` : '/scorecard';
    case 'chat':
    case 'regintelx':
      return metadata?.session_id ? `/regintelx?session=${metadata.session_id}` : '/regintelx';
    case 'regmonitor':
      return metadata?.regulation_id ? `/regmonitor/details?id=${metadata.regulation_id}` : '/regmonitor';
    case 'settings':
      return '/profile-settings';
    case 'notification':
      return '/notifications';
    case 'login':
      return '/dashboard';
    default:
      return '/dashboard';
  }
}
