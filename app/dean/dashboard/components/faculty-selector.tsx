"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";

interface Faculty {
  id: string;
  name: string;
  email: string;
  employeeNumber?: string;
  designation?: string;
}

interface FacultySelectorProps {
  faculty: Faculty[];
  value: string;
  onChange: (value: string) => void;
  isLoading?: boolean;
}

export function FacultySelector({
  faculty,
  value,
  onChange,
  isLoading,
}: FacultySelectorProps) {
  if (isLoading) {
    return <Skeleton className="h-10 w-full" />;
  }

  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger>
        <SelectValue placeholder="Select Faculty" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="none">Select a faculty member</SelectItem>
        {faculty.map((f) => (
          <SelectItem key={f.id} value={f.id}>
            {f.name} ({f.email})
            {f.employeeNumber && ` - ${f.employeeNumber}`}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
