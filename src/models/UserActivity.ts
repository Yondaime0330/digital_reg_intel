import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IUserActivity extends Document {
  user_id: string;
  action_type: 'scorecard' | 'chat' | 'settings' | 'login' | 'notification' | 'regmonitor' | 'regintelx';
  action_description: string;
  metadata?: any;
  created_at: Date;
}

const UserActivitySchema = new Schema<IUserActivity>(
  {
    user_id: { type: String, required: true },
    action_type: { 
      type: String, 
      required: true, 
      enum: ['scorecard', 'chat', 'settings', 'login', 'notification', 'regmonitor', 'regintelx'] 
    },
    action_description: { type: String, required: true },
    metadata: {
      type: Schema.Types.Mixed,
      default: {}
    },
    created_at: { type: Date, default: Date.now },
  },
  { timestamps: false, collection: 'user_activities' }
);

// Indexes for better query performance
UserActivitySchema.index({ user_id: 1, created_at: -1 });
UserActivitySchema.index({ user_id: 1, action_type: 1 });
UserActivitySchema.index({ created_at: -1 });

export const UserActivity: Model<IUserActivity> =
  mongoose.models.UserActivity || mongoose.model<IUserActivity>('UserActivity', UserActivitySchema);
