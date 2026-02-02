"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FileUploader } from "@/components/file-uploader";
import { Button } from "@/components/ui/button";
import { usePayroll } from "@/lib/context";
import type { RawLoadData } from "@/lib/types";

export default function UploadPage() {
  const router = useRouter();
  const { processRawData } = usePayroll();
  const [isReady, setIsReady] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleFileProcessed = (data: RawLoadData[]) => {
    processRawData(data);
    setIsReady(true);
  };

  const handleContinue = () => {
    router.push("/dashboard");
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 py-12 px-4">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold text-slate-900 dark:text-slate-50">
            Driver Payroll System
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-400">
            Upload your trip data to get started
          </p>
        </div>

        {/* File uploader */}
        <FileUploader
          onFileProcessed={handleFileProcessed}
          onLoading={setIsLoading}
        />

        {/* Continue button */}
        {isReady && (
          <div className="flex justify-center">
            <Button
              onClick={handleContinue}
              size="lg"
              disabled={isLoading}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              Parse & Continue to Dashboard
            </Button>
          </div>
        )}
      </div>
    </main>
  );
}
