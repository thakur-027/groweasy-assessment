"use client";

import React, { useState, useCallback } from "react";
import StepIndicator from "../StepIndicator/StepIndicator";
import UploadZone from "../UploadZone/UploadZone";
import DataTable from "../DataTable/DataTable";
import ProgressBar from "../ProgressBar/ProgressBar";
import ResultsView from "../ResultsView/ResultsView";
import { uploadCSV, processCSV } from "@/lib/api";
import type { AppStep, PreviewData, ProcessingResult } from "@/lib/types";
import styles from "./CSVImporter.module.css";

export default function CSVImporter() {
  const [step, setStep] = useState<AppStep>("upload");
  const [isUploading, setIsUploading] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadError, setUploadError] = useState<string>();
  const [processError, setProcessError] = useState<string>();
  const [previewData, setPreviewData] = useState<PreviewData | null>(null);
  const [result, setResult] = useState<ProcessingResult | null>(null);
  const [currentBatch, setCurrentBatch] = useState(0);
  const [totalBatches, setTotalBatches] = useState(0);

  // Step 1: Handle file upload
  const handleFileSelect = useCallback(async (file: File) => {
    setIsUploading(true);
    setUploadError(undefined);

    try {
      const response = await uploadCSV(file);
      if (response.success) {
        setPreviewData(response.data);
        setStep("preview");
      } else {
        setUploadError("Failed to parse CSV file");
      }
    } catch (error) {
      setUploadError(
        error instanceof Error ? error.message : "An unexpected error occurred"
      );
    } finally {
      setIsUploading(false);
    }
  }, []);

  // Step 3: Confirm and process
  const handleConfirmImport = useCallback(async () => {
    if (!previewData) return;

    setStep("processing");
    setIsProcessing(true);
    setProcessError(undefined);

    // Calculate batch info for progress display
    const batchSize = 25;
    const batches = Math.ceil(previewData.records.length / batchSize);
    setTotalBatches(batches);
    setCurrentBatch(0);

    // Simulate batch progress (since we get a single response)
    const progressInterval = setInterval(() => {
      setCurrentBatch((prev) => {
        if (prev < batches - 1) return prev + 1;
        return prev;
      });
    }, 2000);

    try {
      const processingResult = await processCSV(
        previewData.headers,
        previewData.records
      );

      clearInterval(progressInterval);
      setCurrentBatch(batches);

      // Small delay to show 100% before transitioning
      setTimeout(() => {
        setResult(processingResult);
        setStep("results");
        setIsProcessing(false);
      }, 500);
    } catch (error) {
      clearInterval(progressInterval);
      setIsProcessing(false);
      setProcessError(
        error instanceof Error ? error.message : "Processing failed"
      );
      setStep("preview");
    }
  }, [previewData]);

  // Reset everything
  const handleReset = useCallback(() => {
    setStep("upload");
    setPreviewData(null);
    setResult(null);
    setUploadError(undefined);
    setProcessError(undefined);
    setCurrentBatch(0);
    setTotalBatches(0);
  }, []);

  // Go back to upload
  const handleBackToUpload = useCallback(() => {
    setStep("upload");
    setPreviewData(null);
    setUploadError(undefined);
    setProcessError(undefined);
  }, []);

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.logoRow}>
          <div className={styles.logo}>
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
              <rect width="32" height="32" rx="8" fill="var(--color-accent)"/>
              <path d="M8 22V14L16 10L24 14V22L16 26L8 22Z" fill="white" fillOpacity="0.9"/>
              <path d="M16 10V18M8 14L16 18L24 14" stroke="white" strokeWidth="1.5" strokeOpacity="0.5"/>
            </svg>
          </div>
          <div>
            <h1 className={styles.title}>CSV Importer</h1>
            <p className={styles.subtitle}>
              AI-powered lead import for GrowEasy CRM
            </p>
          </div>
        </div>
      </div>

      {/* Step Indicator */}
      <StepIndicator currentStep={step} />

      {/* Step Content */}
      <div className={styles.content}>
        {/* Step 1: Upload */}
        {step === "upload" && (
          <div className={styles.stepContent}>
            <div className={styles.stepHeader}>
              <h2 className={styles.stepTitle}>Upload Your CSV File</h2>
              <p className={styles.stepDescription}>
                Upload any CSV file — Facebook leads, Google Ads exports, CRM data, or custom spreadsheets.
                Our AI will intelligently map your columns to GrowEasy CRM format.
              </p>
            </div>
            <UploadZone
              onFileSelect={handleFileSelect}
              isLoading={isUploading}
              error={uploadError}
            />
          </div>
        )}

        {/* Step 2: Preview */}
        {step === "preview" && previewData && (
          <div className={styles.stepContent}>
            <div className={styles.stepHeader}>
              <h2 className={styles.stepTitle}>Preview Uploaded Data</h2>
              <p className={styles.stepDescription}>
                Review the data from <strong>{previewData.fileName}</strong> before importing.
                {" "}{previewData.totalRows} record{previewData.totalRows !== 1 ? "s" : ""} found.
              </p>
            </div>

            {processError && (
              <div className={styles.errorBanner}>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.5"/>
                  <path d="M8 5V8.5M8 10.5V10.51" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
                <div>
                  <strong>Processing failed:</strong> {processError}
                </div>
              </div>
            )}

            <DataTable
              headers={previewData.headers}
              records={previewData.records}
              maxHeight="450px"
            />

            <div className={styles.previewActions}>
              <button className="btn btn-ghost" onClick={handleBackToUpload}>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M10 4L6 8L10 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                Back
              </button>
              <button
                className="btn btn-primary btn-lg"
                onClick={handleConfirmImport}
                disabled={isProcessing}
              >
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                  <path d="M3 9L7.5 13.5L15 4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                Confirm Import ({previewData.totalRows} records)
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Processing */}
        {step === "processing" && (
          <div className={styles.stepContent}>
            <ProgressBar
              currentBatch={currentBatch}
              totalBatches={totalBatches}
              totalRecords={previewData?.totalRows ?? 0}
            />
          </div>
        )}

        {/* Step 4: Results */}
        {step === "results" && result && (
          <div className={styles.stepContent}>
            <div className={styles.stepHeader}>
              <h2 className={styles.stepTitle}>Import Complete! 🎉</h2>
              <p className={styles.stepDescription}>
                Your CSV has been processed and mapped to GrowEasy CRM format.
              </p>
            </div>
            <ResultsView result={result} onReset={handleReset} />
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className={styles.footer}>
        <span>Powered by</span>
        <a href="https://groweasy.ai" target="_blank" rel="noopener noreferrer">
          GrowEasy
        </a>
        <span>•</span>
        <span>AI by Gemini</span>
      </footer>
    </div>
  );
}
