import { GoogleGenerativeAI } from "@google/generative-ai";
import { config } from "../config";
import { buildExtractionPrompt } from "./prompt";
import {
  CRMRecordSchema,
  type CRMRecord,
  type SkippedRecord,
  type BatchResult,
  type ProcessingResult,
} from "../types";

const genAI = new GoogleGenerativeAI(config.geminiApiKey);

/**
 * Splits an array into batches of the specified size.
 */
function batchArray<T>(array: T[], batchSize: number): T[][] {
  const batches: T[][] = [];
  for (let i = 0; i < array.length; i += batchSize) {
    batches.push(array.slice(i, i + batchSize));
  }
  return batches;
}

/**
 * Extracts JSON from AI response, handling possible markdown code fences.
 */
function extractJSON(text: string): string {
  // Remove markdown code fences if present
  let cleaned = text.trim();
  if (cleaned.startsWith("```json")) {
    cleaned = cleaned.slice(7);
  } else if (cleaned.startsWith("```")) {
    cleaned = cleaned.slice(3);
  }
  if (cleaned.endsWith("```")) {
    cleaned = cleaned.slice(0, -3);
  }
  return cleaned.trim();
}

/**
 * Processes a single batch through the Gemini AI with retry logic.
 */
async function processBatch(
  headers: string[],
  records: Record<string, string>[],
  batchStartIndex: number,
  retryCount: number = 0
): Promise<BatchResult> {
  const prompt = buildExtractionPrompt(headers, records, batchStartIndex);

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    const result = await model.generateContent(prompt);
    const response = result.response;
    const text = response.text();

    const jsonStr = extractJSON(text);
    const parsed = JSON.parse(jsonStr);

    // Validate and transform imported records
    const imported: CRMRecord[] = [];
    for (const record of parsed.imported || []) {
      const { _rowIndex, ...crmData } = record;
      try {
        const validated = CRMRecordSchema.parse(crmData);
        imported.push(validated);
      } catch {
        // If validation fails, still try to use the record with defaults
        imported.push({
          created_at: String(crmData.created_at || ""),
          name: String(crmData.name || ""),
          email: String(crmData.email || ""),
          country_code: String(crmData.country_code || ""),
          mobile_without_country_code: String(crmData.mobile_without_country_code || ""),
          company: String(crmData.company || ""),
          city: String(crmData.city || ""),
          state: String(crmData.state || ""),
          country: String(crmData.country || ""),
          lead_owner: String(crmData.lead_owner || ""),
          crm_status: String(crmData.crm_status || ""),
          crm_note: String(crmData.crm_note || ""),
          data_source: String(crmData.data_source || ""),
          possession_time: String(crmData.possession_time || ""),
          description: String(crmData.description || ""),
        });
      }
    }

    // Process skipped records
    const skipped: SkippedRecord[] = [];
    for (const skip of parsed.skipped || []) {
      const rowIdx = skip._rowIndex;
      const originalRecord =
        typeof rowIdx === "number" && rowIdx >= batchStartIndex
          ? records[rowIdx - batchStartIndex]
          : {};
      skipped.push({
        rowIndex: rowIdx ?? -1,
        originalData: originalRecord || {},
        reason: skip.reason || "Skipped by AI",
      });
    }

    return { imported, skipped };
  } catch (error) {
    const errMsg = error instanceof Error ? error.message : String(error);
    console.error(`Batch ${batchStartIndex} attempt ${retryCount + 1} failed:`, errMsg);

    if (retryCount < config.maxRetries) {
      console.log(
        `Retrying batch ${batchStartIndex} (attempt ${retryCount + 2}/${config.maxRetries + 1})...`
      );
      // Exponential backoff: 1s, 2s, 4s
      const delay = Math.pow(2, retryCount) * 1000;
      await new Promise((resolve) => setTimeout(resolve, delay));
      return processBatch(headers, records, batchStartIndex, retryCount + 1);
    }

    console.error(
      `Batch starting at index ${batchStartIndex} failed after ${config.maxRetries} retries:`,
      error
    );

    // Return all records in this batch as skipped
    const skipped: SkippedRecord[] = records.map((record, i) => ({
      rowIndex: batchStartIndex + i,
      originalData: record,
      reason: `AI processing failed: ${errMsg}`,
    }));

    return { imported: [], skipped };
  }
}

/**
 * Main extraction function — batches records and processes them through AI.
 * Returns a callback-based progress mechanism.
 */
export async function extractCRMRecords(
  headers: string[],
  records: Record<string, string>[],
  onProgress?: (completed: number, total: number) => void
): Promise<ProcessingResult> {
  if (!config.geminiApiKey) {
    throw new Error("GEMINI_API_KEY is not configured");
  }

  const batches = batchArray(records, config.batchSize);
  const totalBatches = batches.length;

  const allImported: CRMRecord[] = [];
  const allSkipped: SkippedRecord[] = [];

  for (let i = 0; i < batches.length; i++) {
    const batchStartIndex = i * config.batchSize;
    console.log(
      `Processing batch ${i + 1}/${totalBatches} (rows ${batchStartIndex + 1}-${batchStartIndex + batches[i].length})`
    );

    const result = await processBatch(
      headers,
      batches[i],
      batchStartIndex
    );

    allImported.push(...result.imported);
    allSkipped.push(...result.skipped);

    if (onProgress) {
      onProgress(i + 1, totalBatches);
    }
  }

  return {
    success: true,
    importedRecords: allImported,
    skippedRecords: allSkipped,
    totalProcessed: records.length,
    totalImported: allImported.length,
    totalSkipped: allSkipped.length,
  };
}
