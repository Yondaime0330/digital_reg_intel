import mongoose, { Schema, Document, Model } from 'mongoose';

// Interface for Federal Register regulations
export interface IFederalRegisterRegulation extends Document {
  title: string;
  published_date?: string;
  agencies?: string[];
  docket_number?: string;
  document_number?: string;
  document_citation?: string;
  cfr?: string[];
  rin?: string;
  effective_date?: string;
  fulltext_content?: string;
  summary?: string;
  pages?: string;
  url?: string;
  source: 'Federal Register';
  data_version?: string;
  ingestion_timestamp?: string;
  search_domain?: string;
  domains?: string[];
  in_force?: boolean;
  sortDate?: Date;
  topic?: string;
  keywords?: string[];
  matter?: 'HIGH' | 'MEDIUM' | 'LOW';
  why_this_matters?: string;
}

// Interface for EUR-LEX regulations
export interface IEURLexRegulation extends Document {
  celex: string;
  title: string;
  status?: string;
  in_force?: boolean;
  form?: string;
  eli?: string;
  url?: string;
  additional_info?: string;
  scrape_timestamp?: string;
  procedure_number?: string;
  procedure_url?: string;
  document_text?: string;
  document_text_length?: number;
  source: 'EUR-LEX';
  data_version?: string;
  ingestion_timestamp?: string;
  date_of_document?: string;
  date_of_document_text?: string;
  date_of_signature?: string;
  effects?: Array<{
    date: string;
    text: string;
  }>;
  date_of_effect?: string;
  deadlines?: Array<{
    date: string;
    text: string;
  }>;
  end_validity?: string;
  authors?: string[];
  responsible_body?: string[];
  modifies?: Array<{
    type: string;
    celex: string;
    act: string;
    comment?: string;
    subdivision?: string;
    from_date?: string;
  }>;
  implementing?: string[];
  legal_basis?: Array<{
    celex: string;
    text: string;
    link_text: string;
    url: string;
  }>;
  search_domain?: string;
  sortDate?: Date;
  summary?: string;
  topic?: string;
  keywords?: string[];
  matter?: 'HIGH' | 'MEDIUM' | 'LOW';
  why_this_matters?: string;
}

// Combined regulation type
export type IRegulation = IFederalRegisterRegulation | IEURLexRegulation;

// Schema for Federal Register regulations
const FederalRegisterRegulationSchema = new Schema<IFederalRegisterRegulation>(
  {
    title: { type: String, required: true },
    published_date: String,
    agencies: [String],
    docket_number: String,
    document_number: { type: String, unique: true, sparse: true },
    document_citation: String,
    cfr: [String],
    rin: String,
    effective_date: String,
    fulltext_content: String,
    summary: String,
    pages: String,
    url: String,
    source: { type: String, default: 'Federal Register', immutable: true },
    data_version: String,
    ingestion_timestamp: String,
    search_domain: String,
    domains: [String],
    in_force: Boolean,
    sortDate: Date,
    topic: String,
    keywords: [String],
    matter: { type: String, enum: ['HIGH', 'MEDIUM', 'LOW'] },
    why_this_matters: String,
  },
  { timestamps: true, collection: 'regulations' }
);

// Schema for EUR-LEX regulations
const EURLexRegulationSchema = new Schema<IEURLexRegulation>(
  {
    celex: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    status: String,
    in_force: Boolean,
    form: String,
    eli: String,
    url: String,
    additional_info: String,
    scrape_timestamp: String,
    procedure_number: String,
    procedure_url: String,
    document_text: String,
    document_text_length: Number,
    source: { type: String, default: 'EUR-LEX', immutable: true },
    data_version: String,
    ingestion_timestamp: String,
    date_of_document: String,
    date_of_document_text: String,
    date_of_signature: String,
    effects: [
      {
        date: String,
        text: String,
      },
    ],
    date_of_effect: String,
    deadlines: [
      {
        date: String,
        text: String,
      },
    ],
    end_validity: String,
    authors: [String],
    responsible_body: [String],
    modifies: [
      {
        type: String,
        celex: String,
        act: String,
        comment: String,
        subdivision: String,
        from_date: String,
      },
    ],
    implementing: [String],
    legal_basis: [
      {
        celex: String,
        text: String,
        link_text: String,
        url: String,
      },
    ],
    search_domain: String,
    sortDate: Date,
    summary: String,
    topic: String,
    keywords: [String],
    matter: { type: String, enum: ['HIGH', 'MEDIUM', 'LOW'] },
    why_this_matters: String,
  },
  { timestamps: true, collection: 'regulations' }
);

// Create compound schema for regulations
const RegulationSchema = new Schema(
  {
    // Common fields
    title: { type: String, required: true },
    source: { type: String, required: true, enum: ['Federal Register', 'EUR-LEX'] },
    in_force: Boolean,
    summary: String,
    topic: String,
    keywords: [String],
    matter: { type: String, enum: ['HIGH', 'MEDIUM', 'LOW'] },
    why_this_matters: String,
    sortDate: Date,
    data_version: String,
    ingestion_timestamp: String,
    search_domain: String,
    url: String,

    // Federal Register specific
    published_date: String,
    agencies: [String],
    docket_number: String,
    document_number: String,
    document_citation: String,
    cfr: [String],
    rin: String,
    effective_date: String,
    fulltext_content: String,
    pages: String,
    domains: [String],

    // EUR-LEX specific
    celex: String,
    status: String,
    form: String,
    eli: String,
    additional_info: String,
    scrape_timestamp: String,
    procedure_number: String,
    procedure_url: String,
    document_text: String,
    document_text_length: Number,
    date_of_document: String,
    date_of_document_text: String,
    date_of_signature: String,
    effects: [{ date: String, text: String }],
    date_of_effect: String,
    deadlines: [{ date: String, text: String }],
    end_validity: String,
    authors: [String],
    responsible_body: [String],
    modifies: [
      {
        type: String,
        celex: String,
        act: String,
        comment: String,
        subdivision: String,
        from_date: String,
      },
    ],
    implementing: [String],
    legal_basis: [
      {
        celex: String,
        text: String,
        link_text: String,
        url: String,
      },
    ],
  },
  { timestamps: true, collection: 'regulations' }
);

// Indexes for performance
RegulationSchema.index({ source: 1 });
RegulationSchema.index({ document_number: 1 }, { sparse: true });
RegulationSchema.index({ celex: 1 }, { sparse: true });
RegulationSchema.index({ sortDate: -1 });
RegulationSchema.index({ matter: 1 });
RegulationSchema.index({ keywords: 1 });
RegulationSchema.index({ search_domain: 1 });
// Text index for full-text search across major content fields
// Note: creation is idempotent; MongoDB will ensure/reuse existing index
RegulationSchema.index({
  title: 'text',
  summary: 'text',
  document_text: 'text',
  fulltext_content: 'text',
  keywords: 'text',
});

// Export model
export const Regulation: Model<IRegulation> =
  mongoose.models.Regulation || mongoose.model<IRegulation>('Regulation', RegulationSchema);
