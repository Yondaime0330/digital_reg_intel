import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IScorecardItem extends Document {
  user_id: string;
  company_id: string;
  question_id: string;
  answer: string;
  score: number;
  category: string;
  created_at: Date;
  updated_at: Date;
}

const ScorecardItemSchema = new Schema<IScorecardItem>(
  {
    user_id: { type: String, required: true, index: true },
    company_id: { type: String, required: true },
    question_id: { type: String, required: true },
    answer: { type: String, required: true },
    score: { type: Number, default: 0 },
    category: { type: String, required: true },
    created_at: { type: Date, default: Date.now },
    updated_at: { type: Date, default: Date.now },
  },
  { timestamps: false, collection: 'scorecard_items' }
);

// Indexes
ScorecardItemSchema.index({ user_id: 1, created_at: -1 });
ScorecardItemSchema.index({ company_id: 1 });
ScorecardItemSchema.index({ category: 1 });
ScorecardItemSchema.index({ question_id: 1 });

export const ScorecardItem: Model<IScorecardItem> =
  mongoose.models.ScorecardItem || mongoose.model<IScorecardItem>('ScorecardItem', ScorecardItemSchema);
