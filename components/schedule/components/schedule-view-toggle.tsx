"use client";

import { Calendar, Table } from "lucide-react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

interface ScheduleViewToggleProps {
  value: 'calendar' | 'table';
  onChange: (value: 'calendar' | 'table') => void;
}

export function ScheduleViewToggle({ value, onChange }: ScheduleViewToggleProps) {
  return (
    <ToggleGroup
      type="single"
      value={value}
      onValueChange={(val) => val && onChange(val as 'calendar' | 'table')}
      className="justify-center"
    >
      <ToggleGroupItem value="calendar" aria-label="Calendar view">
        <Calendar className="h-4 w-4 mr-2" />
        Calendar
      </ToggleGroupItem>
      <ToggleGroupItem value="table" aria-label="Table view">
        <Table className="h-4 w-4 mr-2" />
        Table
      </ToggleGroupItem>
    </ToggleGroup>
  );
}