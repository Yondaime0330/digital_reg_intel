import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IAIAlertResult extends Document {
  user_id: string;
  risk_level?: string;
  alert_frequency?: string;
  regintelx_message?: string;
  documents?: any[];
  final_words?: string;
  updated_at: Date;
}

const AIAlertResultSchema = new Schema<IAIAlertResult>(
  {
    user_id: { type: String, required: true },
    risk_level: String,
    alert_frequency: String,
    regintelx_message: String,
    documents: [Schema.Types.Mixed],
    final_words: String,
    updated_at: { type: Date, default: Date.now },
  },
  { timestamps: true, collection: 'ai_alert_results' }
);

// Indexes
AIAlertResultSchema.index({ user_id: 1, updated_at: -1 });

export const AIAlertResult: Model<IAIAlertResult> =
  mongoose.models.AIAlertResult ||
  mongoose.model<IAIAlertResult>('AIAlertResult', AIAlertResultSchema);
