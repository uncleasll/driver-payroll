"use client";

import React, { useMemo, useState } from "react";
import type { Load } from "@/lib/types";
import {
  calculatePayroll,
  calculateTotals,
  calculateGrandTotal,
  calculateTotalDeductions,
  formatCurrency,
  formatDate,
  getWorkPeriod,
} from "@/lib/payroll-utils";
import { usePayroll } from "@/lib/context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Props = {
  loads: Load[];
  onPrint: () => void;
  onBack: () => void;
};

export function ReportPreview({ loads, onPrint }: Props) {
  const { payrollPercent, deductions, selectedDriver } = usePayroll();

  // USER-EDITABLE HEADER FIELDS
  const [driverAddress, setDriverAddress] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [companyAddress, setCompanyAddress] = useState("");
  const [companyPhone, setCompanyPhone] = useState("");
  const [companyEmail, setCompanyEmail] = useState("");

  const payrollItems = useMemo(
    () => calculatePayroll(loads, payrollPercent),
    [loads, payrollPercent]
  );

  const { subtotal } = useMemo(
    () => calculateTotals(payrollItems),
    [payrollItems]
  );

  const grandTotal = useMemo(
    () => calculateGrandTotal(subtotal, deductions),
    [subtotal, deductions]
  );

  const workPeriod = useMemo(() => getWorkPeriod(loads), [loads]);

  const totalDeductions = calculateTotalDeductions(deductions);

  return (
    <div className="space-y-6">
      {/* INPUT PANEL (NOT PRINTED) */}
      <div className="no-print bg-white dark:bg-slate-900 p-4 rounded-lg border space-y-4">
        <h3 className="font-semibold">Report Header Info</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <Input
            placeholder="Driver Address (Street, City, State, ZIP)"
            value={driverAddress}
            onChange={(e) => setDriverAddress(e.target.value)}
          />
          <Input
            placeholder="Company Name"
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
          />
          <Input
            placeholder="Company Address"
            value={companyAddress}
            onChange={(e) => setCompanyAddress(e.target.value)}
          />
          <Input
            placeholder="Company Phone"
            value={companyPhone}
            onChange={(e) => setCompanyPhone(e.target.value)}
          />
          <Input
            placeholder="Company Email"
            value={companyEmail}
            onChange={(e) => setCompanyEmail(e.target.value)}
          />
        </div>

        <div className="flex justify-end">
          <Button variant="outline" onClick={onPrint}>
            Print / Save PDF
          </Button>
        </div>
      </div>

      {/* ================= PRINT AREA ================= */}
      <div
        id="print-area"
        className="bg-white text-black rounded-md shadow-sm"
      >
        {/* Header */}
        <div className="px-10 pt-10">
          <div className="text-center text-2xl font-bold">
            Driver Pay Report
          </div>

          <div className="mt-6 flex justify-between gap-6 text-sm leading-6">
            <div className="w-1/2">
              <div className="font-semibold">
                {selectedDriver || "Driver"}
              </div>
              <pre className="whitespace-pre-wrap font-sans">
                {driverAddress || " "}
              </pre>
            </div>

            <div className="w-1/2 text-right">
              <div className="font-semibold">
                {companyName || " "}
              </div>
              <pre className="whitespace-pre-wrap font-sans">
                {companyAddress || " "}
              </pre>
              <div>{companyPhone}</div>
              <div>{companyEmail}</div>
            </div>
          </div>

          <div className="mt-8 text-center text-lg font-semibold">
            Work Period [{formatDate(workPeriod.start)}] ~ [
            {formatDate(workPeriod.end)}]
          </div>
        </div>

        {/* LOADS */}
        <div className="px-10 pb-10 pt-6 space-y-10">
          {payrollItems.map((item) => {
            const l = item.load;
            const driverPay = item.driverPay;

            return (
              <div key={l.id} className="w-full print-block">
                <table className="w-full border-collapse text-sm print-table">
                  <tbody>
                    <tr>
                      <td className="w-[110px] border border-gray-300 p-2 font-semibold">
                        Load #
                      </td>
                      <td className="border border-gray-300 p-2 font-semibold">
                        {l.loadId || l.blockId || l.tripId}
                      </td>
                    </tr>

                    <tr>
                      <td className="border border-gray-300 p-2 font-semibold">
                        Pickup:
                      </td>
                      <td className="border border-gray-300 p-2">
                        <span className="inline-block w-[110px]">
                          {formatDate(l.pickupDate)}
                        </span>
                        <span className="font-semibold">
                          {l.pickupLocation}
                        </span>
                      </td>
                    </tr>

                    <tr>
                      <td className="border border-gray-300 p-2 font-semibold">
                        Delivery:
                      </td>
                      <td className="border border-gray-300 p-2">
                        <span className="inline-block w-[110px]">
                          {formatDate(l.deliveryDate)}
                        </span>
                        <span className="font-semibold">
                          {l.deliveryLocation}
                        </span>
                      </td>
                    </tr>

                    <tr>
                      <td className="border border-gray-300 p-2 font-semibold">
                        Rate:
                      </td>
                      <td className="border border-gray-300 p-2">
                        <div className="flex items-center justify-between gap-4">
                          <div>
                            <span className="inline-block w-[110px]">
                              {formatCurrency(l.rate, l.currency)}
                            </span>
                            <span className="mx-2">×</span>
                            <span className="inline-block w-[60px]">
                              {item.percent}%
                            </span>
                            <span className="mx-2">=</span>
                          </div>
                          <div className="font-bold">
                            {formatCurrency(driverPay, l.currency)}
                          </div>
                        </div>
                      </td>
                    </tr>

                    <tr>
                      <td className="border border-gray-300 p-2 font-semibold">
                        Notes:
                      </td>
                      <td className="border border-gray-300 p-2">
                        <div className="flex items-center justify-between">
                          <div />
                          <div className="flex items-center gap-2 font-semibold">
                            <span>Total Pay:</span>
                            <span className="font-bold">
                              {formatCurrency(driverPay, l.currency)}
                            </span>
                          </div>
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            );
          })}

          {/* TOTALS */}
          <div className="mt-8 flex justify-end">
            <table className="w-[360px] border-collapse text-sm">
              <tbody>
                <tr>
                  <td className="border border-gray-300 p-2 font-semibold text-right">
                    Subtotal:
                  </td>
                  <td className="border border-gray-300 p-2 font-bold text-right">
                    {formatCurrency(subtotal, "USD")}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* DEDUCTIONS */}
          <div className="mt-6">
            <div className="border border-gray-300">
              <div className="px-3 py-2 font-semibold">
                Recurring Deduction
              </div>

              <table className="w-full border-collapse text-sm">
                <tbody>
                  {[
                    ["Fuel", deductions.fuel],
                    ["ELD", deductions.eld],
                    ["Insurance", deductions.insurance],
                    ["IFTA", deductions.ifta],
                    ["Admin", deductions.admin],
                  ].map(([label, value]) => (
                    <tr key={label}>
                      <td className="border-t border-gray-300 p-2">
                        {label}
                      </td>
                      <td className="border-t border-gray-300 p-2 text-right">
                        {formatCurrency(Number(value), "USD")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="flex justify-end border-t border-gray-300">
                <table className="w-[360px] border-collapse text-sm">
                  <tbody>
                    <tr>
                      <td className="p-2 font-semibold text-right">
                        Grand Total:
                      </td>
                      <td className="p-2 font-bold text-right">
                        {formatCurrency(grandTotal, "USD")}
                      </td>
                    </tr>
                    <tr>
                      <td className="p-2 text-right text-xs text-gray-600">
                        Total deductions:
                      </td>
                      <td className="p-2 text-right text-xs text-gray-600">
                        {formatCurrency(totalDeductions, "USD")}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
