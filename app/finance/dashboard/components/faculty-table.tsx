"use client";

import { useMemo } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Eye } from "lucide-react";
import { ServerPaginatedDataTable } from "@/components/ui/data-table/server-paginated-data-table";
import { SortableHeader } from "@/components/ui/data-table/sortable-header";
import { facultyTypeOptions } from "@/components/mappers";

interface Faculty {
  id: string;
  name: string;
  employeeNumber?: string;
  email: string;
  currentLoadUnits?: number;
  maxRegularUnits?: number;
  type?: string;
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
  institutes: any[];
}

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
  institutes = [],
}: FacultyTableProps) {

  const columns: ColumnDef<Faculty>[] = useMemo(
    () => [
      {
        accessorKey: "name",
        header: ({ column }) => (
          <SortableHeader column={column}>Faculty Member</SortableHeader>
        ),
        cell: ({ row }) => {
          const faculty = row.original;
          const nameParts = faculty.name.split(" ");
          const firstInitial = nameParts[0]?.[0]?.toUpperCase() || "";
          const lastInitial =
            nameParts[nameParts.length - 1]?.[0]?.toUpperCase() || "";
          const initials = firstInitial + lastInitial;
          const isSelected = selectedId === faculty.id;

          return (
            <div className="flex items-center gap-3">
              <Avatar className="h-8 w-8">
                <AvatarFallback className="text-xs">{initials}</AvatarFallback>
              </Avatar>
              <div className="flex flex-col">
                <span className={`font-medium ${isSelected ? "text-primary" : ""}`}>
                  {faculty.name}
                </span>
                <span className="text-sm text-muted-foreground">
                  {faculty.email}
                </span>
              </div>
            </div>
          );
        },
      },
      {
        accessorKey: "employeeNumber",
        header: "Employee No.",
        cell: ({ row }) => {
          const employeeNumber = row.getValue("employeeNumber") as string | null;
          return employeeNumber ? (
            <span className="font-mono text-sm">{employeeNumber}</span>
          ) : (
            <span className="text-muted-foreground">-</span>
          );
        },
      },
      {
        accessorKey: "type",
        header: "Type",
        cell: ({ row }) => {
          const type = row.getValue("type") as string;
          return (
            <Badge variant="outline" className="text-xs">
              {type?.replace(/_/g, " ") || "N/A"}
            </Badge>
          );
        },
        filterFn: (row, id, value) => {
          return value.includes(row.getValue(id));
        },
        enableColumnFilter: true,
      },
      {
        accessorKey: "currentLoadUnits",
        header: "Load",
        cell: ({ row }) => {
          const faculty = row.original;
          const current = faculty.currentLoadUnits || 0;
          const max =
            faculty.maxRegularUnits || (faculty.type === "PART_TIME" ? 12 : 24);

          return (
            <div className="flex items-center gap-2">
              <span className="font-medium">
                {current}/{max} units
              </span>
            </div>
          );
        },
      },
      {
        id: "actions",
        header: "",
        cell: ({ row }) => {
          const faculty = row.original;
          return (
            <Button
              size="sm"
              variant="outline"
              onClick={(e) => {
                e.stopPropagation();
                onSelect(faculty.id);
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
          id: "type",
          title: "Type",
          options: facultyTypeOptions,
          selectedValues: filters.type || [],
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
