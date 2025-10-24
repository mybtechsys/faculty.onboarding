"use client";

import { useMemo } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Eye } from "lucide-react";
import { ServerPaginatedDataTable } from "@/components/ui/data-table/server-paginated-data-table";
import { SortableHeader } from "@/components/ui/data-table/sortable-header";

interface Section {
  id: string;
  name: string;
  yearLevel?: string;
  semester?: string;
  academicYear?: string;
  status?: string;
  curriculum?: {
    program?: {
      shortName?: string;
      name?: string;
    };
  };
}

interface SectionsTableProps {
  data: {
    content: Section[];
    totalElements: number;
    totalPages: number;
    number: number;
    size: number;
  };
  isLoading?: boolean;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  onSortChange?: (sortBy: string, sortDirection: "ASC" | "DESC") => void;
  onSelect: (id: string) => void;
  selectedId: string | null;
  filters?: Record<string, string[]>;
  onFilterChange?: (filters: Record<string, string[]>) => void;
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  isSearching?: boolean;
}

// Filter options
const semesterOptions = [
  { label: "First Semester", value: "FIRST_SEMESTER" },
  { label: "Second Semester", value: "SECOND_SEMESTER" },
  { label: "Summer", value: "SUMMER" },
];

const yearLevelOptions = [
  { label: "1st Year", value: "FIRST_YEAR" },
  { label: "2nd Year", value: "SECOND_YEAR" },
  { label: "3rd Year", value: "THIRD_YEAR" },
  { label: "4th Year", value: "FOURTH_YEAR" },
  { label: "5th Year", value: "FIFTH_YEAR" },
];

export function SectionsTable({
  data,
  isLoading = false,
  onPageChange,
  onPageSizeChange,
  onSortChange,
  onSelect,
  selectedId,
  filters = {},
  onFilterChange,
  searchQuery,
  onSearchChange,
  isSearching = false,
}: SectionsTableProps) {

  const columns: ColumnDef<Section>[] = useMemo(
    () => [
      {
        accessorKey: "name",
        header: ({ column }) => (
          <SortableHeader column={column}>Section Name</SortableHeader>
        ),
        cell: ({ row }) => {
          const isSelected = selectedId === row.original.id;
          return (
            <span className={`font-medium text-base ${isSelected ? "text-primary" : ""}`}>
              {row.getValue("name")}
            </span>
          );
        },
      },
      {
        accessorKey: "curriculum",
        header: "Program",
        cell: ({ row }) => {
          const curriculum = row.original.curriculum as any;
          const programShortName = curriculum?.program?.shortName;
          const programName = curriculum?.program?.name;

          return (
            <div className="flex flex-col">
              {programShortName && (
                <span className="font-semibold text-sm">{programShortName}</span>
              )}
              {programName && (
                <span className="text-xs text-muted-foreground">{programName}</span>
              )}
            </div>
          );
        },
      },
      {
        accessorKey: "yearLevel",
        header: "Year Level",
        cell: ({ row }) => {
          const yearLevel = row.getValue("yearLevel") as string | null;
          return (
            <Badge variant="outline" className="text-xs">
              {yearLevel?.replace(/_/g, " ") || "N/A"}
            </Badge>
          );
        },
        filterFn: (row, id, value) => {
          return value.includes(row.getValue(id));
        },
        enableColumnFilter: true,
      },
      {
        accessorKey: "semester",
        header: "Semester",
        cell: ({ row }) => {
          const semester = row.getValue("semester") as string | null;
          return (
            <span className="text-sm">
              {semester?.replace(/_/g, " ") || "N/A"}
            </span>
          );
        },
        filterFn: (row, id, value) => {
          return value.includes(row.getValue(id));
        },
        enableColumnFilter: true,
      },
      {
        accessorKey: "academicYear",
        header: ({ column }) => (
          <SortableHeader column={column}>Academic Year</SortableHeader>
        ),
        cell: ({ row }) => {
          return (
            <span className="text-sm">
              {row.getValue("academicYear") || "N/A"}
            </span>
          );
        },
      },
      {
        id: "actions",
        header: "",
        cell: ({ row }) => {
          const section = row.original;
          return (
            <Button
              size="sm"
              variant="outline"
              onClick={(e) => {
                e.stopPropagation();
                onSelect(section.id);
              }}
            >
              <Eye className="h-4 w-4 mr-2" />
              View
            </Button>
          );
        },
      },
    ],
    [selectedId, onSelect]
  );

  return (
    <ServerPaginatedDataTable
      columns={columns}
      data={data}
      loading={isLoading}
      onPageChange={onPageChange}
      onPageSizeChange={onPageSizeChange}
      onSortChange={onSortChange}
      searchKey="name"
      filterableColumns={[
        {
          id: "semester",
          title: "Semester",
          options: semesterOptions,
          selectedValues: filters.semester || [],
        },
        {
          id: "yearLevel",
          title: "Year Level",
          options: yearLevelOptions,
          selectedValues: filters.yearLevel || [],
        },
      ]}
      filters={filters}
      onFilterChange={onFilterChange}
      searchQuery={searchQuery}
      onSearchChange={onSearchChange}
      isSearching={isSearching}
      onRowClick={(row) => onSelect(row.id)}
      rowClassName={(row) =>
        selectedId === row.id
          ? "bg-primary/10 hover:bg-primary/15 cursor-pointer"
          : "hover:bg-gray-50 cursor-pointer"
      }
    />
  );
}
