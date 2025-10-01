"use client";

import { useState } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ServerPaginatedDataTable } from "@/components/ui/data-table/server-paginated-data-table";
import { User, Mail, Calendar } from "lucide-react";
import { PaginatedResponse } from "@/lib/types/pagination";
import { Faculty } from "@/lib/types/entities";
import { useRouter } from "next/navigation";
import React from "react";

interface ProgramAdminFacultyTableProps {
  paginatedData?: PaginatedResponse<Faculty>;
  isLoading?: boolean;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  onSortChange?: (sortBy: string, sortDirection: "ASC" | "DESC") => void;
  filters?: Record<string, string[]>;
  onFilterChange?: (filters: Record<string, string[]>) => void;
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
}

export function ProgramAdminFacultyTable({
  paginatedData,
  isLoading = false,
  onPageChange,
  onPageSizeChange,
  onSortChange,
  filters,
  onFilterChange,
  searchQuery,
  onSearchChange,
}: ProgramAdminFacultyTableProps) {
  const [localSearchQuery, setLocalSearchQuery] = useState(searchQuery || "");
  const router = useRouter();

  const columns: ColumnDef<Faculty>[] = React.useMemo(
    () => [
      {
        id: "schedule",
        header: "Schedule",
        cell: ({ row }) => {
          const faculty = row.original;
          return (
            <Button
              variant="default"
              size="sm"
              onClick={() => router.push(`/program-administrator/faculty/${faculty.id}`)}
              className="flex items-center gap-1"
            >
              <Calendar className="h-3 w-3" />
              Schedule
            </Button>
          );
        },
        enableSorting: false,
      },
      {
        accessorKey: "name",
        header: "Faculty Member",
        cell: ({ row }) => {
          const faculty = row.original;
          return (
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">{faculty.name}</span>
              </div>
              <div className="flex items-center gap-1 ml-6">
                <Mail className="h-3 w-3 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">{faculty.email}</span>
              </div>
            </div>
          );
        },
      },
      {
        accessorKey: "employeeNumber",
        header: "Employee No.",
        cell: ({ row }) => {
          const employeeNumber = row.original.employeeNumber;
          return employeeNumber ? (
            <span className="font-mono text-sm">{employeeNumber}</span>
          ) : (
            <span className="text-muted-foreground">-</span>
          );
        },
      },
      {
        accessorKey: "designation",
        header: "Designation",
        cell: ({ row }) => {
          const designation = row.original.designation;
          if (!designation || designation === "FACULTY") {
            return <Badge variant="outline">Faculty</Badge>;
          }
          // Format designation text
          const formatted = designation
            .split('_')
            .map(word => word.charAt(0) + word.slice(1).toLowerCase())
            .join(' ');
          return <Badge variant="outline">{formatted}</Badge>;
        },
      },
      {
        accessorKey: "degreeLevel",
        header: "Degree Level",
        cell: ({ row }) => {
          const degree = row.original.degreeLevel;
          if (!degree) return <span className="text-sm text-muted-foreground">N/A</span>;

          let formatted = "";
          let variant: "default" | "secondary" | "outline" = "outline";

          switch(degree) {
            case "DOCTORATE_DEGREE":
              formatted = "Doctorate";
              variant = "default";
              break;
            case "MASTERS_DEGREE":
              formatted = "Master's";
              variant = "default";
              break;
            case "JURIS_DOCTOR":
              formatted = "Juris Doctor";
              variant = "default";
              break;
            case "UNDERGRADUATE_DIPLOMA":
              formatted = "Bachelor's";
              variant = "secondary";
              break;
            default:
              formatted = degree;
          }

          return <Badge variant={variant}>{formatted}</Badge>;
        },
      },
      {
        accessorKey: "type",
        header: "Faculty Type",
        cell: ({ row }) => {
          const type = row.original.type;
          if (!type) return <span className="text-sm text-muted-foreground">N/A</span>;

          let formatted = "";
          let variant: "default" | "secondary" | "outline" = "outline";

          switch(type) {
            case "FULL_TIME":
              formatted = "Full Time";
              variant = "default";
              break;
            case "PART_TIME":
              formatted = "Part Time";
              variant = "secondary";
              break;
            case "GUEST_LECTURER":
              formatted = "Guest Lecturer";
              variant = "outline";
              break;
            case "CASUAL":
              formatted = "Casual";
              variant = "outline";
              break;
            case "PERMANENT":
              formatted = "Permanent";
              variant = "default";
              break;
            default:
              formatted = type;
          }

          return <Badge variant={variant}>{formatted}</Badge>;
        },
      },
      {
        accessorKey: "currentLoadUnits",
        header: "Current Load",
        cell: ({ row }) => {
          const faculty = row.original;
          const currentLoad = faculty.currentLoadUnits || 0;
          const maxLoad = faculty.maxRegularUnits || 21; // Default max for full time
          const percentage = (currentLoad / maxLoad) * 100;

          let variant: "default" | "secondary" | "outline" | "destructive" = "outline";
          if (percentage >= 100) {
            variant = "destructive";
          } else if (percentage >= 80) {
            variant = "default";
          } else if (percentage >= 50) {
            variant = "secondary";
          }

          return (
            <div className="flex items-center gap-2">
              <Badge variant={variant} className="font-mono">
                {currentLoad} / {maxLoad}
              </Badge>
              {percentage >= 100 && (
                <span className="text-xs text-destructive font-medium">Overload</span>
              )}
            </div>
          );
        },
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => {
          const status = row.original.status;
          const variant = status === "ACTIVE" ? "default" : "secondary";
          return <Badge variant={variant}>{status}</Badge>;
        },
      },
      {
        accessorKey: "createdAt",
        header: "Date Added",
        cell: ({ row }) => {
          const createdAt = row.getValue("createdAt") as string;
          if (!createdAt) return "N/A";

          const date = new Date(createdAt);
          const formattedDate = date.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric"
          });

          return <span className="text-sm">{formattedDate}</span>;
        },
      },
    ],
    []
  );

  const statusOptions = [
    { label: "Active", value: "ACTIVE" },
    { label: "Inactive", value: "INACTIVE" },
  ];

  const facultyTypeOptions = [
    { label: "Full Time", value: "FULL_TIME" },
    { label: "Part Time", value: "PART_TIME" },
    { label: "Guest Lecturer", value: "GUEST_LECTURER" },
    { label: "Casual", value: "CASUAL" },
    { label: "Permanent", value: "PERMANENT" },
  ];

  const degreeLevelOptions = [
    { label: "Doctorate", value: "DOCTORATE_DEGREE" },
    { label: "Master's", value: "MASTERS_DEGREE" },
    { label: "Juris Doctor", value: "JURIS_DOCTOR" },
    { label: "Bachelor's", value: "UNDERGRADUATE_DIPLOMA" },
  ];

  const loadStatusOptions = [
    { label: "Overloaded", value: "OVERLOADED" },
    { label: "Not Overloaded", value: "NOT_OVERLOADED" },
  ];

  return (
    <ServerPaginatedDataTable
      columns={columns}
      data={paginatedData}
      loading={isLoading}
      onPageChange={onPageChange}
      onPageSizeChange={onPageSizeChange}
      onSortChange={onSortChange}
      searchKey="Faculty Name or Code"
      searchQuery={localSearchQuery}
      onSearchChange={(query) => {
        setLocalSearchQuery(query);
        if (onSearchChange) {
          onSearchChange(query);
        }
      }}
      filters={filters}
      onFilterChange={onFilterChange}
      filterableColumns={[
        {
          id: "status",
          title: "Status",
          options: statusOptions,
        },
        {
          id: "type",
          title: "Faculty Type",
          options: facultyTypeOptions,
        },
        {
          id: "degreeLevel",
          title: "Degree Level",
          options: degreeLevelOptions,
        },
        {
          id: "loadStatus",
          title: "Current Load",
          options: loadStatusOptions,
        },
      ]}
      enableExport={false}
    />
  );
}