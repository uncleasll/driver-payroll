"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { usePayroll } from "@/lib/context";
import { filterLoads, calculatePayroll, formatCurrency, formatDate } from "@/lib/payroll-utils";
import type { Load } from "@/lib/types";

interface LoadTableProps {
  loads: Load[];
}

export function LoadTable({ loads }: LoadTableProps) {
  const { payrollPercent } = usePayroll();

  if (loads.length === 0) {
    return (
      <div className="p-8 text-center">
        <p className="text-gray-500 dark:text-gray-400">
          No loads found matching your filters.
        </p>
      </div>
    );
  }

  const payrollItems = calculatePayroll(loads, payrollPercent);

  const getStatusColor = (status: Load["status"]) => {
    switch (status) {
      case "Completed":
        return "bg-green-100 dark:bg-green-950 text-green-800 dark:text-green-200";
      case "Cancelled":
        return "bg-red-100 dark:bg-red-950 text-red-800 dark:text-red-200";
      default:
        return "bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200";
    }
  };

  return (
    <div className="border border-gray-200 dark:border-slate-800 rounded-lg overflow-hidden">
      <Table>
        <TableHeader className="bg-gray-50 dark:bg-slate-900">
          <TableRow className="border-b border-gray-200 dark:border-slate-800">
            <TableHead className="font-semibold">Load #</TableHead>
            <TableHead className="font-semibold">Driver</TableHead>
            <TableHead className="font-semibold">Pickup</TableHead>
            <TableHead className="font-semibold">Delivery</TableHead>
            <TableHead className="font-semibold text-right">Rate</TableHead>
            <TableHead className="font-semibold text-right">Driver Pay</TableHead>
            <TableHead className="font-semibold text-center">Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {payrollItems.map((item, index) => (
            <TableRow
              key={`${item.load.id}-${index}`}
              className="border-b border-gray-200 dark:border-slate-800 hover:bg-gray-50 dark:hover:bg-slate-900/50"
            >
              <TableCell className="font-medium text-blue-600 dark:text-blue-400">
                {item.load.id}
              </TableCell>
              <TableCell className="text-sm">{item.load.driverName}</TableCell>
              <TableCell className="text-sm">
                <div className="font-medium">{item.load.pickupLocation}</div>
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  {formatDate(item.load.pickupDate)}
                </div>
              </TableCell>
              <TableCell className="text-sm">
                <div className="font-medium">
                  {item.load.deliveryLocation}
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  {formatDate(item.load.deliveryDate)}
                </div>
              </TableCell>
              <TableCell className="text-right font-medium">
                {formatCurrency(item.load.rate, item.load.currency)}
              </TableCell>
              <TableCell className="text-right font-semibold text-green-600 dark:text-green-400">
                {formatCurrency(item.driverPay)}
              </TableCell>
              <TableCell className="text-center">
                <Badge className={getStatusColor(item.load.status)}>
                  {item.load.status}
                </Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
