"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SemesterLabels } from "@/lib/constants/enums";

// Radix treats an empty string as "clear the selection", so the all-semesters choice needs its own
// sentinel. It never reaches the API - toSemesterParam() strips it back out.
export const ALL_SEMESTERS = "ALL";

/**
 * The schedule view endpoint reads a missing semester param as "every semester of this year",
 * which is the behaviour the ALL option maps onto.
 */
export function toSemesterParam(value?: string): string | undefined {
  return !value || value === ALL_SEMESTERS ? undefined : value;
}

interface SemesterFilterProps {
  value?: string;
  onValueChange: (semester: string) => void;
  disabled?: boolean;
  label?: string;
}

export function SemesterFilter({
  value,
  onValueChange,
  disabled = false,
  label = "Semester Filter",
}: SemesterFilterProps) {
  return (
    <div className="flex flex-col gap-1.5 min-w-[200px]">
      <label className="text-xs font-medium text-muted-foreground">
        {label}
      </label>
      <Select
        value={value || ALL_SEMESTERS}
        onValueChange={onValueChange}
        disabled={disabled}
      >
        <SelectTrigger className="w-full" data-testid="semester-filter">
          <SelectValue placeholder="Select semester..." />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL_SEMESTERS}>All Semesters</SelectItem>
          {Object.entries(SemesterLabels).map(([value, label]) => (
            <SelectItem key={value} value={value}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
