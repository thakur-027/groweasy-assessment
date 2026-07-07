"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import styles from "./DataTable.module.css";

interface DataTableProps {
  headers: string[];
  records: Record<string, string>[];
  maxHeight?: string;
  emptyMessage?: string;
  rowHighlight?: (record: Record<string, string>, index: number) => string | undefined;
}

const ROW_HEIGHT = 44;
const BUFFER_ROWS = 10;

export default function DataTable({
  headers,
  records,
  maxHeight = "500px",
  emptyMessage = "No data to display",
  rowHighlight,
}: DataTableProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [containerHeight, setContainerHeight] = useState(500);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setContainerHeight(entry.contentRect.height);
      }
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    setScrollTop(e.currentTarget.scrollTop);
  }, []);

  // Calculate visible range for virtualization
  const totalHeight = records.length * ROW_HEIGHT;
  const startIndex = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - BUFFER_ROWS);
  const visibleCount = Math.ceil(containerHeight / ROW_HEIGHT) + BUFFER_ROWS * 2;
  const endIndex = Math.min(records.length, startIndex + visibleCount);
  const offsetY = startIndex * ROW_HEIGHT;

  // Only virtualize if we have more than 100 rows
  const shouldVirtualize = records.length > 100;
  const displayRecords = shouldVirtualize
    ? records.slice(startIndex, endIndex)
    : records;

  if (records.length === 0) {
    return (
      <div className={styles.empty}>
        <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
          <path d="M8 12H40M8 24H32M8 36H24" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.3"/>
        </svg>
        <p>{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.tableInfo}>
        <span className={styles.rowCount}>{records.length} row{records.length !== 1 ? "s" : ""}</span>
        <span className={styles.colCount}>{headers.length} column{headers.length !== 1 ? "s" : ""}</span>
      </div>
      <div
        ref={containerRef}
        className={styles.container}
        style={{ maxHeight }}
        onScroll={handleScroll}
      >
        <table className={styles.table}>
          <thead className={styles.thead}>
            <tr>
              <th className={`${styles.th} ${styles.rowNumHeader}`}>#</th>
              {headers.map((header) => (
                <th key={header} className={styles.th}>
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shouldVirtualize && (
              <tr style={{ height: offsetY }} aria-hidden="true">
                <td colSpan={headers.length + 1} />
              </tr>
            )}
            {displayRecords.map((record, i) => {
              const actualIndex = shouldVirtualize ? startIndex + i : i;
              const highlight = rowHighlight?.(record, actualIndex);
              return (
                <tr
                  key={actualIndex}
                  className={`${styles.tr} ${highlight ? styles[highlight] || "" : ""}`}
                  style={{ height: ROW_HEIGHT }}
                >
                  <td className={`${styles.td} ${styles.rowNum}`}>{actualIndex + 1}</td>
                  {headers.map((header) => (
                    <td key={header} className={styles.td} title={record[header] || ""}>
                      {record[header] || "—"}
                    </td>
                  ))}
                </tr>
              );
            })}
            {shouldVirtualize && (
              <tr style={{ height: totalHeight - offsetY - displayRecords.length * ROW_HEIGHT }} aria-hidden="true">
                <td colSpan={headers.length + 1} />
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
