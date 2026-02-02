"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { usePayroll } from "@/lib/context";
import { ReportPreview } from "@/components/report-preview";
import { filterLoads } from "@/lib/payroll-utils";
import { ArrowLeft } from "lucide-react";

export default function ReportPage() {
  const router = useRouter();
  const { loads, filters, selectedDriver } = usePayroll();

  // Filter loads based on current state
  const filteredLoads = filterLoads(loads, filters, selectedDriver);

  const handlePrint = () => {
    window.print();
  };

  const handleBack = () => {
    router.back();
  };

  if (loads.length === 0) {
    return (
      <main className="min-h-screen bg-gray-50 dark:bg-slate-950 flex items-center justify-center">
        <div className="text-center space-y-4">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            No data available
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            Please go back and load your payroll data first.
          </p>
          <Button onClick={() => router.push("/upload")}>
            Go to Upload
          </Button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 dark:bg-slate-950 py-8 px-4">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleBack}
            className="gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </Button>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Payroll Report
          </h1>
        </div>

        {/* Report preview */}
        <ReportPreview
          loads={filteredLoads}
          onPrint={handlePrint}
          onBack={handleBack}
        />
      </div>
    </main>
  );
}
