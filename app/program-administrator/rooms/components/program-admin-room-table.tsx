"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ServerPaginatedDataTable } from "@/components/ui/data-table/server-paginated-data-table";
import { MapPin, Users, Calendar } from "lucide-react";
import { formatDate } from "@/lib/utils";
import { PaginatedResponse } from "@/lib/types/pagination";
import { Room } from "@/lib/types/entities";
import React from "react";
import Link from "next/link";

interface ProgramAdminRoomTableProps {
  paginatedData?: PaginatedResponse<Room>;
  isLoading?: boolean;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  onSortChange?: (sortBy: string, sortDirection: "ASC" | "DESC") => void;
  filters?: Record<string, string[]>;
  onFilterChange?: (filters: Record<string, string[]>) => void;
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
}

export function ProgramAdminRoomTable({
  paginatedData,
  isLoading = false,
  onPageChange,
  onPageSizeChange,
  onSortChange,
  filters,
  onFilterChange,
  searchQuery,
  onSearchChange,
}: ProgramAdminRoomTableProps) {
  const router = useRouter();
  const [localSearchQuery, setLocalSearchQuery] = useState(searchQuery || "");

  const columns: ColumnDef<Room>[] = React.useMemo(
    () => [
      {
        id: "schedule",
        header: "Schedule",
        cell: ({ row }) => {
          const room = row.original;
          return (
             <Link href={`/program-administrator/rooms/${room.id}`}>
              <Button
                variant="default"
                size="sm"
              >
                <Calendar className="h-4 w-4 mr-1" />
                View
              </Button>
             </Link>

          );
        },
      },
      {
        accessorKey: "roomNumber",
        header: "Room Number",
        cell: ({ row }) => (
          <div className="font-medium">{row.original.roomNumber}</div>
        ),
      },
      {
        accessorKey: "location",
        header: "Location",
        cell: ({ row }) => {
          const location = row.original.location;
          return location ? (
            <div className="flex items-center gap-1">
              <MapPin className="h-3 w-3 text-muted-foreground" />
              <span className="text-sm">{location}</span>
            </div>
          ) : (
            <span className="text-sm text-muted-foreground">N/A</span>
          );
        },
      },
      {
        accessorKey: "isLecture",
        header: "Lecture",
        cell: ({ row }) => {
          const isLecture = row.original.isLecture;
          return isLecture ? (
            <Badge variant="default" className="bg-green-600">Yes</Badge>
          ) : (
            <Badge variant="secondary">No</Badge>
          );
        },
      },
      {
        accessorKey: "isLaboratory",
        header: "Laboratory",
        cell: ({ row }) => {
          const isLab = row.original.isLaboratory;
          return isLab ? (
            <Badge variant="default" className="bg-blue-600">Yes</Badge>
          ) : (
            <Badge variant="secondary">No</Badge>
          );
        },
      },
      {
        accessorKey: "capacity",
        header: "Capacity",
        cell: ({ row }) => (
          <div className="flex items-center gap-1">
            <Users className="h-4 w-4 text-muted-foreground" />
            <span>{row.original.capacity || 0}</span>
          </div>
        ),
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
        header: "Created Date",
        cell: ({ row }) => {
          const createdAt = row.getValue("createdAt") as string;
          if (!createdAt) return "N/A";

          const date = new Date(createdAt);
          const formattedDate = date.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric"
          });

          return (
            <div className="flex flex-col">
              <span className="text-sm">{formattedDate}</span>
              <span className="text-xs text-muted-foreground">
                {date.toLocaleTimeString("en-US", {
                  hour: "2-digit",
                  minute: "2-digit"
                })}
              </span>
            </div>
          );
        },
      },
    ],
    []
  );

  const statusOptions = [
    { label: "Active", value: "ACTIVE" },
    { label: "Inactive", value: "INACTIVE" },
  ];

  const lectureOptions = [
    { label: "Yes", value: "true" },
    { label: "No", value: "false" },
  ];

  const laboratoryOptions = [
    { label: "Yes", value: "true" },
    { label: "No", value: "false" },
  ];

  const capacityOptions = [
    { label: "Small (1-30)", value: "small" },
    { label: "Medium (31-60)", value: "medium" },
    { label: "Large (61-100)", value: "large" },
    { label: "Extra Large (100+)", value: "xlarge" },
  ];

  return (
    <ServerPaginatedDataTable
      columns={columns}
      data={paginatedData}
      loading={isLoading}
      onPageChange={onPageChange}
      onPageSizeChange={onPageSizeChange}
      onSortChange={onSortChange}
      searchKey="Room Number"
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
          id: "isLecture",
          title: "Lecture",
          options: lectureOptions,
        },
        {
          id: "isLaboratory",
          title: "Laboratory",
          options: laboratoryOptions,
        },
        {
          id: "capacity",
          title: "Capacity",
          options: capacityOptions,
        },
      ]}
      enableExport={false}
    />
  );
}