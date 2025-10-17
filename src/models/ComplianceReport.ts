import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IComplianceReport extends Document {
  user_id: string;
  company_id: string;
  answers: Record<string, string>;
  inferred_industry?: string | null;
  inferred_region?: string[];
  compliance_score: number;
  risk_summary: string;
  key_regulatory_areas_of_concern: Array<{
    region: string;
    area: string;
    content: string;
  }>;
  recommended_actions: string[];
  update_overview: string;
  urgency_level: string;
  score_meaning: string;
  risk_level: string;
  whats_new_since_last?: any;
  created_at: Date;
  updated_at: Date;
}

const ComplianceReportSchema = new Schema<IComplianceReport>(
  {
    user_id: { type: String, required: true, index: true },
    company_id: { type: String, required: true },
    answers: { type: Schema.Types.Mixed, required: true },
    inferred_industry: { type: String, default: null },
    inferred_region: { type: [String], default: [] },
    compliance_score: { type: Number, default: 0 },
    risk_summary: { type: String, default: '' },
    key_regulatory_areas_of_concern: [
      {
        region: String,
        area: String,
        content: String,
      },
    ],
    recommended_actions: { type: [String], default: [] },
    update_overview: { type: String, default: '' },
    urgency_level: { type: String, default: 'Pending' },
    score_meaning: { type: String, default: '' },
    risk_level: { type: String, default: '' },
    whats_new_since_last: { type: Schema.Types.Mixed, default: null },
    created_at: { type: Date, default: Date.now },
    updated_at: { type: Date, default: Date.now },
  },
  { timestamps: false, collection: 'compliance_reports' }
);

// Indexes
ComplianceReportSchema.index({ user_id: 1, created_at: -1 });
ComplianceReportSchema.index({ company_id: 1 });
ComplianceReportSchema.index({ compliance_score: 1 });
ComplianceReportSchema.index({ urgency_level: 1 });

export const ComplianceReport: Model<IComplianceReport> =
  mongoose.models.ComplianceReport || mongoose.model<IComplianceReport>('ComplianceReport', ComplianceReportSchema);
