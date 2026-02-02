"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { usePayroll } from "@/lib/context";

export function DriverSelector() {
  const {
    drivers,
    selectedDriver,
    setSelectedDriver,
    payrollPercent,
    setPayrollPercent,
    deductions,
    setDeductions,
  } = usePayroll();

  return (
    <aside className="w-full lg:w-80 bg-white dark:bg-slate-900 border-b lg:border-b-0 lg:border-r border-gray-200 dark:border-slate-800 p-6 space-y-6">
      {/* Driver selector */}
      <div className="space-y-3">
        <Label htmlFor="driver" className="font-semibold">
          Select Driver
        </Label>
        <Select value={selectedDriver || ""} onValueChange={setSelectedDriver}>
          <SelectTrigger id="driver">
            <SelectValue placeholder="Choose a driver" />
          </SelectTrigger>
          <SelectContent>
            {drivers.map((driver) => (
              <SelectItem key={driver} value={driver}>
                {driver}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Payroll percent */}
      <div className="space-y-3">
        <Label htmlFor="percent" className="font-semibold">
          Payroll Percent
        </Label>
        <div className="flex items-center gap-2">
          <Input
            id="percent"
            type="number"
            min="0"
            max="100"
            value={payrollPercent}
            onChange={(e) => setPayrollPercent(parseFloat(e.target.value) || 0)}
            className="flex-1"
          />
          <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
            %
          </span>
        </div>
      </div>

      {/* Deductions */}
      <div className="space-y-3">
        <h3 className="font-semibold">Recurring Deductions</h3>
        <div className="space-y-3">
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
              <Label
                htmlFor={`deduction-${key}`}
                className="text-sm text-gray-700 dark:text-gray-300"
              >
                {label}
              </Label>
              <Input
                id={`deduction-${key}`}
                type="number"
                min="0"
                step="0.01"
                value={deductions[key]}
                onChange={(e) =>
                  setDeductions({
                    ...deductions,
                    [key]: parseFloat(e.target.value) || 0,
                  })
                }
                placeholder="0.00"
              />
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}
