import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IUserMetadata extends Document {
  user_id: string;
  job_title?: string;
  phone_number?: string;
  user_role?: string;
  focus_domains?: string[];
  jurisdictions?: string[];
  created_at: Date;
  updated_at: Date;
}

const UserMetadataSchema = new Schema<IUserMetadata>(
  {
    user_id: { type: String, required: true, unique: true },
    job_title: String,
    phone_number: String,
    user_role: String,
    focus_domains: [String],
    jurisdictions: [String],
    created_at: { type: Date, default: Date.now },
    updated_at: { type: Date, default: Date.now },
  },
  { timestamps: true, collection: 'user_metadata' }
);

export const UserMetadata: Model<IUserMetadata> =
  mongoose.models.UserMetadata || mongoose.model<IUserMetadata>('UserMetadata', UserMetadataSchema);
