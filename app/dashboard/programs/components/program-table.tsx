"use client";

import * as React from "react";
import { useState } from "react";
import { ColumnDef } from "@tanstack/react-table";
import {
  Edit,
  MoreHorizontal,
  Trash2,
  Building,
  Building2Icon,
  Download,
  Calendar,
} from "lucide-react";
import type { ProgramData } from "../data/schema";
import { useProgramDirectors } from "../hooks/use-program-directors";
import { usePrograms } from "../hooks/use-programs";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SortableHeader } from "@/components/ui/data-table/sortable-header";
import { Badge } from "@/components/ui/badge";
import { StatusSwitch } from "@/components/mappers/status-switch";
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
import { ProgramsDataTable } from "./programs-data-table";
import { exportToCSV } from "@/lib/utils/export";
import { PaginatedResponse } from "@/lib/types/pagination";

interface ProgramTableProps {
  paginatedData: PaginatedResponse<ProgramData> | undefined;
  onEdit: (program: ProgramData) => void;
  onToggleStatus: (id: string) => void;
  toggleStatusMutation?: any;
  onDelete: (id: string) => void;
  isLoading?: boolean;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  onSortChange?: (sortBy: string, sortDirection: "ASC" | "DESC") => void;
  filters?: Record<string, string[]>;
  onFilterChange?: (filters: Record<string, string[]>) => void;
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  isSearching?: boolean;
}

export function ProgramTable({
  paginatedData,
  onEdit,
  onToggleStatus,
  toggleStatusMutation,
  onDelete,
  isLoading = false,
  onPageChange,
  onPageSizeChange,
  onSortChange,
  filters,
  onFilterChange,
  searchQuery,
  onSearchChange,
  isSearching,
}: ProgramTableProps) {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [programToDelete, setProgramToDelete] = useState<ProgramData | null>(
    null
  );

  // Fetch program directors to resolve focal person IDs to names
  const { data: programDirectors } = useProgramDirectors();
  
  // Fetch all programs for filter options (not paginated)
  const { data: allPrograms } = usePrograms();

  // Helper function to get faculty name by ID
  const getFacultyNameById = (facultyId: string): string => {
    if (!facultyId || !programDirectors) return "-";
    const faculty = programDirectors.find(director => director.id === facultyId);
    return faculty?.name || facultyId; // Fallback to ID if name not found
  };

  const handleDeleteClick = (program: ProgramData) => {
    setProgramToDelete(program);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    if (programToDelete) {
      onDelete(programToDelete.id);
      setDeleteDialogOpen(false);
      setProgramToDelete(null);
    }
  };

  const handleExport = () => {
    if (!paginatedData?.content) return;

    const exportData = paginatedData.content.map(
      ({ id, updatedAt, institute, focalPerson, createdAt, ...rest }) => ({
        ...rest,
        office: institute?.shortName || "N/A",
        focalPerson: getFacultyNameById(focalPerson || ""),
        createdAt: createdAt ? new Date(createdAt).toLocaleDateString("en-US", {
          year: "numeric",
          month: "short",
          day: "numeric",
        }) : "-",
      })
    );
    exportToCSV(
      exportData,
      `programs-export-${new Date().toISOString().split("T")[0]}`,
      [
        { key: "shortName", label: "Short Name" },
        { key: "name", label: "Name" },
        { key: "office", label: "Office" },
        { key: "focalPerson", label: "Program Administrator" },
        { key: "createdAt", label: "Created At" },
        { key: "status", label: "Status" },
      ]
    );
  };

  const columns: ColumnDef<ProgramData>[] = [
    {
      accessorKey: "institute.shortName",
      header: "Office",
      cell: ({ row }) => {
        const program = row.original;
        return (
          <div className="flex items-center gap-2">
            <Building2Icon className="h-4 w-4" />
            {program.institute?.shortName || "N/A"}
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
      accessorKey: "focalPerson",
      header: "Program Administrator",
      cell: ({ row }) => {
        const focalPerson = row.getValue("focalPerson") as string;
        return getFacultyNameById(focalPerson);
      },
    },
    {
      accessorKey: "createdAt",
      header: ({ column }) => (
        <SortableHeader column={column}>Created At</SortableHeader>
      ),
      cell: ({ row }) => {
        const createdAt = row.getValue("createdAt") as string;
        if (!createdAt) return "-";
        
        const date = new Date(createdAt);
        return (
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm">
              {date.toLocaleDateString("en-US", {
                year: "numeric",
                month: "short",
                day: "numeric",
              })}
            </span>
          </div>
        );
      },
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const program = row.original;
        return (
          <StatusSwitch
            checked={program.status?.toUpperCase() === "ACTIVE"}
            onToggle={() => onToggleStatus(program.id)}
            mutationFn={
              toggleStatusMutation
                ? () => toggleStatusMutation.mutateAsync(program.id)
                : undefined
            }
            id={`status-switch-${program.id}`}
            entityName={`${program.name}`}
          />
        );
      },
    },
    {
      id: "actions",
      enableHiding: false,
      cell: ({ row }) => {
        const program = row.original;

        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onEdit(program)}>
                <Edit className="mr-2 h-4 w-4" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem
                className="text-destructive"
                onClick={() => handleDeleteClick(program)}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];

  const statusOptions = [
    { label: "Active", value: "ACTIVE" },
    { label: "Inactive", value: "INACTIVE" },
  ].sort((a, b) => a.label.localeCompare(b.label));

  // Generate filter options from ALL programs data (not just current page)
  const officeOptions = React.useMemo(() => {
    if (!allPrograms) return [];
    const offices = new Set<string>();
    allPrograms.forEach((program) => {
      if (program.institute?.shortName) {
        offices.add(program.institute.shortName);
      }
    });
    return Array.from(offices)
      .sort((a, b) => a.localeCompare(b))
      .map((office) => ({
        label: office,
        value: office,
        icon: Building2Icon,
      }));
  }, [allPrograms]);

  const focalPersonOptions = React.useMemo(() => {
    if (!allPrograms || !programDirectors) return [];
    const focalPersons = new Map<string, string>(); // Map of ID to Name
    allPrograms.forEach((program) => {
      if (program.focalPerson) {
        const facultyName = getFacultyNameById(program.focalPerson);
        if (facultyName !== "-") {
          focalPersons.set(program.focalPerson, facultyName);
        }
      }
    });
    return Array.from(focalPersons.entries())
      .sort((a, b) => a[1].localeCompare(b[1])) // Sort by name
      .map(([id, name]) => ({
        label: name,
        value: id, // Use ID as value for filtering
      }));
  }, [allPrograms, programDirectors]);

  const filterableColumns = [
    {
      id: "institute.shortName",
      title: "Office",
      options: officeOptions,
    },
    {
      id: "focalPerson",
      title: "Program Administrator",
      options: focalPersonOptions,
    },
    {
      id: "status",
      title: "Status",
      options: statusOptions,
    },
  ];

  return (
    <>
      <div className="space-y-4">
        <ProgramsDataTable
          columns={columns}
          data={paginatedData}
          loading={isLoading}
          onPageChange={onPageChange}
          onPageSizeChange={onPageSizeChange}
          onSortChange={onSortChange}
          searchKey="name"
          filterableColumns={filterableColumns}
          onExport={handleExport}
          exportDisabled={
            !paginatedData?.content || paginatedData.content.length === 0
          }
          filters={filters}
          onFilterChange={onFilterChange}
          searchQuery={searchQuery}
          onSearchChange={onSearchChange}
          isSearching={isSearching}
        />
      </div>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the
              program "{programToDelete?.name}".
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
