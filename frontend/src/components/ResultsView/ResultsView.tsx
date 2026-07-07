"use client";

import React, { useState, useMemo } from "react";
import DataTable from "../DataTable/DataTable";
import type { CRMRecord, SkippedRecord, ProcessingResult } from "@/lib/types";
import styles from "./ResultsView.module.css";

interface ResultsViewProps {
  result: ProcessingResult;
  onReset: () => void;
}

const CRM_HEADERS = [
  "created_at",
  "name",
  "email",
  "country_code",
  "mobile_without_country_code",
  "company",
  "city",
  "state",
  "country",
  "lead_owner",
  "crm_status",
  "crm_note",
  "data_source",
  "possession_time",
  "description",
];

type TabKey = "imported" | "skipped";

export default function ResultsView({ result, onReset }: ResultsViewProps) {
  const [activeTab, setActiveTab] = useState<TabKey>("imported");

  const importedRecords = useMemo(
    () =>
      result.importedRecords.map((record) => {
        const flat: Record<string, string> = {};
        for (const key of CRM_HEADERS) {
          flat[key] = (record as unknown as Record<string, string>)[key] || "";
        }
        return flat;
      }),
    [result.importedRecords]
  );

  const skippedRecords = useMemo(() => {
    return result.skippedRecords.map((sr) => ({
      row: String(sr.rowIndex + 1),
      reason: sr.reason,
      ...sr.originalData,
    }));
  }, [result.skippedRecords]);

  const skippedHeaders = useMemo(() => {
    if (skippedRecords.length === 0) return ["row", "reason"];
    const allKeys = new Set<string>();
    allKeys.add("row");
    allKeys.add("reason");
    for (const r of skippedRecords) {
      for (const k of Object.keys(r)) allKeys.add(k);
    }
    return Array.from(allKeys);
  }, [skippedRecords]);

  const successRate =
    result.totalProcessed > 0
      ? Math.round((result.totalImported / result.totalProcessed) * 100)
      : 0;

  const handleExportCSV = () => {
    if (result.importedRecords.length === 0) return;

    const csvRows = [CRM_HEADERS.join(",")];
    for (const record of result.importedRecords) {
      const row = CRM_HEADERS.map((h) => {
        const val = (record as unknown as Record<string, string>)[h] || "";
        // Escape quotes and wrap in quotes if contains comma, quote, or newline
        if (val.includes(",") || val.includes('"') || val.includes("\n")) {
          return `"${val.replace(/"/g, '""')}"`;
        }
        return val;
      });
      csvRows.push(row.join(","));
    }

    const blob = new Blob([csvRows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `groweasy_crm_import_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className={styles.container}>
      {/* Stats Cards */}
      <div className={styles.statsGrid}>
        <div className={`${styles.statCard} ${styles.statTotal}`}>
          <div className={styles.statIcon}>📊</div>
          <div className={styles.statInfo}>
            <span className={styles.statNumber}>{result.totalProcessed}</span>
            <span className={styles.statLabel}>Total Records</span>
          </div>
        </div>
        <div className={`${styles.statCard} ${styles.statSuccess}`}>
          <div className={styles.statIcon}>✅</div>
          <div className={styles.statInfo}>
            <span className={styles.statNumber}>{result.totalImported}</span>
            <span className={styles.statLabel}>Imported</span>
          </div>
        </div>
        <div className={`${styles.statCard} ${styles.statSkipped}`}>
          <div className={styles.statIcon}>⚠️</div>
          <div className={styles.statInfo}>
            <span className={styles.statNumber}>{result.totalSkipped}</span>
            <span className={styles.statLabel}>Skipped</span>
          </div>
        </div>
        <div className={`${styles.statCard} ${styles.statRate}`}>
          <div className={styles.statIcon}>🎯</div>
          <div className={styles.statInfo}>
            <span className={styles.statNumber}>{successRate}%</span>
            <span className={styles.statLabel}>Success Rate</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className={styles.tabs}>
        <div className={styles.tabList}>
          <button
            className={`${styles.tab} ${activeTab === "imported" ? styles.tabActive : ""}`}
            onClick={() => setActiveTab("imported")}
          >
            Imported Records
            <span className={styles.tabBadge}>{result.totalImported}</span>
          </button>
          <button
            className={`${styles.tab} ${activeTab === "skipped" ? styles.tabActive : ""}`}
            onClick={() => setActiveTab("skipped")}
          >
            Skipped Records
            <span className={`${styles.tabBadge} ${styles.tabBadgeWarning}`}>
              {result.totalSkipped}
            </span>
          </button>
        </div>
      </div>

      {/* Table Content */}
      <div className={styles.tableWrapper}>
        {activeTab === "imported" ? (
          <DataTable
            headers={CRM_HEADERS}
            records={importedRecords}
            maxHeight="500px"
            emptyMessage="No records were successfully imported"
          />
        ) : (
          <DataTable
            headers={skippedHeaders}
            records={skippedRecords}
            maxHeight="500px"
            emptyMessage="No records were skipped — all records imported successfully! 🎉"
          />
        )}
      </div>

      {/* Actions */}
      <div className={styles.actions}>
        <button className="btn btn-secondary" onClick={onReset}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M2 8C2 4.68629 4.68629 2 8 2C11.3137 2 14 4.68629 14 8C14 11.3137 11.3137 14 8 14C5.87827 14 4.0108 12.8915 2.92893 11.2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            <path d="M2 5V8H5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Import Another CSV
        </button>
        {result.totalImported > 0 && (
          <button className="btn btn-primary" onClick={handleExportCSV}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M8 2V10M8 10L5 7M8 10L11 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M2 12V13C2 13.5523 2.44772 14 3 14H13C13.5523 14 14 13.5523 14 13V12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
            Export as CSV
          </button>
        )}
      </div>
    </div>
  );
}
