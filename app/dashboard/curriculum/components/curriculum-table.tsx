"use client";

import { useState, useMemo } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { Edit, MoreHorizontal, Trash2, BookOpen, Copy } from "lucide-react";
import type { CurriculumData } from "../data/schema";
import { useCurriculumList } from "../../sections/hooks/use-curriculum-list";
import { useActiveEffectivityYears } from "@/app/dashboard/settings/effectivity-years/hooks/use-effectivity-years";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { SortableHeader } from "@/components/ui/data-table/sortable-header";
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
import { ServerPaginatedDataTable } from "@/components/ui/data-table/server-paginated-data-table";
import { PaginatedResponse } from "@/lib/types/pagination";
import { exportToCSV } from "@/lib/utils/export";
import { toast } from "sonner";

interface CurriculumTableProps {
  data: PaginatedResponse<CurriculumData> | undefined;
  loading?: boolean;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  onSortChange?: (sortBy: string, sortDirection: "ASC" | "DESC") => void;
  filters?: Record<string, string[]>;
  onFilterChange?: (filters: Record<string, string[]>) => void;
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  onEdit: (curriculum: CurriculumData) => void;
  onToggleStatus: (id: string) => void;
  toggleStatusMutation?: any;
  onDelete: (id: string) => void;
  onViewCourses?: (curriculum: CurriculumData) => void;
}

export function CurriculumTable({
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
  onViewCourses,
}: CurriculumTableProps) {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [curriculumToDelete, setCurriculumToDelete] = useState<CurriculumData | null>(null);

  // Fetch all curriculum data (unfiltered) for generating filter options
  const { data: allCurriculumData = [] } = useCurriculumList();

  // Fetch effectivity years from the settings
  const { data: effectivityYears = [] } = useActiveEffectivityYears();

  const handleDeleteClick = (curriculum: CurriculumData) => {
    setCurriculumToDelete(curriculum);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    if (curriculumToDelete) {
      onDelete(curriculumToDelete.id);
      setDeleteDialogOpen(false);
      setCurriculumToDelete(null);
    }
  };

  const columns: ColumnDef<CurriculumData>[] = useMemo(
    () => [
      {
        accessorKey: "program.name",
        header: ({ column }) => (
          <SortableHeader column={column}>Program</SortableHeader>
        ),
        cell: ({ row }) => {
          const program = row.original.program;
          return program?.name || 'Unknown Program';
        }
      },
      {
        accessorKey: "effectivity",
        header: ({ column }) => (
          <SortableHeader column={column}>Curriculum Year</SortableHeader>
        ),
        filterFn: (row, id, value) => {
          return value.includes(row.getValue(id));
        },
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => {
          const curriculum = row.original;
          return (
            <StatusSwitch
              checked={curriculum.status?.toUpperCase() === "ACTIVE"}
              onToggle={() => onToggleStatus(curriculum.id)}
              mutationFn={
                toggleStatusMutation
                  ? () => toggleStatusMutation.mutateAsync(curriculum.id)
                  : undefined
              }
              id={`status-switch-${curriculum.id}`}
              entityName={`${curriculum.program?.name || 'Unknown Program'} - ${curriculum.effectivity}`}
            />
          );
        },
        filterFn: (row, id, value) => {
          const status = row.getValue(id);
          return value.includes(status?.toString().toUpperCase());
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
          const curriculum = row.original;

          return (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 p-0">
                  <span className="sr-only">Open menu</span>
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  onClick={() => {
                    navigator.clipboard.writeText(curriculum.id);
                    toast.success("Curriculum ID copied to clipboard");
                  }}
                >
                  <Copy className="mr-2 h-4 w-4" />
                  Copy ID
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                {onViewCourses && (
                  <DropdownMenuItem onClick={() => onViewCourses(curriculum)}>
                    <BookOpen className="mr-2 h-4 w-4" />
                    View Courses
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem onClick={() => onEdit(curriculum)}>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="text-destructive"
                  onClick={() => handleDeleteClick(curriculum)}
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
    [onToggleStatus, onEdit, toggleStatusMutation, onViewCourses]
  );

  const statusOptions = [
    { label: "Active", value: "ACTIVE" },
    { label: "Inactive", value: "INACTIVE" },
  ];

  // Combine effectivity values from both curriculum data and effectivity years settings
  const effectivityOptions = useMemo(() => {
    const effectivities = new Set<string>();

    // Add effectivity years from settings
    if (effectivityYears && effectivityYears.length > 0) {
      effectivityYears.forEach((year) => {
        if (year.yearRange) {
          effectivities.add(year.yearRange);
        }
      });
    }

    // Also add effectivity values from existing curriculum data (in case some are not in settings)
    if (allCurriculumData && allCurriculumData.length > 0) {
      allCurriculumData.forEach((curriculum) => {
        if (curriculum.effectivity) {
          effectivities.add(curriculum.effectivity);
        }
      });
    }

    // If no data available, generate fallback options
    if (effectivities.size === 0) {
      const currentYear = new Date().getFullYear();
      effectivities.add(`${currentYear - 1}-${currentYear}`);
      effectivities.add(`${currentYear}-${currentYear + 1}`);
      effectivities.add(`${currentYear + 1}-${currentYear + 2}`);
    }

    return Array.from(effectivities)
      .sort()
      .map((effectivity) => ({
        label: effectivity,
        value: effectivity,
      }));
  }, [allCurriculumData, effectivityYears]);

  const handleExport = (exportData: CurriculumData[]) => {
    const cleanedData = exportData.map((curriculum) => ({
      program: curriculum.program?.name || 'Unknown Program',
      effectivity: curriculum.effectivity,
      status: curriculum.status,
      createdDate: curriculum.createdAt ? new Date(curriculum.createdAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric"
      }) : "N/A",
    }));
    exportToCSV(
      cleanedData,
      `curriculum-export-${new Date().toISOString().split('T')[0]}`,
      [
        { key: "program", label: "Program" },
        { key: "effectivity", label: "Curriculum Year" },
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
        searchKey="program.name"
        filterableColumns={[
          {
            id: "status",
            title: "Status",
            options: statusOptions,
            selectedValues: filters.status || [],
          },
          {
            id: "effectivity",
            title: "Curriculum Year",
            options: effectivityOptions,
            selectedValues: filters.effectivity || [],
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
              curriculum for "{curriculumToDelete?.program?.name || 'Unknown Program'}" with effectivity "{curriculumToDelete?.effectivity}".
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