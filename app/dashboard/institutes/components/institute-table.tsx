"use client";

import { useState, useMemo } from "react";
import { ColumnDef } from "@tanstack/react-table";

// Default fallback logo for institutes
const FALLBACK_LOGO = "/brand/btechlogo-small.png";
import {
  Edit,
  MoreHorizontal,
  Trash2,
  Loader2,
  MapPinIcon,
} from "lucide-react";
import type { InstituteData } from "../data/schema";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SortableHeader } from "@/components/ui/data-table/sortable-header";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { StatusSwitch } from "@/components/mappers/status-switch";
import { ServerPaginatedDataTable } from "@/components/ui/data-table/server-paginated-data-table";
import { PaginatedResponse } from "@/lib/types/pagination";
import { exportToCSV } from "@/lib/utils/export";

interface InstituteTableProps {
  data: PaginatedResponse<InstituteData> | undefined;
  loading?: boolean;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  onSortChange?: (sortBy: string, sortDirection: "ASC" | "DESC") => void;
  filters?: Record<string, string[]>;
  onFilterChange?: (filters: Record<string, string[]>) => void;
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  onEdit: (institute: InstituteData) => void;
  onToggleStatus: (id: string) => void;
  toggleStatusMutation?: any;
  onDelete: (id: string) => void;
}

export function InstituteTable({
  data,
  loading = false,
  onPageChange,
  onPageSizeChange,
  onSortChange,
  filters = {},
  onFilterChange,
  searchQuery = "",
  onSearchChange,
  onEdit,
  onToggleStatus,
  toggleStatusMutation,
  onDelete,
}: InstituteTableProps) {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [instituteToDelete, setInstituteToDelete] =
    useState<InstituteData | null>(null);

  const handleDeleteClick = (institute: InstituteData) => {
    setInstituteToDelete(institute);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    if (instituteToDelete) {
      onDelete(instituteToDelete.id);
      setDeleteDialogOpen(false);
      setInstituteToDelete(null);
    }
  };

  const columns: ColumnDef<InstituteData>[] = useMemo(
    () => [
      {
        accessorKey: "logoUrl",
        header: "Logo",
        cell: ({ row }) => {
          const logoUrl = row.getValue("logoUrl") as string;
          const institute = row.original;
          const displayUrl = logoUrl || FALLBACK_LOGO;
          
          return (
            <div 
              className="w-12 h-12 border-2 border-gray-200 rounded-lg flex items-center justify-center overflow-hidden cursor-pointer hover:border-gray-400 transition-colors"
              onClick={() => onEdit(institute)}
              title="Click to edit logo"
            >
              <img 
                src={displayUrl} 
                alt={`${row.getValue("name")} logo`}
                className="w-full h-full object-contain"
                onError={(e) => {
                  // On error, use fallback logo
                  if (e.currentTarget.src !== FALLBACK_LOGO) {
                    e.currentTarget.src = FALLBACK_LOGO;
                  }
                }}
              />
            </div>
          );
        },
      },
      {
        accessorKey: "shortName",
        header: ({ column }) => (
          <SortableHeader column={column}>Short Name</SortableHeader>
        ),
      },
      {
        accessorKey: "name",
        header: ({ column }) => (
          <SortableHeader column={column}>Name</SortableHeader>
        ),
      },
      {
        accessorKey: "location",
        header: ({ column }) => (
          <SortableHeader column={column}>Location</SortableHeader>
        ),
        cell: ({ row }) => {
          const institute = row.original;
          return (
            <div className="flex items-center">
              <MapPinIcon className="size-4 text-gray-500 mr-1" />{" "}
              {institute.location}
            </div>
          );
        },
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => {
          const institute = row.original;
          return (
            <StatusSwitch
              checked={institute.status === "ACTIVE"}
              onToggle={() => onToggleStatus(institute.id)}
              mutationFn={
                toggleStatusMutation
                  ? () => toggleStatusMutation.mutateAsync(institute.id)
                  : undefined
              }
              id={`status-switch-${institute.id}`}
              entityName={`${institute.name}`}
            />
          );
        },
        filterFn: (row, id, value) => {
          return value.includes(row.getValue(id));
        },
      },
      {
        accessorKey: "createdAt",
        header: ({ column }) => (
          <SortableHeader column={column}>Created Date</SortableHeader>
        ),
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
      {
        id: "actions",
        enableHiding: false,
        cell: ({ row }) => {
          const institute = row.original;

          return (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 p-0">
                  <span className="sr-only">Open menu</span>
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => onEdit(institute)}>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="text-destructive"
                  onClick={() => handleDeleteClick(institute)}
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          );
        },
      },
    ],
    [onToggleStatus, onEdit, toggleStatusMutation]
  );

  const statusOptions = [
    { label: "Active", value: "ACTIVE" },
    { label: "Inactive", value: "INACTIVE" },
  ];

  const handleExport = (exportData: InstituteData[]) => {
    const cleanedData = exportData.map((institute) => ({
      name: institute.name,
      shortName: institute.shortName,
      location: institute.location,
      logoUrl: institute.logoUrl || "N/A",
      phone: institute.phone,
      email: institute.email,
      type: institute.type,
      status: institute.status,
      createdDate: institute.createdAt ? new Date(institute.createdAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric"
      }) : "N/A",
    }));
    exportToCSV(
      cleanedData,
      `institutes-export-${new Date().toISOString().split("T")[0]}`,
      [
        { key: "name", label: "Name" },
        { key: "shortName", label: "Short Name" },
        { key: "location", label: "Location" },
        { key: "logoUrl", label: "Logo URL" },
        { key: "phone", label: "Phone" },
        { key: "email", label: "Email" },
        { key: "type", label: "Type" },
        { key: "status", label: "Status" },
        { key: "createdDate", label: "Created Date" },
      ]
    );
  };

  return (
    <>
      <ServerPaginatedDataTable
        columns={columns}
        data={data}
        loading={loading}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
        onSortChange={onSortChange}
        searchKey="name"
        filterableColumns={[
          {
            id: "status",
            title: "Status",
            options: statusOptions,
            selectedValues: filters.status || [],
          },
        ]}
        filters={filters}
        onFilterChange={onFilterChange}
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        onExport={handleExport}
      />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the
              institute "{instituteToDelete?.name}".
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
