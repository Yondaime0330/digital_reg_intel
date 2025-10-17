import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IUser extends Document {
  email: string;
  username?: string;
  password?: string; // For custom auth, if needed
  role: 'admin' | 'user'; // System role for access control
  has_paid: boolean;
  twofa_enabled: boolean;
  twofa_secret?: string;
  stripe_customer_id?: string;
  stripe_subscription_id?: string;
  stripe_payment_method?: string;
  profile_image?: string; // GridFS file ID for profile image
  is_suspended: boolean;
  suspended_at?: Date;
  suspended_reason?: string;
  expiration_date?: Date;
  created_at: Date;
  updated_at?: Date;
}

const UserSchema = new Schema<IUser>(
  {
    email: { type: String, required: true, unique: true, lowercase: true },
    username: { type: String, index: true },
    password: String,
    role: { type: String, enum: ['admin', 'user'], default: 'user', required: true },
    has_paid: { type: Boolean, default: false },
    twofa_enabled: { type: Boolean, default: false },
    twofa_secret: String,
    stripe_customer_id: String,
    stripe_subscription_id: String,
    stripe_payment_method: String,
    profile_image: String, // GridFS file ID
    is_suspended: { type: Boolean, default: false },
    suspended_at: Date,
    suspended_reason: String,
    expiration_date: Date,
    created_at: { type: Date, default: Date.now },
    updated_at: Date,
  },
  { timestamps: true, collection: 'profiles' }
);

export const User: Model<IUser> = mongoose.models.User || mongoose.model<IUser>('User', UserSchema);
