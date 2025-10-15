import mongoose, { Schema, Document } from 'mongoose';

export interface IScrappedDocument extends Document {
  _id: string;
  id: string;
  source: string;
  title: string;
  effective_date: string | null;
  scrapped_date: string;
}

const ScrappedDocumentSchema = new Schema<IScrappedDocument>({
  _id: { type: String, required: true },
  id: { type: String, required: true },
  source: { type: String, required: true },
  title: { type: String, required: true },
  effective_date: { type: String, default: null },
  scrapped_date: { type: String, required: true }
});

export const ScrappedDocument = mongoose.models.ScrappedDocument || mongoose.model<IScrappedDocument>('ScrappedDocument', ScrappedDocumentSchema);
