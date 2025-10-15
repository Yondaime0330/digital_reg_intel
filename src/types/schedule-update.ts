// Types for the schedule-update API response
export interface ScheduleUpdateResponse {
  status: string;
  existing_documents: number;
  new_documents_found: number;
  documents_processed: number;
  documents_skipped: number;
  documents_failed: number;
  processing_time_seconds: number;
  new_documents: NewDocument[];
  details: ScheduleUpdateDetails;
}

export interface NewDocument {
  _id: string;
  id: string;
  source: string;
  title: string;
  effective_date: string | null;
  document_number: string;
}

export interface ScheduleUpdateDetails {
  sources_processed: string[];
  search_terms_used: string[];
  skipped_document_ids: string[];
  failed_document_ids: string[];
  eurlex_existing: number;
  federal_existing: number;
  documents_inserted: number;
}

// Types for the API request
export interface ScheduleUpdateRequest {
  // Add any request parameters if needed
  // Currently the API doesn't seem to require any parameters
}
