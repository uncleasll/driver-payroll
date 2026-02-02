export interface RawLoadData {
  [key: string]: string;
}

// Processed load data
export interface Load {
  id: string;
  loadId: string;
  blockId: string;
  tripId: string;
  driverName: string;
  pickupLocation: string;
  pickupDate: string;
  deliveryLocation: string;
  deliveryDate: string;
  rate: number;
  currency: string;
  status: "Completed" | "Cancelled" | "Unknown";
  driverType: "Single Driver" | "Team Driver" | "Unknown";
}

// Payroll calculation result
export interface PayrollItem {
  load: Load;
  percent: number;
  driverPay: number;
}

// Dashboard state
export interface PayrollState {
  loads: Load[];
  drivers: string[];
  selectedDriver: string | null;
  payrollPercent: number;
  deductions: {
    fuel: number;
    eld: number;
    insurance: number;
    ifta: number;
    admin: number;
  };
  filters: {
    searchQuery: string;
    dateRange: {
      start: string | null;
      end: string | null;
    };
    status: "All" | "Completed" | "Cancelled";
    driverType: "All" | "Single Driver" | "Team Driver";
    showCompletedOnly: boolean;
  };
}
