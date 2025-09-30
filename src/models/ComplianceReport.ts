import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IComplianceReport extends Document {
  user_id: string;
  company_id?: string;
  answers?: Record<string, string>;
  inferred_industry?: string | null;
  inferred_region?: string[];
  compliance_score?: number;
  risk_summary?: string;
  regulatory_focus?: string[];
  call_to_action?: string;
  urgency_level?: string;
  whats_new_since_last?: any;
  created_at: Date;
}

const ComplianceReportSchema = new Schema<IComplianceReport>(
  {
    user_id: { type: String, required: true },
    company_id: { type: String, index: true },
    answers: { type: Map, of: String },
    inferred_industry: { type: String, default: null },
    inferred_region: [String],
    compliance_score: { type: Number, default: 0, index: true },
    risk_summary: String,
    regulatory_focus: [String],
    call_to_action: String,
    urgency_level: String,
    whats_new_since_last: Schema.Types.Mixed,
    created_at: { type: Date, default: Date.now },
  },
  { timestamps: true, collection: 'compliance_reports' }
);

// Indexes
ComplianceReportSchema.index({ user_id: 1, created_at: -1 });

export const ComplianceReport: Model<IComplianceReport> =
  mongoose.models.ComplianceReport ||
  mongoose.model<IComplianceReport>('ComplianceReport', ComplianceReportSchema);
