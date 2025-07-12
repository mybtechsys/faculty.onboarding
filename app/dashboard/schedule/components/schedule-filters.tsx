"use client";

import { useEffect, useState } from "react";
import { CalendarDays, Filter, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  semesterOptions, 
  scheduleStatusOptions,
  modalityOptions,
  dayOfWeekOptions 
} from "@/components/mappers/enum-mappers";

interface ScheduleFiltersProps {
  onFilterChange: (filters: ScheduleFilterValues) => void;
  isLoading?: boolean;
}

export interface ScheduleFilterValues {
  academicYear?: string;
  semester?: string;
  scheduleStatus?: string;
  modality?: string;
  day?: string;
  assignedTo?: string;
}

export function ScheduleFilters({ onFilterChange, isLoading }: ScheduleFiltersProps) {
  const currentYear = new Date().getFullYear();
  const [filters, setFilters] = useState<ScheduleFilterValues>({
    // Start with no filters to see all available data
    // academicYear: currentYear.toString(),
    // semester: getCurrentSemester(),
    // scheduleStatus: "CREATED",
  });

  // Auto-detect current semester based on month
  function getCurrentSemester(): string {
    const month = new Date().getMonth() + 1;
    if (month >= 6 && month <= 10) return "FIRST_SEMESTER";
    if (month >= 11 || month <= 3) return "SECOND_SEMESTER";
    return "SUMMER";
  }

  // Generate academic years (current year - 2 to current year + 1)
  const academicYearOptions = Array.from({ length: 4 }, (_, i) => {
    const year = currentYear - 2 + i;
    return { value: year.toString(), label: `${year}-${year + 1}` };
  });

  useEffect(() => {
    onFilterChange(filters);
  }, [filters, onFilterChange]);

  const handleFilterChange = (key: keyof ScheduleFilterValues, value: string) => {
    setFilters(prev => ({
      ...prev,
      [key]: value === "all" ? undefined : value
    }));
  };

  const handleReset = () => {
    const defaultFilters = {
      // Reset to show all schedules initially
      // academicYear: currentYear.toString(),
      // semester: getCurrentSemester(),
      // scheduleStatus: "CREATED",
    };
    setFilters(defaultFilters);
  };

  const activeFilterCount = Object.values(filters).filter(v => v !== undefined).length;

  return (
    <Card className="mb-6">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CalendarDays className="h-5 w-5 text-muted-foreground" />
            <CardTitle className="text-base">Schedule Filters</CardTitle>
          </div>
          <div className="flex items-center gap-2">
            {activeFilterCount > 0 && (
              <Badge variant="secondary" className="text-xs">
                {activeFilterCount} active
              </Badge>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={handleReset}
              disabled={isLoading}
              className="h-8 px-2 text-xs"
            >
              <RotateCcw className="h-3 w-3 mr-1" />
              Reset
            </Button>
          </div>
        </div>
        <CardDescription className="text-xs mt-1">
          Filter schedules by academic period and other criteria
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Primary Filters */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">
              Academic Year
            </label>
            <Select
              value={filters.academicYear || "all"}
              onValueChange={(value) => handleFilterChange("academicYear", value)}
              disabled={isLoading}
            >
              <SelectTrigger className="h-9 text-sm">
                <SelectValue placeholder="All years" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Years</SelectItem>
                {academicYearOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">
              Semester
            </label>
            <Select
              value={filters.semester || "all"}
              onValueChange={(value) => handleFilterChange("semester", value)}
              disabled={isLoading}
            >
              <SelectTrigger className="h-9 text-sm">
                <SelectValue placeholder="All semesters" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Semesters</SelectItem>
                {semesterOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">
              Status
            </label>
            <Select
              value={filters.scheduleStatus || "all"}
              onValueChange={(value) => handleFilterChange("scheduleStatus", value)}
              disabled={isLoading}
            >
              <SelectTrigger className="h-9 text-sm">
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                {scheduleStatusOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <Separator className="my-3" />

        {/* Secondary Filters */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">
              Modality
            </label>
            <Select
              value={filters.modality || "all"}
              onValueChange={(value) => handleFilterChange("modality", value)}
              disabled={isLoading}
            >
              <SelectTrigger className="h-9 text-sm">
                <SelectValue placeholder="All modalities" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Modalities</SelectItem>
                {modalityOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">
              Day
            </label>
            <Select
              value={filters.day || "all"}
              onValueChange={(value) => handleFilterChange("day", value)}
              disabled={isLoading}
            >
              <SelectTrigger className="h-9 text-sm">
                <SelectValue placeholder="All days" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Days</SelectItem>
                {dayOfWeekOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">
              Assigned To
            </label>
            <Input
              placeholder="Institute code"
              value={filters.assignedTo || ""}
              onChange={(e) => handleFilterChange("assignedTo", e.target.value)}
              disabled={isLoading}
              className="h-9"
            />
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-muted-foreground mt-3">
          <Filter className="h-3 w-3" />
          <span>Apply filters to narrow down schedule results. All schedules shown by default.</span>
        </div>
      </CardContent>
    </Card>
  );
}