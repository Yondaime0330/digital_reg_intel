import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IDRSR extends Document {
  user_id: string;
  record_id: string;

  // v2 intake fields
  company_name: string;
  company_website?: string;
  company_description: string;
  purpose: string;
  record_date: Date;
  record_date_confirmed: boolean;

  // Supervisory owner
  supervisory_owner_name: string;
  supervisory_owner_role: string;
  supervisory_owner_role_other?: string;
  supervisory_owner_authority_confirmed: boolean;

  // Sector & jurisdiction
  sectors: string[];
  other_sector?: string;
  jurisdictions: string[];
  other_jurisdiction?: string;
  primary_customers: string;
  sector_variant: string;

  // BaaS / Sponsor bank
  has_sponsor_bank?: boolean;
  sponsor_banks?: Array<{
    bank_name: string;
    relationship_type: string;
    services_enabled: string[];
    effective_date: string;
  }>;
  services_performed?: string[];

  // AI
  uses_ai?: string;
  ai_capabilities?: string[];
  ai_deployment_context?: string;
  eu_ai_exposure?: string;
  ai_data_types?: string[];
  ai_decision_categories?: string[];
  ai_training_data_sources?: string[];
  ai_trained_on_public_data?: string;
  makes_decisions_about_individuals?: string;

  // Digital assets
  issues_digital_assets?: string;
  digital_asset_activities?: string[];
  custody_declaration?: string;
  eu_digital_asset_exposure?: string;
  retail_consumer_exposure?: string;
  provides_custodial_services?: string;
  uses_dao?: string;

  // Data handling
  collects_personal_data?: string;
  sensitive_data_types: string[];
  transfers_data_across_borders?: string;

  // Financial regulation
  registered_with_financial_regulator?: string;
  financial_regulator_details?: string;

  // Operational scale
  monthly_transaction_volume?: string;
  end_user_account_count?: string;
  platform_client_count?: string;

  // Governance
  raised_institutional_capital: string;

  // Frozen section content (immutable after generation)
  section1_content?: Record<string, any>;
  section2_content?: Record<string, any>;
  section3_content?: Record<string, any>;

  // Submission
  information_accurate: boolean;
  understands_awareness_not_compliance: boolean;
  acknowledges_not_legal_advice: boolean;
  submitted_by: string;
  submitted_by_title?: string;
  submission_date: Date;

  generated_at?: Date;
  created_at: Date;
  updated_at: Date;

  // Legacy v1 fields kept for backward compatibility
  regulatory_oversight_role?: string;
  other_oversight_role?: string;
}

const SponsorBankSchema = new Schema({
  bank_name: { type: String, required: true },
  relationship_type: { type: String, default: 'BaaS Sponsor' },
  services_enabled: { type: [String], default: [] },
  effective_date: String,
}, { _id: false });

const DRSRSchema = new Schema<IDRSR>(
  {
    user_id: { type: String, required: true, index: true },
    record_id: { type: String, index: true },

    company_name: { type: String, required: true },
    company_website: String,
    company_description: { type: String, default: '' },
    purpose: { type: String, required: true },
    record_date: { type: Date, required: true },
    record_date_confirmed: { type: Boolean, required: true },

    supervisory_owner_name: { type: String, default: '' },
    supervisory_owner_role: { type: String, default: '' },
    supervisory_owner_role_other: String,
    supervisory_owner_authority_confirmed: { type: Boolean, default: false },

    sectors: { type: [String], required: true },
    other_sector: String,
    jurisdictions: { type: [String], required: true },
    other_jurisdiction: String,
    primary_customers: { type: String, required: true },
    sector_variant: { type: String, default: 'multi' },

    has_sponsor_bank: Boolean,
    sponsor_banks: { type: [SponsorBankSchema], default: [] },
    services_performed: { type: [String], default: [] },

    uses_ai: String,
    ai_capabilities: { type: [String], default: [] },
    ai_deployment_context: String,
    eu_ai_exposure: String,
    ai_data_types: { type: [String], default: [] },
    ai_decision_categories: { type: [String], default: [] },
    ai_training_data_sources: { type: [String], default: [] },
    ai_trained_on_public_data: String,
    makes_decisions_about_individuals: String,

    issues_digital_assets: String,
    digital_asset_activities: { type: [String], default: [] },
    custody_declaration: String,
    eu_digital_asset_exposure: String,
    retail_consumer_exposure: String,
    provides_custodial_services: String,
    uses_dao: String,

    collects_personal_data: String,
    sensitive_data_types: { type: [String], default: [] },
    transfers_data_across_borders: String,

    registered_with_financial_regulator: String,
    financial_regulator_details: String,

    monthly_transaction_volume: String,
    end_user_account_count: String,
    platform_client_count: String,

    raised_institutional_capital: { type: String, default: '' },

    section1_content: { type: Schema.Types.Mixed },
    section2_content: { type: Schema.Types.Mixed },
    section3_content: { type: Schema.Types.Mixed },

    information_accurate: { type: Boolean, required: true },
    understands_awareness_not_compliance: { type: Boolean, required: true },
    acknowledges_not_legal_advice: { type: Boolean, required: true },
    submitted_by: { type: String, required: true },
    submitted_by_title: String,
    submission_date: { type: Date, required: true },

    generated_at: Date,
    created_at: { type: Date, default: Date.now },
    updated_at: { type: Date, default: Date.now },

    // Legacy
    regulatory_oversight_role: String,
    other_oversight_role: String,
  },
  { timestamps: false, collection: 'drsrs' }
);

DRSRSchema.index({ user_id: 1, created_at: -1 });
DRSRSchema.index({ company_name: 1 });
DRSRSchema.index({ record_id: 1 });
DRSRSchema.index({ created_at: -1 });

export const DRSR: Model<IDRSR> =
  mongoose.models.DRSR || mongoose.model<IDRSR>('DRSR', DRSRSchema);
