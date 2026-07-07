import { z } from "zod";

// ── CRM Record Schema ──────────────────────────────────────────────
export const CRM_STATUS_VALUES = [
  "GOOD_LEAD_FOLLOW_UP",
  "DID_NOT_CONNECT",
  "BAD_LEAD",
  "SALE_DONE",
] as const;

export const DATA_SOURCE_VALUES = [
  "leads_on_demand",
  "meridian_tower",
  "eden_park",
  "varah_swamy",
  "sarjapur_plots",
] as const;

export const CRMRecordSchema = z.object({
  created_at: z.string().optional().default(""),
  name: z.string().optional().default(""),
  email: z.string().optional().default(""),
  country_code: z.string().optional().default(""),
  mobile_without_country_code: z.string().optional().default(""),
  company: z.string().optional().default(""),
  city: z.string().optional().default(""),
  state: z.string().optional().default(""),
  country: z.string().optional().default(""),
  lead_owner: z.string().optional().default(""),
  crm_status: z.string().optional().default(""),
  crm_note: z.string().optional().default(""),
  data_source: z.string().optional().default(""),
  possession_time: z.string().optional().default(""),
  description: z.string().optional().default(""),
});

export type CRMRecord = z.infer<typeof CRMRecordSchema>;

// ── API Types ───────────────────────────────────────────────────────
export interface ParsedCSV {
  headers: string[];
  records: Record<string, string>[];
  totalRows: number;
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

export interface BatchResult {
  imported: CRMRecord[];
  skipped: SkippedRecord[];
}

export interface UploadResponse {
  success: boolean;
  data: ParsedCSV;
}

export interface ProcessRequest {
  headers: string[];
  records: Record<string, string>[];
}

export interface ErrorResponse {
  success: false;
  error: string;
  details?: string;
}
