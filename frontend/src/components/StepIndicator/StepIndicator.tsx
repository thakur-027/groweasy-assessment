"use client";

import React from "react";
import type { AppStep } from "@/lib/types";
import styles from "./StepIndicator.module.css";

interface StepInfo {
  key: AppStep;
  label: string;
  icon: string;
}

const STEPS: StepInfo[] = [
  { key: "upload", label: "Upload CSV", icon: "📁" },
  { key: "preview", label: "Preview Data", icon: "👁" },
  { key: "processing", label: "AI Processing", icon: "🤖" },
  { key: "results", label: "Results", icon: "✅" },
];

interface StepIndicatorProps {
  currentStep: AppStep;
}

export default function StepIndicator({ currentStep }: StepIndicatorProps) {
  const currentIndex = STEPS.findIndex((s) => s.key === currentStep);

  return (
    <div className={styles.container}>
      {STEPS.map((step, index) => {
        const isCompleted = index < currentIndex;
        const isActive = index === currentIndex;
        const isUpcoming = index > currentIndex;

        return (
          <React.Fragment key={step.key}>
            <div
              className={`${styles.step} ${isCompleted ? styles.completed : ""} ${isActive ? styles.active : ""} ${isUpcoming ? styles.upcoming : ""}`}
            >
              <div className={styles.circle}>
                {isCompleted ? (
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path d="M3 8L6.5 11.5L13 4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                ) : (
                  <span className={styles.icon}>{step.icon}</span>
                )}
              </div>
              <span className={styles.label}>{step.label}</span>
            </div>
            {index < STEPS.length - 1 && (
              <div
                className={`${styles.connector} ${index < currentIndex ? styles.connectorCompleted : ""}`}
              />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}
