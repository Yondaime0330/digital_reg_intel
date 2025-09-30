import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ISession extends Document {
  session_id: string; // UUID from frontend
  user_id: string;
  title?: string;
  created_at: Date;
  updated_at?: Date;
}

const SessionSchema = new Schema<ISession>(
  {
    session_id: { type: String, required: true, unique: true }, // UUID from frontend
    user_id: { type: String, required: true },
    title: String,
    created_at: { type: Date, default: Date.now },
    updated_at: Date,
  },
  { timestamps: true, collection: 'sessions' }
);

// Indexes
SessionSchema.index({ user_id: 1, created_at: -1 });
// session_id index is automatically created by unique: true constraint

export const Session: Model<ISession> =
  mongoose.models.Session || mongoose.model<ISession>('Session', SessionSchema);
