import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IRegulationRead extends Document {
  user_id: string;
  regulation_id: string;
  created_at: Date;
}

const RegulationReadSchema = new Schema<IRegulationRead>(
  {
    user_id: { type: String, required: true },
    regulation_id: { type: String, required: true },
    created_at: { type: Date, default: Date.now },
  },
  { timestamps: false, collection: 'regulation_reads' }
);

// Indexes
RegulationReadSchema.index({ user_id: 1, regulation_id: 1 }, { unique: true });

export const RegulationRead: Model<IRegulationRead> =
  mongoose.models.RegulationRead ||
  mongoose.model<IRegulationRead>('RegulationRead', RegulationReadSchema);
