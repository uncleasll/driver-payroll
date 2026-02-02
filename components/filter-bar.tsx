"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { usePayroll } from "@/lib/context";
import { Download } from "lucide-react";

interface FilterBarProps {
  onExport?: () => void;
}

export function FilterBar({ onExport }: FilterBarProps) {
  const { filters, updateFilters } = usePayroll();

  return (
    <div className="sticky top-0 z-40 bg-white dark:bg-slate-950 border-b border-gray-200 dark:border-slate-800 shadow-sm">
      <div className="px-6 py-4 space-y-4">
        {/* Search input */}
        <div>
          <Input
            type="text"
            placeholder="Search by Load ID, Block ID, Trip ID, Driver, or Location"
            value={filters.searchQuery}
            onChange={(e) =>
              updateFilters({ searchQuery: e.target.value })
            }
            className="w-full"
          />
        </div>

        {/* Filter controls */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {/* Date range */}
          <div className="space-y-2">
            <Label htmlFor="start-date" className="text-sm">
              Start Date
            </Label>
            <Input
              id="start-date"
              type="date"
              value={filters.dateRange.start || ""}
              onChange={(e) =>
                updateFilters({
                  dateRange: {
                    ...filters.dateRange,
                    start: e.target.value || null,
                  },
                })
              }
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="end-date" className="text-sm">
              End Date
            </Label>
            <Input
              id="end-date"
              type="date"
              value={filters.dateRange.end || ""}
              onChange={(e) =>
                updateFilters({
                  dateRange: {
                    ...filters.dateRange,
                    end: e.target.value || null,
                  },
                })
              }
            />
          </div>

          {/* Status dropdown */}
          <div className="space-y-2">
            <Label htmlFor="status" className="text-sm">
              Status
            </Label>
            <Select
              value={filters.status}
              onValueChange={(value) =>
                updateFilters({
                  status: value as "All" | "Completed" | "Cancelled",
                })
              }
            >
              <SelectTrigger id="status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All</SelectItem>
                <SelectItem value="Completed">Completed</SelectItem>
                <SelectItem value="Cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Driver Type dropdown */}
          <div className="space-y-2">
            <Label htmlFor="driver-type" className="text-sm">
              Driver Type
            </Label>
            <Select
              value={filters.driverType}
              onValueChange={(value) =>
                updateFilters({
                  driverType: value as
                    | "All"
                    | "Single Driver"
                    | "Team Driver",
                })
              }
            >
              <SelectTrigger id="driver-type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All</SelectItem>
                <SelectItem value="Single Driver">Single Driver</SelectItem>
                <SelectItem value="Team Driver">Team Driver</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Show Completed Only toggle */}
          <div className="space-y-2">
            <Label className="text-sm">Filters</Label>
            <Button
              variant={filters.showCompletedOnly ? "default" : "outline"}
              onClick={() =>
                updateFilters({
                  showCompletedOnly: !filters.showCompletedOnly,
                })
              }
              className="w-full"
            >
              {filters.showCompletedOnly
                ? "Completed Only"
                : "Show All Status"}
            </Button>
          </div>
        </div>

        {/* Export button */}
        <div className="flex justify-end gap-2">
          <Button
            onClick={onExport}
            variant="outline"
            size="sm"
            className="gap-2 bg-transparent"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </Button>
        </div>
      </div>
    </div>
  );
}
