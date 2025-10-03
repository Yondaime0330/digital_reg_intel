import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ICompanyProfile extends Document {
  company_id: string;
  company_name?: string;
  industry?: string;
  size?: string;
  jurisdiction?: string[];
  description?: string;
  created_at: Date;
  updated_at: Date;
}

const CompanyProfileSchema = new Schema<ICompanyProfile>(
  {
    company_id: { type: String, required: true, unique: true },
    company_name: String,
    industry: String,
    size: String,
    jurisdiction: [String],
    description: String,
    created_at: { type: Date, default: Date.now },
    updated_at: { type: Date, default: Date.now },
  },
  { timestamps: true, collection: 'company_profiles' }
);

export const CompanyProfile: Model<ICompanyProfile> =
  mongoose.models.CompanyProfile ||
  mongoose.model<ICompanyProfile>('CompanyProfile', CompanyProfileSchema);
