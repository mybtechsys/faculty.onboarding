"use client";

import { useMemo } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Eye } from "lucide-react";
import { ServerPaginatedDataTable } from "@/components/ui/data-table/server-paginated-data-table";
import { SortableHeader } from "@/components/ui/data-table/sortable-header";

interface Faculty {
  id: string;
  name: string;
  email: string;
  employeeNumber?: string;
  designation?: string;
  type?: string;
  status?: string;
  institutePrimary?: {
    id?: string;
    shortName?: string;
    name?: string;
  };
  instituteTagged?: {
    id?: string;
    shortName?: string;
    name?: string;
  };
}

interface FacultyTableProps {
  data: {
    content: Faculty[];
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
const statusOptions = [
  { label: "Active", value: "ACTIVE" },
  { label: "Inactive", value: "INACTIVE" },
];

const typeOptions = [
  { label: "Full Time", value: "FULL_TIME" },
  { label: "Part Time", value: "PART_TIME" },
  { label: "Contractual", value: "CONTRACTUAL" },
];

const designationOptions = [
  { label: "Professor", value: "PROFESSOR" },
  { label: "Associate Professor", value: "ASSOCIATE_PROFESSOR" },
  { label: "Assistant Professor", value: "ASSISTANT_PROFESSOR" },
  { label: "Instructor", value: "INSTRUCTOR" },
  { label: "Lecturer", value: "LECTURER" },
];

export function FacultyTable({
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
}: FacultyTableProps) {

  const columns: ColumnDef<Faculty>[] = useMemo(
    () => [
      {
        accessorKey: "name",
        header: ({ column }) => (
          <SortableHeader column={column}>Name</SortableHeader>
        ),
        cell: ({ row }) => {
          const isSelected = selectedId === row.original.id;
          return (
            <div className={isSelected ? "text-primary" : ""}>
              <div className="font-medium">{row.getValue("name")}</div>
              <div className="text-xs text-muted-foreground">{row.original.email}</div>
            </div>
          );
        },
      },
      {
        accessorKey: "employeeNumber",
        header: ({ column }) => (
          <SortableHeader column={column}>Employee #</SortableHeader>
        ),
        cell: ({ row }) => (
          <span className="text-sm">{row.getValue("employeeNumber") || "N/A"}</span>
        ),
      },
      {
        accessorKey: "designation",
        header: "Designation",
        cell: ({ row }) => {
          const designation = row.getValue("designation") as string;
          if (!designation) return <span className="text-sm text-muted-foreground">N/A</span>;

          return (
            <Badge variant="outline" className="text-xs">
              {designation.replace(/_/g, " ")}
            </Badge>
          );
        },
      },
      {
        accessorKey: "type",
        header: "Type",
        cell: ({ row }) => {
          const type = row.getValue("type") as string;
          if (!type) return <span className="text-sm text-muted-foreground">N/A</span>;

          const variant = type === "FULL_TIME" ? "default" : type === "PART_TIME" ? "secondary" : "outline";
          return (
            <Badge variant={variant} className="text-xs">
              {type.replace(/_/g, " ")}
            </Badge>
          );
        },
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => {
          const status = row.getValue("status") as string;
          const variant = status === "ACTIVE" ? "default" : "secondary";
          return (
            <Badge variant={variant} className="text-xs">
              {status || "N/A"}
            </Badge>
          );
        },
      },
      {
        id: "actions",
        header: "Actions",
        cell: ({ row }) => {
          const isSelected = selectedId === row.original.id;
          return (
            <Button
              variant={isSelected ? "default" : "outline"}
              size="sm"
              onClick={() => onSelect(row.original.id)}
              className="h-8"
            >
              <Eye className="mr-2 h-3 w-3" />
              {isSelected ? "Viewing" : "View Schedule"}
            </Button>
          );
        },
      },
    ],
    [selectedId, onSelect]
  );

  const filterOptions = useMemo(
    () => [
      {
        id: "status",
        label: "Status",
        options: statusOptions,
      },
      {
        id: "type",
        label: "Type",
        options: typeOptions,
      },
      {
        id: "designation",
        label: "Designation",
        options: designationOptions,
      },
    ],
    []
  );

  return (
    <ServerPaginatedDataTable
      columns={columns}
      data={{
        content: data.content,
        totalElements: data.totalElements,
        totalPages: data.totalPages,
        number: data.number,
        size: data.size,
        first: data.number === 0,
        last: data.number === data.totalPages - 1,
        numberOfElements: data.content.length,
        empty: data.content.length === 0,
      }}
      loading={isLoading}
      currentPage={data.number}
      onPageChange={onPageChange}
      onPageSizeChange={onPageSizeChange}
      onSortChange={onSortChange}
      filters={filters}
      onFilterChange={onFilterChange}
      filterableColumns={filterOptions}
      searchQuery={searchQuery}
      onSearchChange={onSearchChange}
      isSearching={isSearching}
      searchKey="name"
    />
  );
}
