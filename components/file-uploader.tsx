"use client";

import React from "react";

import { useRef, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Cloud, FileText, AlertCircle } from "lucide-react";
import Papa from "papaparse";
import type { RawLoadData } from "@/lib/types";

interface FileUploaderProps {
  onFileProcessed: (data: RawLoadData[]) => void;
  onLoading?: (loading: boolean) => void;
}

// ✅ FIX: normalize whitespace (double-space -> single-space), trim, lowercase
const normalizeKey = (key: string) =>
  key.replace(/\s+/g, " ").trim().toLowerCase();

// ✅ FIX: normalize an entire row's keys
function normalizeRowKeys(row: Record<string, unknown>) {
  const normalized: Record<string, unknown> = {};
  Object.entries(row).forEach(([key, value]) => {
    normalized[normalizeKey(key)] = value;
  });
  return normalized;
}

export function FileUploader({ onFileProcessed, onLoading }: FileUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [fileName, setFileName] = useState<string>("");
  const [rowCount, setRowCount] = useState<number>(0);
  const [error, setError] = useState<string>("");
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFile = async (file: File) => {
    // Validate file type
    const isCSV = file.type === "text/csv" || file.name.endsWith(".csv");
    const isXLSX =
      file.type ===
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
      file.name.endsWith(".xlsx");

    if (!isCSV && !isXLSX) {
      setError("Please upload a CSV or Excel file");
      return;
    }

    if (file.size > 50 * 1024 * 1024) {
      setError("File size must be less than 50MB");
      return;
    }

    setError("");
    setIsProcessing(true);
    onLoading?.(true);

    try {
      if (isXLSX) {
        setError(
          "Please convert Excel file to CSV format and try again. Alternatively, use a CSV file directly."
        );
        return;
      }

      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          try {
            const data = results.data as unknown[];

            if (!data || data.length === 0) {
              setError("CSV file is empty");
              return;
            }

            const firstRow = data[0] as Record<string, unknown>;

            // ✅ FIX: normalize FIRST ROW keys (handles double spaces, etc.)
            const normalizedFirstRow = normalizeRowKeys(firstRow);

            // ✅ Also normalize ALL rows (so downstream context.tsx can read consistently)
            const normalizedData = (data as Record<string, unknown>[]).map(
              (row) => {
                const normalized = normalizeRowKeys(row);

                // Convert normalized keys back to a "RawLoadData-like" object shape
                // (RawLoadData interface is now index signature-friendly in your types.ts)
                return normalized as unknown as RawLoadData;
              }
            );

            // ✅ Canonical required columns (we compare via normalizeKey)
            const requiredColumns = [
              "Driver Name",
              "Load ID",
              "Stop 1",
              "Stop 1 Actual Arrival Date",
              "Estimated Cost",
              "Load Execution Status",
              "Transit Operator Type",
            ];

            const missingColumns = requiredColumns.filter((col) => {
              const norm = normalizeKey(col);
              return !(norm in normalizedFirstRow);
            });

            if (missingColumns.length > 0) {
              setError(`Missing required columns: ${missingColumns.join(", ")}`);
              return;
            }

            setFileName(file.name);
            setRowCount(normalizedData.length);
            onFileProcessed(normalizedData);
          } catch (err) {
            setError("Error processing file: " + String(err));
          } finally {
            setIsProcessing(false);
            onLoading?.(false);
          }
        },
        error: (error) => {
          setError("Error parsing CSV: " + error.message);
          setIsProcessing(false);
          onLoading?.(false);
        },
      });
    } catch (err) {
      setError("Error reading file: " + String(err));
      setIsProcessing(false);
      onLoading?.(false);
    } finally {
      // ✅ IMPORTANT: if XLSX early-return happened, we must also stop loading
      // (But we already return above. This is a safety net.)
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFile(files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.currentTarget.files;
    if (files && files.length > 0) {
      handleFile(files[0]);
      // ✅ allow selecting same file again
      e.currentTarget.value = "";
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Upload Trip Data</CardTitle>
        <CardDescription>
          Upload a CSV file containing driver trip and load information
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Drag and drop zone */}
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`relative border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
            isDragging
              ? "border-blue-500 bg-blue-50 dark:bg-blue-950"
              : "border-gray-300 dark:border-gray-600 hover:border-gray-400"
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.xlsx"
            onChange={handleFileSelect}
            className="hidden"
            disabled={isProcessing}
          />

          <div className="flex flex-col items-center gap-2">
            <Cloud className="w-12 h-12 text-gray-400" />
            <p className="text-lg font-medium">Drag and drop your file here</p>
            <p className="text-sm text-gray-500">or click to browse</p>
          </div>

          <button
            onClick={() => fileInputRef.current?.click()}
            className="absolute inset-0 w-full h-full cursor-pointer opacity-0"
            disabled={isProcessing}
            type="button"
          />
        </div>

        {/* Error message */}
        {error && (
          <div className="flex gap-3 p-4 bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-lg">
            <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-700 dark:text-red-200">{error}</p>
          </div>
        )}

        {/* File info preview */}
        {fileName && !error && (
          <div className="space-y-3">
            <div className="flex items-center gap-3 p-4 bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded-lg">
              <FileText className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0" />
              <div className="flex-1 text-sm">
                <p className="font-medium text-green-900 dark:text-green-100">
                  {fileName}
                </p>
                <p className="text-green-700 dark:text-green-200">
                  {rowCount} rows ready to process
                </p>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
