import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ISelection extends Document {
  document: string;
  user: string;
  selected: boolean;
  created_at?: Date;
  updated_at?: Date;
}

const SelectionSchema = new Schema<ISelection>(
  {
    document: { type: String, required: true },
    user: { type: String, required: true },
    selected: { type: Boolean, required: true, default: true },
  },
  { timestamps: true, collection: 'selections' }
);

// Indexes for efficient querying
SelectionSchema.index({ user: 1 });
SelectionSchema.index({ document: 1 });
SelectionSchema.index({ user: 1, document: 1 }, { unique: true });
SelectionSchema.index({ user: 1, selected: 1 });

export const Selection: Model<ISelection> =
  mongoose.models.Selection || mongoose.model<ISelection>('Selection', SelectionSchema);
