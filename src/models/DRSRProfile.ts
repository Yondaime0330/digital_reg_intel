import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IDRSRProfile extends Document {
  user_id: string;
  company_name: string;
  company_website?: string;
  company_description: string;
  supervisory_owner_name: string;
  supervisory_owner_role: string;
  supervisory_owner_role_other?: string;
  sectors: string[];
  jurisdictions: string[];
  primary_customers: string;
  has_sponsor_bank?: boolean;
  sponsor_banks?: Array<{
    bank_name: string;
    relationship_type: string;
    effective_date: string;
  }>;
  services_performed?: string[];
  uses_ai?: string;
  ai_capabilities?: string[];
  eu_ai_exposure?: string;
  ai_trained_on_public_data?: string;
  makes_decisions_about_individuals?: string;
  issues_digital_assets?: string;
  digital_asset_activities?: string[];
  custody_declaration?: string;
  collects_personal_data?: string;
  sensitive_data_types?: string[];
  transfers_data_across_borders?: string;
  monthly_transaction_volume?: string;
  end_user_account_count?: string;
  platform_client_count?: string;
  raised_institutional_capital?: string;
  created_at: Date;
  updated_at: Date;
}

const DRSRProfileSchema = new Schema<IDRSRProfile>(
  {
    user_id: { type: String, required: true, unique: true, index: true },
    company_name: { type: String, default: '' },
    company_website: String,
    company_description: { type: String, default: '' },
    supervisory_owner_name: { type: String, default: '' },
    supervisory_owner_role: { type: String, default: '' },
    supervisory_owner_role_other: String,
    sectors: { type: [String], default: [] },
    jurisdictions: { type: [String], default: [] },
    primary_customers: { type: String, default: '' },
    has_sponsor_bank: Boolean,
    sponsor_banks: { type: [{ bank_name: String, relationship_type: String, effective_date: String }], default: [] },
    services_performed: { type: [String], default: [] },
    uses_ai: String,
    ai_capabilities: { type: [String], default: [] },
    eu_ai_exposure: String,
    ai_trained_on_public_data: String,
    makes_decisions_about_individuals: String,
    issues_digital_assets: String,
    digital_asset_activities: { type: [String], default: [] },
    custody_declaration: String,
    collects_personal_data: String,
    sensitive_data_types: { type: [String], default: [] },
    transfers_data_across_borders: String,
    monthly_transaction_volume: String,
    end_user_account_count: String,
    platform_client_count: String,
    raised_institutional_capital: String,
    created_at: { type: Date, default: Date.now },
    updated_at: { type: Date, default: Date.now },
  },
  { timestamps: false, collection: 'drsr_profiles' }
);

export const DRSRProfile: Model<IDRSRProfile> =
  mongoose.models.DRSRProfile || mongoose.model<IDRSRProfile>('DRSRProfile', DRSRProfileSchema);
