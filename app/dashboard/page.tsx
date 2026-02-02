"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { usePayroll } from "@/lib/context";
import { FilterBar } from "@/components/filter-bar";
import { DriverSelector } from "@/components/driver-selector";
import { LoadTable } from "@/components/load-table";
import { SummaryPanel } from "@/components/summary-panel";
import { filterLoads, generatePayrollCSV, getWorkPeriod } from "@/lib/payroll-utils";
import { ArrowLeft } from "lucide-react";

export default function DashboardPage() {
  const router = useRouter();
  const { loads, selectedDriver, filters, payrollPercent, deductions } = usePayroll();
  const [showSidebar, setShowSidebar] = useState(true);

  // Filter loads based on current state
  const filteredLoads = useMemo(
    () => filterLoads(loads, filters, selectedDriver),
    [loads, filters, selectedDriver]
  );

  const handleExport = () => {
    if (!selectedDriver) {
      alert("Please select a driver first");
      return;
    }

    const workPeriod = getWorkPeriod(filteredLoads);
    const csv = generatePayrollCSV(
      filteredLoads.map((load) => ({
        load,
        percent: payrollPercent,
        driverPay: (load.rate * payrollPercent) / 100,
      })),
      filteredLoads.reduce((sum, load) => sum + (load.rate * payrollPercent) / 100, 0),
      deductions,
      workPeriod,
      selectedDriver,
      payrollPercent
    );

    // Download CSV
    const element = document.createElement("a");
    const file = new Blob([csv], { type: "text/csv" });
    element.href = URL.createObjectURL(file);
    element.download = `payroll-${selectedDriver}-${new Date().toISOString().split("T")[0]}.csv`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleViewReport = () => {
    router.push("/report");
  };

  if (loads.length === 0) {
    return (
      <main className="min-h-screen bg-gray-50 dark:bg-slate-950 flex items-center justify-center">
        <div className="text-center space-y-4">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            No data loaded
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            Please upload a CSV file to get started
          </p>
          <Button onClick={() => router.push("/upload")}>
            Go to Upload
          </Button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 dark:bg-slate-950 flex flex-col">
      {/* Filter bar */}
      <FilterBar onExport={handleExport} />

      {/* Main content */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Sidebar - Driver selector */}
        {showSidebar && <DriverSelector />}

        {/* Main content area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Header */}
          <div className="px-6 py-4 border-b border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                Payroll Overview
              </h1>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {filteredLoads.length} load{filteredLoads.length !== 1 ? "s" : ""} found
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={handleViewReport}
                size="sm"
              >
                View Report
              </Button>
              <Button
                variant="outline"
                onClick={() => router.push("/upload")}
                size="sm"
                className="gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                Upload New
              </Button>
            </div>
          </div>

          {/* Table */}
          <div className="flex-1 overflow-auto">
            <div className="p-6">
              <LoadTable loads={filteredLoads} />
            </div>
          </div>
        </div>
      </div>

      {/* Summary panel */}
      <SummaryPanel loads={filteredLoads} />
    </main>
  );
}
