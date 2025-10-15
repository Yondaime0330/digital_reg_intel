// Types for the scrapped dates API response
export interface ScrappedDocument {
  _id: string;
  id: string;
  source: string;
  title: string;
  effective_date: string | null;
  scrapped_date: string;
}

export interface ScrappedDate {
  date: string;
  count: number;
  documents: ScrappedDocument[];
}

export interface ScrappedDatesResponse {
  dates: ScrappedDate[];
  total_documents: number;
}

export interface ScrappedDatesParams {
  days_back?: number;
}
