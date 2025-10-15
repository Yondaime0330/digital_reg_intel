import mongoose, { Schema, Document } from 'mongoose';
import { IScrappedDocument } from './ScrappedDocument';

export interface IScrappedDate extends Document {
  date: string;
  count: number;
  documents: IScrappedDocument[];
}

const ScrappedDateSchema = new Schema<IScrappedDate>({
  date: { type: String, required: true },
  count: { type: Number, required: true },
  documents: [{ type: Schema.Types.Mixed }]
});

export const ScrappedDate = mongoose.models.ScrappedDate || mongoose.model<IScrappedDate>('ScrappedDate', ScrappedDateSchema);
