"use client";

import React, { createContext, useContext, useState, useCallback } from "react";
import type { Load, PayrollState, RawLoadData } from "./types";

interface PayrollContextType extends PayrollState {
  setLoads: (loads: Load[]) => void;
  setSelectedDriver: (driver: string | null) => void;
  setPayrollPercent: (percent: number) => void;
  setDeductions: (deductions: PayrollState["deductions"]) => void;
  updateFilters: (
    filters: Partial<PayrollState["filters"]>
  ) => void;
  processRawData: (data: RawLoadData[]) => void;
}

const PayrollContext = createContext<PayrollContextType | undefined>(undefined);

const initialState: PayrollState = {
  loads: [],
  drivers: [],
  selectedDriver: null,
  payrollPercent: 90,
  deductions: {
    fuel: 0,
    eld: 0,
    insurance: 0,
    ifta: 0,
    admin: 0,
  },
  filters: {
    searchQuery: "",
    dateRange: {
      start: null,
      end: null,
    },
    status: "Completed",
    driverType: "All",
    showCompletedOnly: true,
  },
};

// ---------- HELPERS ----------
function normalize(str: string) {
  return str.replace(/\s+/g, " ").trim().toLowerCase();
}

function getField(row: Record<string, string>, names: string[]) {
  const normalizedRow: Record<string, string> = {};
  Object.keys(row).forEach((key) => {
    normalizedRow[normalize(key)] = row[key];
  });

  for (const name of names) {
    const val = normalizedRow[normalize(name)];
    if (val && String(val).trim() !== "") {
      return String(val).trim();
    }
  }
  return "";
}

// ---------- PROVIDER ----------
export function PayrollProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [state, setState] = useState<PayrollState>(initialState);

  const setLoads = useCallback((loads: Load[]) => {
    setState((prev) => ({ ...prev, loads }));
  }, []);

  const setSelectedDriver = useCallback((driver: string | null) => {
    setState((prev) => ({ ...prev, selectedDriver: driver }));
  }, []);

  const setPayrollPercent = useCallback((percent: number) => {
    setState((prev) => ({ ...prev, payrollPercent: percent }));
  }, []);

  const setDeductions = useCallback(
    (deductions: PayrollState["deductions"]) => {
      setState((prev) => ({ ...prev, deductions }));
    },
    []
  );

  const updateFilters = useCallback(
    (filters: Partial<PayrollState["filters"]>) => {
      setState((prev) => ({
        ...prev,
        filters: { ...prev.filters, ...filters },
      }));
    },
    []
  );

  // ---------- CORE PARSER ----------
  const processRawData = useCallback((rawData: RawLoadData[]) => {
    const allLoads: Load[] = [];

    rawData.forEach((row) => {
      const driverRaw = getField(row, ["Driver Name"]);
      if (!driverRaw) return;

      const loadId = getField(row, ["Load ID", "Block ID", "Trip ID"]);
      const blockId = getField(row, ["Block ID"]);
      const tripId = getField(row, ["Trip ID"]);

      const statusRaw = getField(row, [
        "Load Execution Status",
        "Trip Stage",
        "Status",
      ]);

      const driverTypeRaw = getField(row, [
        "Transit Operator Type",
        "Driver Type",
      ]);

      // ---- PICKUP ----
      const pickupLocation = getField(row, ["Stop 1"]);
      const pickupDate = getField(row, [
        "Stop 1 Actual Arrival Date",
        "Stop 1 Planned Arrival Date",
      ]);

      // ---- DELIVERY (LAST STOP) ----
      const stop5 = getField(row, ["Stop 5"]);
      const stop4 = getField(row, ["Stop 4"]);
      const stop3 = getField(row, ["Stop 3"]);
      const stop2 = getField(row, ["Stop 2"]);

      const deliveryLocation =
        stop5 || stop4 || stop3 || stop2 || pickupLocation;

      const deliveryDate = getField(row, [
        "Stop 5 Actual Arrival Date",
        "Stop 4 Actual Arrival Date",
        "Stop 3 Actual Arrival Date",
        "Stop 2 Actual Arrival Date",
        "Stop 1 Actual Arrival Date",
        "Stop 1 Planned Arrival Date",
      ]);

      // ---- RATE ----
      const rawRate = getField(row, [
        "Estimated Cost",
        "Rate",
        "Total Cost",
      ]);

      const currency = getField(row, ["Currency"]) || "USD";
      const rate = Number(rawRate.replace(/[^0-9.]/g, ""));

      if (!loadId || isNaN(rate)) return;

      // ---- STATUS NORMALIZE ----
      const status =
        statusRaw.toLowerCase().includes("complete")
          ? "Completed"
          : statusRaw.toLowerCase().includes("cancel")
          ? "Cancelled"
          : "Unknown";

      // ---- DRIVER TYPE ----
      const driverType =
        driverTypeRaw === "Single Driver"
          ? "Single Driver"
          : driverTypeRaw === "Team Driver"
          ? "Team Driver"
          : "Unknown";

      // ---- TEAM SPLIT ----
      const driverNames = driverRaw
        .split(";")
        .map((d) => d.trim())
        .filter(Boolean);

      driverNames.forEach((driverName) => {
        const load: Load = {
          id: `${loadId}-${driverName}`,
          loadId,
          blockId,
          tripId,
          driverName,
          pickupLocation,
          pickupDate,
          deliveryLocation,
          deliveryDate,
          rate,
          currency,
          status,
          driverType,
        };

        allLoads.push(load);
      });
    });

    const drivers = Array.from(
      new Set(allLoads.map((l) => l.driverName))
    ).sort();

    setState((prev) => ({
      ...prev,
      loads: allLoads,
      drivers,
      selectedDriver: drivers[0] || null,
    }));
  }, []);

  const value: PayrollContextType = {
    ...state,
    setLoads,
    setSelectedDriver,
    setPayrollPercent,
    setDeductions,
    updateFilters,
    processRawData,
  };

  return (
    <PayrollContext.Provider value={value}>
      {children}
    </PayrollContext.Provider>
  );
}

export function usePayroll() {
  const context = useContext(PayrollContext);
  if (!context) {
    throw new Error("usePayroll must be used within PayrollProvider");
  }
  return context;
}
