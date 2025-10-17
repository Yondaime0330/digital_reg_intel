import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IScorecard extends Document {
  user?: string;
  input: {
    company?: string;
    industry_focus?: string[];
    jurisdictions?: string[];
    digital_assets?: boolean;
    customer_financial_data?: boolean;
    institutional_investors?: boolean;
    trained_AI_models?: boolean;
    custodial_services_or_crypto_wallets?: boolean;
    decentralized_governance?: boolean;
    financial_regulator?: boolean;
    compliance_audits?: boolean;
    used_docs?: Array<{
      source: string;
      celex?: string | null;
      document_number?: string | null;
    }>;
  };
  result: {
    risk_summary?: string;
    key_regulatory_areas_of_concern?: Array<{
      region: string;
      area: string;
      content: string;
    }>;
    recommended_actions?: string[];
    update_overview?: string;
    urgency_level?: string;
    compliance_score?: number;
    score_meaning?: string;
    risk_level?: string;
    new_since_last?: {
      industry?: string;
      regions?: string;
      risk_summary?: string;
      regulatory_focus?: string;
      call_to_action?: string;
      urgency_level?: string;
    };
  };
  created_at: Date;
}

const ScorecardSchema = new Schema<IScorecard>(
  {
    user: String,
    input: {
      company: String,
      industry_focus: [String],
      jurisdictions: [String],
      digital_assets: Boolean,
      customer_financial_data: Boolean,
      institutional_investors: Boolean,
      trained_AI_models: Boolean,
      custodial_services_or_crypto_wallets: Boolean,
      decentralized_governance: Boolean,
      financial_regulator: Boolean,
      compliance_audits: Boolean,
      used_docs: [
        {
          source: String,
          celex: { type: String, default: null },
          document_number: { type: String, default: null },
        },
      ],
    },
    result: {
      risk_summary: String,
      key_regulatory_areas_of_concern: [
        {
          region: String,
          area: String,
          content: String,
        },
      ],
      recommended_actions: [String],
      update_overview: String,
      urgency_level: String,
      compliance_score: Number,
      score_meaning: String,
      risk_level: String,
      new_since_last: {
        industry: String,
        regions: String,
        risk_summary: String,
        regulatory_focus: String,
        call_to_action: String,
        urgency_level: String,
      },
    },
    created_at: { type: Date, default: Date.now },
  },
  { timestamps: false, collection: 'scorecards' }
);

// Indexes
ScorecardSchema.index({ created_at: -1 });
ScorecardSchema.index({ user: 1 });
ScorecardSchema.index({ 'input.industry_focus': 1 });
ScorecardSchema.index({ 'input.jurisdictions': 1 });
ScorecardSchema.index({ 'result.compliance_score': 1 });

export const Scorecard: Model<IScorecard> =
  mongoose.models.Scorecard || mongoose.model<IScorecard>('Scorecard', ScorecardSchema);
