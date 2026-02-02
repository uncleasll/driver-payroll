"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { usePayroll } from "@/lib/context";
import {
  calculatePayroll,
  calculateTotalDeductions,
  calculateGrandTotal,
  formatCurrency,
} from "@/lib/payroll-utils";
import type { Load } from "@/lib/types";

interface SummaryPanelProps {
  loads: Load[];
}

export function SummaryPanel({ loads }: SummaryPanelProps) {
  const { payrollPercent, deductions } = usePayroll();

  const payrollItems = calculatePayroll(loads, payrollPercent);
  const subtotal = payrollItems.reduce((sum, item) => sum + item.driverPay, 0);
  const totalDeductions = calculateTotalDeductions(deductions);
  const grandTotal = calculateGrandTotal(subtotal, deductions);

  return (
    <div className="sticky bottom-0 z-30 bg-white dark:bg-slate-950 border-t border-gray-200 dark:border-slate-800 shadow-lg">
      <div className="px-6 py-4">
        <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
          {/* Subtotal */}
          <div className="space-y-1">
            <p className="text-xs font-medium text-gray-600 dark:text-gray-400 uppercase">
              Subtotal
            </p>
            <p className="text-lg font-bold text-gray-900 dark:text-white">
              {formatCurrency(subtotal)}
            </p>
          </div>

          {/* Deductions breakdown */}
          {(
            [
              { key: "fuel", label: "Fuel" },
              { key: "eld", label: "ELD" },
              { key: "insurance", label: "Insurance" },
              { key: "ifta", label: "IFTA" },
              { key: "admin", label: "Admin" },
            ] as const
          ).map(({ key, label }) => (
            <div key={key} className="space-y-1">
              <p className="text-xs font-medium text-gray-600 dark:text-gray-400 uppercase">
                {label}
              </p>
              <p className="text-lg font-bold text-red-600 dark:text-red-400">
                -{formatCurrency(deductions[key])}
              </p>
            </div>
          ))}
        </div>

        {/* Grand total */}
        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-slate-800 flex items-center justify-between bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900 rounded-lg p-4">
          <p className="text-lg font-bold text-blue-900 dark:text-blue-50">
            Grand Total
          </p>
          <p
            className={`text-2xl font-bold ${
              grandTotal >= 0
                ? "text-green-600 dark:text-green-400"
                : "text-red-600 dark:text-red-400"
            }`}
          >
            {formatCurrency(grandTotal)}
          </p>
        </div>
      </div>
    </div>
  );
}
