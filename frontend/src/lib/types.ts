// ── CRM Record ──────────────────────────────────────────────────────
export interface CRMRecord {
  created_at: string;
  name: string;
  email: string;
  country_code: string;
  mobile_without_country_code: string;
  company: string;
  city: string;
  state: string;
  country: string;
  lead_owner: string;
  crm_status: string;
  crm_note: string;
  data_source: string;
  possession_time: string;
  description: string;
}

// ── API Responses ───────────────────────────────────────────────────
export interface UploadResponse {
  success: boolean;
  data: {
    headers: string[];
    records: Record<string, string>[];
    totalRows: number;
    fileName: string;
    fileSize: number;
  };
}

export interface SkippedRecord {
  rowIndex: number;
  originalData: Record<string, string>;
  reason: string;
}

export interface ProcessingResult {
  success: boolean;
  importedRecords: CRMRecord[];
  skippedRecords: SkippedRecord[];
  totalProcessed: number;
  totalImported: number;
  totalSkipped: number;
}

// ── App State ───────────────────────────────────────────────────────
export type AppStep = "upload" | "preview" | "processing" | "results";

export interface PreviewData {
  headers: string[];
  records: Record<string, string>[];
  totalRows: number;
  fileName: string;
  fileSize: number;
}
