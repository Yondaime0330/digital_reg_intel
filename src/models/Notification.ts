import mongoose, { Schema, Document, Model } from 'mongoose';

export interface INotification extends Document {
  user_id: string;
  type: 'regulatory' | 'assessment' | 'scorecard' | 'system';
  title: string;
  description: string;
  isRead: boolean;
  hasAction?: boolean;
  actionText?: string;
  actionCompleted?: boolean;
  category: 'all' | 'ai' | 'finance' | 'crypto' | 'jurisdiction';
  attachment?: {
    name: string;
    size: string;
    type: string;
  };
  created_at: Date;
  updated_at: Date;
}

const NotificationSchema = new Schema<INotification>(
  {
    user_id: { type: String, required: true },
    type: { 
      type: String, 
      required: true, 
      enum: ['regulatory', 'assessment', 'scorecard', 'system'] 
    },
    title: { type: String, required: true },
    description: { type: String, required: true },
    isRead: { type: Boolean, default: false },
    hasAction: { type: Boolean, default: false },
    actionText: String,
    actionCompleted: { type: Boolean, default: false },
    category: { 
      type: String, 
      required: true, 
      enum: ['all', 'ai', 'finance', 'crypto', 'jurisdiction'] 
    },
    attachment: {
      name: String,
      size: String,
      type: String,
    },
    created_at: { type: Date, default: Date.now },
    updated_at: { type: Date, default: Date.now },
  },
  { timestamps: true, collection: 'notifications' }
);

// Indexes for better query performance
NotificationSchema.index({ user_id: 1, isRead: 1 });
NotificationSchema.index({ user_id: 1, created_at: -1 });
NotificationSchema.index({ user_id: 1, category: 1 });

export const Notification: Model<INotification> =
  mongoose.models.Notification ||
  mongoose.model<INotification>('Notification', NotificationSchema);
