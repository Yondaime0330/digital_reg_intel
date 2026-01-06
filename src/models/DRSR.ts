import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IDRSR extends Document {
  user_id: string;
  
  // Section 1: Company & Purpose
  company_name: string;
  company_website?: string;
  purpose: string;
  record_date: Date;
  record_date_confirmed: boolean;
  
  // Section 2: Operating Profile
  sectors: string[];
  other_sector?: string;
  jurisdictions: string[];
  other_jurisdiction?: string;
  primary_customers: string;
  
  // Section 3: AI & Automated Systems
  uses_ai?: string;
  ai_trained_on_public_data?: string;
  makes_decisions_about_individuals?: string;
  
  // Section 4: Data Handling
  collects_personal_data?: string;
  sensitive_data_types: string[];
  transfers_data_across_borders?: string;
  
  // Section 5: Digital Assets & Financial Services
  issues_digital_assets?: string;
  provides_custodial_services?: string;
  uses_dao?: string;
  registered_with_financial_regulator?: string;
  financial_regulator_details?: string;
  
  // Section 6: Governance Context
  regulatory_oversight_role: string;
  other_oversight_role?: string;
  raised_institutional_capital: string;
  company_description: string;
  
  // Submission
  information_accurate: boolean;
  understands_awareness_not_compliance: boolean;
  acknowledges_not_legal_advice: boolean;
  submitted_by: string;
  submission_date: Date;
  
  // Metadata
  created_at: Date;
  updated_at: Date;
}

const DRSRSchema = new Schema<IDRSR>(
  {
    user_id: { type: String, required: true, index: true },
    
    // Section 1: Company & Purpose
    company_name: { type: String, required: true },
    company_website: String,
    purpose: { type: String, required: true },
    record_date: { type: Date, required: true },
    record_date_confirmed: { type: Boolean, required: true },
    
    // Section 2: Operating Profile
    sectors: { type: [String], required: true },
    other_sector: String,
    jurisdictions: { type: [String], required: true },
    other_jurisdiction: String,
    primary_customers: { type: String, required: true },
    
    // Section 3: AI & Automated Systems
    uses_ai: String,
    ai_trained_on_public_data: String,
    makes_decisions_about_individuals: String,
    
    // Section 4: Data Handling
    collects_personal_data: String,
    sensitive_data_types: { type: [String], default: [] },
    transfers_data_across_borders: String,
    
    // Section 5: Digital Assets & Financial Services
    issues_digital_assets: String,
    provides_custodial_services: String,
    uses_dao: String,
    registered_with_financial_regulator: String,
    financial_regulator_details: String,
    
    // Section 6: Governance Context
    regulatory_oversight_role: { type: String, required: true },
    other_oversight_role: String,
    raised_institutional_capital: { type: String, required: true },
    company_description: { type: String, required: true },
    
    // Submission
    information_accurate: { type: Boolean, required: true },
    understands_awareness_not_compliance: { type: Boolean, required: true },
    acknowledges_not_legal_advice: { type: Boolean, required: true },
    submitted_by: { type: String, required: true },
    submission_date: { type: Date, required: true },
    
    // Metadata
    created_at: { type: Date, default: Date.now },
    updated_at: { type: Date, default: Date.now },
  },
  { timestamps: false, collection: 'drsrs' }
);

// Indexes
DRSRSchema.index({ user_id: 1, created_at: -1 });
DRSRSchema.index({ company_name: 1 });
DRSRSchema.index({ created_at: -1 });

export const DRSR: Model<IDRSR> =
  mongoose.models.DRSR || mongoose.model<IDRSR>('DRSR', DRSRSchema);


