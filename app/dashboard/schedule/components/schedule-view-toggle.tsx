"use client";

import { LayoutGrid, List, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

export type ViewMode = "table" | "grid" | "calendar";

interface ScheduleViewToggleProps {
  view: ViewMode;
  onViewChange: (view: ViewMode) => void;
}

export function ScheduleViewToggle({ view, onViewChange }: ScheduleViewToggleProps) {
  return (
    <ToggleGroup 
      type="single" 
      value={view} 
      onValueChange={(value) => value && onViewChange(value as ViewMode)}
      className="border rounded-md p-1 h-9"
    >
      <ToggleGroupItem 
        value="table" 
        aria-label="Table view"
        className="h-7 px-2.5 text-xs"
      >
        <List className="h-3.5 w-3.5 mr-1.5" />
        Table
      </ToggleGroupItem>
      <ToggleGroupItem 
        value="grid" 
        aria-label="Grid view"
        className="h-7 px-2.5 text-xs"
      >
        <LayoutGrid className="h-3.5 w-3.5 mr-1.5" />
        Grid
      </ToggleGroupItem>
      <ToggleGroupItem 
        value="calendar" 
        aria-label="Calendar view"
        className="h-7 px-2.5 text-xs"
      >
        <Calendar className="h-3.5 w-3.5 mr-1.5" />
        Calendar
      </ToggleGroupItem>
    </ToggleGroup>
  );
}