import mongoose, { Schema, Document, Model } from 'mongoose';

export interface SubscriptionData {
  id: string;
  status: 'active' | 'trialing' | 'past_due' | 'canceled' | 'unpaid' | 'incomplete' | 'incomplete_expired';
  trial_start?: number;
  trial_end?: number;
  current_period_start?: number;
  current_period_end?: number;
  plan_name?: string;
  amount?: number;
  interval?: string;
  currency?: string;
  card_last4?: string;
  card_exp_month?: number;
  card_exp_year?: number;
  card_brand?: string;
  cardholder_name?: string;
  created_at: Date;
  updated_at?: Date;
}

export interface SignupData {
  plan: 'monthly' | 'yearly';
  inviteId?: string;
  pending: boolean;
}

export interface IUser extends Document {
  email: string;
  username?: string;
  password?: string; // For custom auth, if needed
  role: 'admin' | 'user'; // System role for access control
  subscription?: SubscriptionData;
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
  signup_data?: SignupData; // Temporary data during signup process
  password_reset_token?: string;
  password_reset_expires?: Date;
  created_at: Date;
  updated_at?: Date;
}

const SubscriptionSchema = new Schema<SubscriptionData>({
  id: { type: String, required: true },
  status: { 
    type: String, 
    enum: ['active', 'trialing', 'past_due', 'canceled', 'unpaid', 'incomplete', 'incomplete_expired'],
    required: true 
  },
  trial_start: Number,
  trial_end: Number,
  current_period_start: Number,
  current_period_end: Number,
  plan_name: String,
  amount: Number,
  interval: String,
  currency: String,
  card_last4: String,
  card_exp_month: Number,
  card_exp_year: Number,
  card_brand: String,
  cardholder_name: String,
  created_at: { type: Date, default: Date.now },
  updated_at: Date,
}, { _id: false });

const SignupDataSchema = new Schema<SignupData>({
  plan: { type: String, enum: ['monthly', 'yearly'], required: true },
  inviteId: String,
  pending: { type: Boolean, default: true },
}, { _id: false });

const UserSchema = new Schema<IUser>(
  {
    email: { type: String, required: true, unique: true, lowercase: true },
    username: { type: String, index: true },
    password: String,
    role: { type: String, enum: ['admin', 'user'], default: 'user', required: true },
    subscription: SubscriptionSchema,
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
    signup_data: SignupDataSchema, // Temporary data during signup process
    password_reset_token: String,
    password_reset_expires: Date,
    created_at: { type: Date, default: Date.now },
    updated_at: Date,
  },
  { timestamps: true, collection: 'profiles' }
);

export const User: Model<IUser> = mongoose.models.User || mongoose.model<IUser>('User', UserSchema);
