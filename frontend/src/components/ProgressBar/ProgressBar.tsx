"use client";

import React from "react";
import styles from "./ProgressBar.module.css";

interface ProgressBarProps {
  currentBatch: number;
  totalBatches: number;
  totalRecords: number;
}

export default function ProgressBar({
  currentBatch,
  totalBatches,
  totalRecords,
}: ProgressBarProps) {
  const progress = totalBatches > 0 ? (currentBatch / totalBatches) * 100 : 0;
  const processedRecords = Math.min(currentBatch * 25, totalRecords);

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.iconPulse}>
          <span className={styles.aiIcon}>🤖</span>
        </div>
        <div className={styles.headerText}>
          <h3 className={styles.title}>AI Processing in Progress</h3>
          <p className={styles.subtitle}>
            Gemini is intelligently mapping your data to CRM format
          </p>
        </div>
      </div>

      <div className={styles.progressWrapper}>
        <div className={styles.progressTrack}>
          <div
            className={styles.progressFill}
            style={{ width: `${progress}%` }}
          />
          <div className={styles.progressShimmer} style={{ width: `${progress}%` }} />
        </div>
        <span className={styles.progressPercent}>{Math.round(progress)}%</span>
      </div>

      <div className={styles.stats}>
        <div className={styles.stat}>
          <span className={styles.statLabel}>Batch</span>
          <span className={styles.statValue}>
            {currentBatch} / {totalBatches}
          </span>
        </div>
        <div className={styles.statDivider} />
        <div className={styles.stat}>
          <span className={styles.statLabel}>Records Processed</span>
          <span className={styles.statValue}>
            ~{processedRecords} / {totalRecords}
          </span>
        </div>
        <div className={styles.statDivider} />
        <div className={styles.stat}>
          <span className={styles.statLabel}>Status</span>
          <span className={`${styles.statValue} ${styles.statActive}`}>
            <span className={styles.activeDot} />
            Extracting
          </span>
        </div>
      </div>

      <div className={styles.tips}>
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <circle cx="7" cy="7" r="6" stroke="currentColor" strokeWidth="1.5"/>
          <path d="M7 4.5V7.5M7 9.5V9.51" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
        </svg>
        <span>Processing time depends on the number of records. Each batch is processed with retry logic for reliability.</span>
      </div>
    </div>
  );
}
