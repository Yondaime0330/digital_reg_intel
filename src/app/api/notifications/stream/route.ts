import { NextRequest } from 'next/server';
import { connectToMongoDB } from '@/lib/mongodb';
import { Notification } from '@/models/Notification';

export const dynamic = 'force-dynamic';

// GET /api/notifications/stream - Server-Sent Events for real-time notifications
export async function GET(request: NextRequest) {
  try {
    await connectToMongoDB();

    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return new Response('User ID is required', { status: 400 });
    }

    // Create a readable stream for Server-Sent Events
    const stream = new ReadableStream({
      start(controller) {
        // Send initial connection message
        const data = `data: ${JSON.stringify({ type: 'connected', message: 'Connected to notification stream' })}\n\n`;
        controller.enqueue(new TextEncoder().encode(data));

        // Set up interval to check for new notifications
        const checkInterval = setInterval(async () => {
          try {
            // Get unread notifications count
            const unreadCount = await Notification.countDocuments({
              user_id: userId,
              isRead: false
            });

            // Get latest notification
            const latestNotification = await Notification.findOne({
              user_id: userId
            }).sort({ created_at: -1 }).lean();

            if (latestNotification) {
              const data = `data: ${JSON.stringify({
                type: 'notification_update',
                unreadCount,
                latestNotification: {
                  id: latestNotification._id.toString(),
                  type: latestNotification.type,
                  title: latestNotification.title,
                  description: latestNotification.description,
                  timestamp: formatTimestamp(latestNotification.created_at),
                  isRead: latestNotification.isRead,
                  hasAction: latestNotification.hasAction,
                  actionText: latestNotification.actionText,
                  actionCompleted: latestNotification.actionCompleted,
                  category: latestNotification.category,
                  attachment: latestNotification.attachment
                }
              })}\n\n`;
              controller.enqueue(new TextEncoder().encode(data));
            }
          } catch (error) {
            console.error('Error in notification stream:', error);
          }
        }, 10 * 60 * 1000); // Check every 10 minutes

        // Clean up interval when connection is closed
        request.signal.addEventListener('abort', () => {
          clearInterval(checkInterval);
          controller.close();
        });
      }
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Cache-Control',
      },
    });

  } catch (error) {
    console.error('Error setting up notification stream:', error);
    return new Response('Internal server error', { status: 500 });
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
