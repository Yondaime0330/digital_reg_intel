import { NextRequest, NextResponse } from 'next/server';
import { connectToMongoDB } from '@/lib/mongodb';
import { Notification } from '@/models/Notification';

export const dynamic = 'force-dynamic';

// GET /api/notifications - Fetch notifications with filtering and pagination
export async function GET(request: NextRequest) {
  try {
    await connectToMongoDB();

    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const category = searchParams.get('category') || 'all';
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const isRead = searchParams.get('isRead');

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    // Build query
    const query: any = { user_id: userId };
    
    if (category !== 'all') {
      query.category = category;
    }
    
    if (isRead !== null && isRead !== undefined) {
      query.isRead = isRead === 'true';
    }

    // Calculate pagination
    const skip = (page - 1) * limit;

    // Get notifications with pagination
    const notifications = await Notification.find(query)
      .sort({ created_at: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    // Get total count for pagination
    const totalCount = await Notification.countDocuments(query);
    const totalPages = Math.ceil(totalCount / limit);

    // Format notifications for frontend
    const formattedNotifications = notifications.map(notification => ({
      id: notification._id.toString(),
      type: notification.type,
      title: notification.title,
      description: notification.description,
      timestamp: formatTimestamp(notification.created_at),
      isRead: notification.isRead,
      hasAction: notification.hasAction,
      actionText: notification.actionText,
      actionCompleted: notification.actionCompleted,
      category: notification.category,
      attachment: notification.attachment,
      created_at: notification.created_at,
      updated_at: notification.updated_at
    }));

    return NextResponse.json({
      success: true,
      notifications: formattedNotifications,
      pagination: {
        currentPage: page,
        totalPages,
        totalCount,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1
      }
    });

  } catch (error) {
    console.error('Error fetching notifications:', error);
    return NextResponse.json(
      { error: 'Failed to fetch notifications' },
      { status: 500 }
    );
  }
}

// POST /api/notifications - Create a new notification
export async function POST(request: NextRequest) {
  try {
    await connectToMongoDB();

    const body = await request.json();
    const { user_id, type, title, description, category, hasAction, actionText, attachment } = body;

    if (!user_id || !type || !title || !category) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const notification = new Notification({
      user_id,
      type,
      title,
      description: description || '',
      category,
      hasAction: hasAction || false,
      actionText: actionText || '',
      actionCompleted: false,
      attachment: attachment || null,
      isRead: false
    });

    await notification.save();

    return NextResponse.json({
      success: true,
      notification: {
        id: notification._id.toString(),
        type: notification.type,
        title: notification.title,
        description: notification.description,
        timestamp: formatTimestamp(notification.created_at),
        isRead: notification.isRead,
        hasAction: notification.hasAction,
        actionText: notification.actionText,
        actionCompleted: notification.actionCompleted,
        category: notification.category,
        attachment: notification.attachment
      }
    }, { status: 201 });

  } catch (error) {
    console.error('Error creating notification:', error);
    return NextResponse.json(
      { error: 'Failed to create notification' },
      { status: 500 }
    );
  }
}

// Helper function to format timestamp
function formatTimestamp(date: Date): string {
  const now = new Date();
  const diffInMs = now.getTime() - date.getTime();
  const diffInHours = diffInMs / (1000 * 60 * 60);
  const diffInDays = diffInHours / 24;

  if (diffInHours < 1) {
    const minutes = Math.floor(diffInMs / (1000 * 60));
    return minutes <= 1 ? 'Just now' : `${minutes} minutes ago`;
  } else if (diffInHours < 24) {
    const hours = Math.floor(diffInHours);
    return hours === 1 ? '1 hour ago' : `${hours} hours ago`;
  } else if (diffInDays < 7) {
    const days = Math.floor(diffInDays);
    if (days === 1) {
      return 'Yesterday';
    } else if (days === 2) {
      return '2 days ago';
    } else {
      return `${days} days ago`;
    }
  } else {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  }
}
