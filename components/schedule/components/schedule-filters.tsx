"use client";

import { useState } from "react";
import { Search, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useScheduleContext } from "../schedule-context";

export function ScheduleFilters() {
  const { config } = useScheduleContext();
  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState<Record<string, string>>({});

  // Only show relevant filters based on context
  const showFacultyFilter = config.type !== 'faculty' && !config.data.hiddenFields?.includes('facultyId');
  const showRoomFilter = config.type !== 'room' && !config.data.hiddenFields?.includes('roomId');
  const showSectionFilter = config.type !== 'section' && !config.data.hiddenFields?.includes('sectionId');

  return (
    <div className="space-y-4">
      {config.ui.showSearch && (
        <div className="relative">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search schedules..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-8"
          />
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {/* Day Filter */}
        <Select
          value={filters.day || "all"}
          onValueChange={(value) => setFilters({ ...filters, day: value === "all" ? "" : value })}
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Select day" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Days</SelectItem>
            <SelectItem value="MONDAY">Monday</SelectItem>
            <SelectItem value="TUESDAY">Tuesday</SelectItem>
            <SelectItem value="WEDNESDAY">Wednesday</SelectItem>
            <SelectItem value="THURSDAY">Thursday</SelectItem>
            <SelectItem value="FRIDAY">Friday</SelectItem>
            <SelectItem value="SATURDAY">Saturday</SelectItem>
            <SelectItem value="SUNDAY">Sunday</SelectItem>
          </SelectContent>
        </Select>

        {/* Status Filter */}
        <Select
          value={filters.status || "all"}
          onValueChange={(value) => setFilters({ ...filters, status: value === "all" ? "" : value })}
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Select status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="CREATED">Created</SelectItem>
            <SelectItem value="PUBLISHED">Published</SelectItem>
            <SelectItem value="CANCELLED">Cancelled</SelectItem>
          </SelectContent>
        </Select>

        {/* Modality Filter */}
        <Select
          value={filters.modality || "all"}
          onValueChange={(value) => setFilters({ ...filters, modality: value === "all" ? "" : value })}
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Select modality" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Modalities</SelectItem>
            <SelectItem value="F2F">Face to Face</SelectItem>
            <SelectItem value="ONLINE">Online</SelectItem>
            <SelectItem value="HYBRID">Hybrid</SelectItem>
          </SelectContent>
        </Select>

        {/* Clear Filters */}
        {Object.keys(filters).length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setFilters({})}
            className="h-10"
          >
            Clear filters
          </Button>
        )}
      </div>
    </div>
  );
}