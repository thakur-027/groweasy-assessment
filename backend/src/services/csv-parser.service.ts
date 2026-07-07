import { parse } from "csv-parse/sync";
import type { ParsedCSV } from "../types";

/**
 * Parses a CSV buffer into headers and records.
 * Handles BOM, quoted fields, and various edge cases.
 */
export function parseCSV(buffer: Buffer): ParsedCSV {
  // Remove BOM if present
  let content = buffer.toString("utf-8");
  if (content.charCodeAt(0) === 0xfeff) {
    content = content.slice(1);
  }

  // Trim trailing whitespace/newlines
  content = content.trim();

  if (!content) {
    throw new Error("CSV file is empty");
  }

  const records: Record<string, string>[] = parse(content, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
    relax_column_count: true,
    relax_quotes: true,
    bom: true,
  });

  if (records.length === 0) {
    throw new Error("CSV file contains no data rows");
  }

  const headers = Object.keys(records[0]);

  if (headers.length === 0) {
    throw new Error("CSV file contains no columns");
  }

  // Clean up records — convert all values to strings
  const cleanedRecords = records.map((record) => {
    const cleaned: Record<string, string> = {};
    for (const key of headers) {
      cleaned[key] = String(record[key] ?? "").trim();
    }
    return cleaned;
  });

  return {
    headers,
    records: cleanedRecords,
    totalRows: cleanedRecords.length,
  };
}
