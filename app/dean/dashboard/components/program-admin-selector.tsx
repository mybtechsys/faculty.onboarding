"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";

interface ProgramAdmin {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  username: string;
}

interface ProgramAdminSelectorProps {
  programAdmins: ProgramAdmin[];
  value: string;
  onChange: (value: string) => void;
  isLoading?: boolean;
}

export function ProgramAdminSelector({
  programAdmins,
  value,
  onChange,
  isLoading,
}: ProgramAdminSelectorProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor="program-admin-selector">Select Program Administrator</Label>
      <Select value={value} onValueChange={onChange} disabled={isLoading}>
        <SelectTrigger id="program-admin-selector" className="w-full">
          <SelectValue placeholder="Select a Program Administrator" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="none">-- Select Program Administrator --</SelectItem>
          {programAdmins.map((admin) => (
            <SelectItem key={admin.id} value={admin.id}>
              {admin.firstName} {admin.lastName} ({admin.email})
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
