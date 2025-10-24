"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";

interface Institute {
  id: string;
  name: string;
  shortName: string;
}

interface InstituteFilterProps {
  institutes: Institute[];
  value: string;
  onChange: (value: string) => void;
  isLoading?: boolean;
}

export function InstituteFilter({
  institutes,
  value,
  onChange,
  isLoading,
}: InstituteFilterProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor="institute-filter">Select Institute *</Label>
      <Select value={value} onValueChange={onChange} disabled={isLoading}>
        <SelectTrigger id="institute-filter" className="w-full">
          <SelectValue placeholder="Select an institute..." />
        </SelectTrigger>
        <SelectContent>
          {institutes.map((institute) => (
            <SelectItem key={institute.id} value={institute.id}>
              {institute.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
