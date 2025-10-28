import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IAssessmentPreference extends Document {
  user_id: string;
  company_id: string;
  preferences: {
    industry_focus: string[];
    jurisdictions: string[];
    digital_assets: boolean;
    customer_financial_data: boolean;
    institutional_investors: boolean;
    trained_AI_models: boolean;
    custodial_services_or_crypto_wallets: boolean;
    decentralized_governance: boolean;
    financial_regulator: boolean;
    compliance_audits: boolean;
  };
  created_at: Date;
  updated_at: Date;
}

const AssessmentPreferenceSchema = new Schema<IAssessmentPreference>(
  {
    user_id: { type: String, required: true, index: true },
    company_id: { type: String, required: true },
    preferences: {
      industry_focus: { type: [String], default: [] },
      jurisdictions: { type: [String], default: [] },
      digital_assets: { type: Boolean, default: false },
      customer_financial_data: { type: Boolean, default: false },
      institutional_investors: { type: Boolean, default: false },
      trained_AI_models: { type: Boolean, default: false },
      custodial_services_or_crypto_wallets: { type: Boolean, default: false },
      decentralized_governance: { type: Boolean, default: false },
      financial_regulator: { type: Boolean, default: false },
      compliance_audits: { type: Boolean, default: false },
    },
    created_at: { type: Date, default: Date.now },
    updated_at: { type: Date, default: Date.now },
  },
  { timestamps: false, collection: 'assessment_preferences' }
);

// Indexes
AssessmentPreferenceSchema.index({ user_id: 1 });
AssessmentPreferenceSchema.index({ company_id: 1 });
AssessmentPreferenceSchema.index({ updated_at: -1 });

export const AssessmentPreference: Model<IAssessmentPreference> =
  mongoose.models.AssessmentPreference || mongoose.model<IAssessmentPreference>('AssessmentPreference', AssessmentPreferenceSchema);
