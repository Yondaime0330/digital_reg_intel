import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IScorecardItem extends Document {
  user_id: string;
  regulation_id: string;
  title: string;
  summary?: string | null;
  urgency_label?: string | null;
  jurisdiction?: string;
  agency?: string;
  why_this_matters?: string | null;
  updated_at: string | Date;
  created_at: Date;
}

const ScorecardItemSchema = new Schema<IScorecardItem>(
  {
    user_id: { type: String, required: true },
    regulation_id: { type: String, required: true },
    title: { type: String, required: true },
    summary: { type: String, default: null },
    urgency_label: { type: String, default: null },
    jurisdiction: String,
    agency: String,
    why_this_matters: { type: String, default: null },
    updated_at: { type: Schema.Types.Mixed },
    created_at: { type: Date, default: Date.now },
  },
  { timestamps: true, collection: 'scorecard_items' }
);

// Indexes
ScorecardItemSchema.index({ user_id: 1 });
ScorecardItemSchema.index({ regulation_id: 1 });
ScorecardItemSchema.index({ user_id: 1, regulation_id: 1 }, { unique: true });

export const ScorecardItem: Model<IScorecardItem> =
  mongoose.models.ScorecardItem ||
  mongoose.model<IScorecardItem>('ScorecardItem', ScorecardItemSchema);
