import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IMessage extends Document {
  session_id: string;
  user_id: string;
  role: 'ai' | 'user';
  content: string;
  tldr?: string | null;
  metadata?: any;
  created_at: Date;
}

const MessageSchema = new Schema<IMessage>(
  {
    session_id: { type: String, required: true },
    user_id: { type: String, required: true },
    role: { type: String, required: true, enum: ['ai', 'user'] },
    content: { type: String, required: true },
    tldr: { type: String, default: null },
    metadata: Schema.Types.Mixed,
    created_at: { type: Date, default: Date.now },
  },
  { timestamps: true, collection: 'messages' }
);

// Indexes
MessageSchema.index({ session_id: 1, created_at: 1 });
MessageSchema.index({ user_id: 1 });

export const Message: Model<IMessage> =
  mongoose.models.Message || mongoose.model<IMessage>('Message', MessageSchema);
