import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IAlertPreference extends Document {
  user_id: string;
  risk_level?: string;
  alert_frequency?: string;
  preferred_agencies?: string[];
  preferred_jurisdictions?: string[];
  preferred_domains?: string[];
  updated_at: Date;
}

const AlertPreferenceSchema = new Schema<IAlertPreference>(
  {
    user_id: { type: String, required: true, unique: true },
    risk_level: String,
    alert_frequency: String,
    preferred_agencies: [String],
    preferred_jurisdictions: [String],
    preferred_domains: [String],
    updated_at: { type: Date, default: Date.now },
  },
  { timestamps: true, collection: 'alert_preferences' }
);

export const AlertPreference: Model<IAlertPreference> =
  mongoose.models.AlertPreference ||
  mongoose.model<IAlertPreference>('AlertPreference', AlertPreferenceSchema);
