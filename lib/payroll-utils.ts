import type { Load, PayrollItem, PayrollState } from "./types";

function safeDate(dateStr: string) {
  const d = new Date(dateStr);
  return isNaN(d.getTime()) ? null : d;
}

/**
 * Filter loads based on current filter state
 */
export function filterLoads(
  loads: Load[],
  filters: PayrollState["filters"],
  selectedDriver: string | null
): Load[] {
  return loads.filter((load) => {
    // Driver filter
    if (selectedDriver && load.driverName !== selectedDriver) {
      return false;
    }

    // Status filter
    if (filters.status !== "All" && load.status !== filters.status) {
      return false;
    }

    // Driver type filter
    if (filters.driverType !== "All" && load.driverType !== filters.driverType) {
      return false;
    }

    // Show completed only
    if (filters.showCompletedOnly && load.status !== "Completed") {
      return false;
    }

    // Date range filter (using pickup date)
    const pickup = safeDate(load.pickupDate);

    if (filters.dateRange.start && pickup) {
      const startDate = new Date(filters.dateRange.start);
      if (!isNaN(startDate.getTime()) && pickup < startDate) {
        return false;
      }
    }

    if (filters.dateRange.end && pickup) {
      const endDate = new Date(filters.dateRange.end);
      if (!isNaN(endDate.getTime())) {
        endDate.setHours(23, 59, 59, 999);
        if (pickup > endDate) {
          return false;
        }
      }
    }

    // Search filter
    if (filters.searchQuery.trim()) {
      const q = filters.searchQuery.toLowerCase();
      const blob = `
        ${load.loadId}
        ${load.blockId}
        ${load.tripId}
        ${load.driverName}
        ${load.pickupLocation}
        ${load.deliveryLocation}
      `.toLowerCase();

      if (!blob.includes(q)) return false;
    }

    return true;
  });
}

/**
 * Calculate payroll items for filtered loads
 */
export function calculatePayroll(loads: Load[], percent: number): PayrollItem[] {
  return loads.map((load) => ({
    load,
    percent,
    driverPay: Number(((load.rate * percent) / 100).toFixed(2)),
  }));
}

/**
 * Calculate totals from payroll items
 */
export function calculateTotals(items: PayrollItem[]) {
  const subtotal = items.reduce((sum, i) => sum + i.driverPay, 0);
  return { subtotal: Number(subtotal.toFixed(2)) };
}

/**
 * Calculate total deductions
 */
export function calculateTotalDeductions(deductions: PayrollState["deductions"]) {
  return Object.values(deductions).reduce((sum, v) => sum + v, 0);
}

/**
 * Calculate grand total
 */
export function calculateGrandTotal(
  subtotal: number,
  deductions: PayrollState["deductions"]
) {
  return Number((subtotal - calculateTotalDeductions(deductions)).toFixed(2));
}

/**
 * Get work period dates from loads
 */
export function getWorkPeriod(loads: Load[]): { start: string; end: string } {
  if (loads.length === 0) return { start: "", end: "" };

  const dates = loads
    .flatMap((load) => [load.pickupDate, load.deliveryDate])
    .filter((d) => d)
    .map((d) => new Date(d))
    .filter((d) => !isNaN(d.getTime()))
    .sort((a, b) => a.getTime() - b.getTime());

  return {
    start: dates[0]?.toISOString().split("T")[0] || "",
    end: dates[dates.length - 1]?.toISOString().split("T")[0] || "",
  };
}

/**
 * Format currency value (needed by load-table.tsx)
 */
export function formatCurrency(value: number, currency: string = "USD"): string {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
    }).format(value);
  } catch {
    // fallback (if currency code is invalid)
    return `$${Number(value).toFixed(2)}`;
  }
}

/**
 * Format date (needed by load-table.tsx)
 * Your CSV dates look like 12/28/2025 (MM/DD/YYYY), JS parses it ok in most environments.
 */
export function formatDate(dateString: string): string {
  if (!dateString) return "";
  const d = new Date(dateString);
  if (isNaN(d.getTime())) return dateString;

  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

/**
 * Export payroll to CSV
 */
export function generatePayrollCSV(
  payrollItems: PayrollItem[],
  subtotal: number,
  deductions: PayrollState["deductions"],
  workPeriod: { start: string; end: string },
  driverName: string,
  percent: number
): string {
  const headers = [
    "Driver Name",
    "Work Period Start",
    "Work Period End",
    "Load #",
    "Pickup Date",
    "Pickup Location",
    "Delivery Date",
    "Delivery Location",
    "Rate",
    "Percent",
    "Driver Pay",
    "Status",
    "Driver Type",
  ];

  const rows = payrollItems.map((item) => [
    driverName,
    workPeriod.start,
    workPeriod.end,
    item.load.id || item.load.loadId || item.load.blockId || item.load.tripId,
    formatDate(item.load.pickupDate),
    item.load.pickupLocation,
    formatDate(item.load.deliveryDate),
    item.load.deliveryLocation,
    item.load.rate.toFixed(2),
    item.percent.toFixed(2),
    item.driverPay.toFixed(2),
    item.load.status,
    item.load.driverType,
  ]);

  // Add summary rows
  const totalDeductions = calculateTotalDeductions(deductions);
  const grandTotal = subtotal - totalDeductions;

  rows.push([]);
  rows.push(["Subtotal", "", "", "", "", "", "", "", "", "", subtotal.toFixed(2)]);
  rows.push(["Fuel", "", "", "", "", "", "", "", "", "", deductions.fuel.toFixed(2)]);
  rows.push(["ELD", "", "", "", "", "", "", "", "", "", deductions.eld.toFixed(2)]);
  rows.push(["Insurance", "", "", "", "", "", "", "", "", "", deductions.insurance.toFixed(2)]);
  rows.push(["IFTA", "", "", "", "", "", "", "", "", "", deductions.ifta.toFixed(2)]);
  rows.push(["Admin", "", "", "", "", "", "", "", "", "", deductions.admin.toFixed(2)]);
  rows.push(["Grand Total", "", "", "", "", "", "", "", "", "", grandTotal.toFixed(2)]);

  return [headers, ...rows]
    .map((row) => row.map((cell) => `"${String(cell ?? "")}"`).join(","))
    .join("\n");
}
