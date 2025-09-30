import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IOTPCode extends Document {
  email: string;
  otp: string;
  expires_at: Date;
  created_at: Date;
}

const OTPCodeSchema = new Schema<IOTPCode>(
  {
    email: { type: String, required: true, lowercase: true },
    otp: { type: String, required: true },
    expires_at: { type: Date, required: true },
    created_at: { type: Date, default: Date.now },
  },
  { timestamps: false, collection: 'otp_codes' }
);

// Indexes
OTPCodeSchema.index({ email: 1, expires_at: -1 });
OTPCodeSchema.index({ expires_at: 1 }, { expireAfterSeconds: 0 }); // TTL index

export const OTPCode: Model<IOTPCode> =
  mongoose.models.OTPCode || mongoose.model<IOTPCode>('OTPCode', OTPCodeSchema);
