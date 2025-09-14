"use client";

import React, { useState } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { Edit, MoreHorizontal, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import type { SubjectData } from "../data/schema";
import type { CurriculumData } from "@/lib/types/api";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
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
import { exportToCSV } from "@/lib/utils/export";
import { PaginatedResponse } from "@/lib/types/pagination";
import { Combobox, type ComboboxOption } from "@/components/ui/combobox";

interface SubjectTableProps {
  data: PaginatedResponse<SubjectData> | undefined;
  loading?: boolean;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  onSortChange?: (sortBy: string, sortDirection: "ASC" | "DESC") => void;
  onFilterChange?: (filters: Record<string, string[]>) => void;
  onSearchChange?: (query: string) => void;
  filters?: Record<string, string[]>;
  searchQuery?: string;
  onEdit: (subject: SubjectData) => void;
  onToggleStatus: (id: string) => void;
  toggleStatusMutation?: any;
  onDelete: (id: string) => void;
  curriculums?: CurriculumData[];
  selectedCurriculumId?: string | null;
  onCurriculumChange?: (curriculumId: string | null) => void;
}

export function SubjectTable({
  data,
  loading = false,
  onPageChange,
  onPageSizeChange,
  onSortChange,
  onFilterChange,
  onSearchChange,
  filters = {},
  searchQuery = "",
  onEdit,
  onToggleStatus,
  toggleStatusMutation,
  onDelete,
  curriculums = [],
  selectedCurriculumId,
  onCurriculumChange,
}: SubjectTableProps) {
  const subjects = data?.content || [];
  const router = useRouter();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [subjectToDelete, setSubjectToDelete] = useState<SubjectData | null>(null);

  const handleDeleteClick = (subject: SubjectData) => {
    setSubjectToDelete(subject);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    if (subjectToDelete) {
      onDelete(subjectToDelete.id);
      setDeleteDialogOpen(false);
      setSubjectToDelete(null);
    }
  };

  const handleExport = (data: SubjectData[]) => {
    const exportData = data.map((subject) => ({
      code: subject.code,
      name: subject.name,
      description: subject.description,
      units: subject.units,
      lec: subject.lec,
      lab: subject.lab,
      prep: subject.prep,
      status: subject.status,
      createdDate: subject.createdAt ? new Date(subject.createdAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric"
      }) : "N/A",
    }));
    exportToCSV(
      exportData,
      `subjects-export-${new Date().toISOString().split('T')[0]}`,
      [
        { key: "code", label: "Code" },
        { key: "name", label: "Name" },
        { key: "description", label: "Description" },
        { key: "units", label: "Units" },
        { key: "lec", label: "Lec Hours" },
        { key: "lab", label: "Lab Hours" },
        { key: "prep", label: "Prep Hours" },
        { key: "status", label: "Status" },
        { key: "createdDate", label: "Created Date" },
      ]
    );
  };

  const columns: ColumnDef<SubjectData>[] = [
    {
      accessorKey: "code",
      header: ({ column }) => (
        <SortableHeader column={column}>Code</SortableHeader>
      ),
      cell: ({ row }) => (
        <span className="font-medium">{row.getValue("code")}</span>
      ),
    },
    {
      accessorKey: "name",
      header: ({ column }) => (
        <SortableHeader column={column}>Name</SortableHeader>
      ),
      cell: ({ row }) => (
        <div>
          <div className="font-medium">{row.getValue("name")}</div>
          {row.original.description && (
            <div className="text-sm text-muted-foreground line-clamp-1">
              {row.original.description}
            </div>
          )}
        </div>
      ),
    },
    {
      accessorKey: "units",
      header: ({ column }) => (
        <SortableHeader column={column}>Units</SortableHeader>
      ),
      cell: ({ row }) => (
        <span className="text-center">{row.getValue("units")}</span>
      ),
      filterFn: (row, id, value) => {
        const unitsValue = row.getValue(id) as number;
        return value.some((v: string) => {
          if (v === "5+") return unitsValue >= 5;
          return unitsValue === parseInt(v);
        });
      },
    },
    {
      accessorKey: "lec",
      header: ({ column }) => (
        <SortableHeader column={column}>Lec</SortableHeader>
      ),
      cell: ({ row }) => (
        <span className="text-center">{row.getValue("lec") || 0}</span>
      ),
      filterFn: (row, id, value) => {
        const lecValue = row.getValue(id) as number;
        return value.some((v: string) => {
          if (v === "4+") return lecValue >= 4;
          return lecValue === parseInt(v);
        });
      },
    },
    {
      accessorKey: "lab",
      header: ({ column }) => (
        <SortableHeader column={column}>Lab</SortableHeader>
      ),
      cell: ({ row }) => (
        <span className="text-center">{row.getValue("lab") || 0}</span>
      ),
      filterFn: (row, id, value) => {
        const labValue = row.getValue(id) as number;
        return value.some((v: string) => {
          if (v === "4+") return labValue >= 4;
          return labValue === parseInt(v);
        });
      },
    },
    {
      accessorKey: "prep",
      header: ({ column }) => (
        <SortableHeader column={column}>Prep</SortableHeader>
      ),
      cell: ({ row }) => (
        <span className="text-center">{row.getValue("prep") || 0}</span>
      ),
      filterFn: (row, id, value) => {
        const prepValue = row.getValue(id) as number;
        return value.some((v: string) => {
          if (v === "4+") return prepValue >= 4;
          return prepValue === parseInt(v);
        });
      },
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const subject = row.original;
        return (
          <StatusSwitch
            checked={subject.status === "ACTIVE"}
            onToggle={() => onToggleStatus(subject.id)}
            mutationFn={
              toggleStatusMutation
                ? () => toggleStatusMutation.mutateAsync(subject.id)
                : undefined
            }
            id={`status-switch-${subject.id}`}
            entityName={`${subject.name}`}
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
        const subject = row.original;

        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onEdit(subject)}>
                <Edit className="mr-2 h-4 w-4" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem
                className="text-destructive"
                onClick={() => handleDeleteClick(subject)}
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
  ];

  // Create units range filter options
  const unitsOptions = [
    { label: "1 Unit", value: "1" },
    { label: "2 Units", value: "2" },
    { label: "3 Units", value: "3" },
    { label: "4 Units", value: "4" },
    { label: "5+ Units", value: "5+" },
  ];

  // Create lecture hours filter options
  const lectureOptions = [
    { label: "0 Hours", value: "0" },
    { label: "1 Hour", value: "1" },
    { label: "2 Hours", value: "2" },
    { label: "3 Hours", value: "3" },
    { label: "4+ Hours", value: "4+" },
  ];

  // Create lab hours filter options  
  const labOptions = [
    { label: "No Lab", value: "0" },
    { label: "1 Hour", value: "1" },
    { label: "2 Hours", value: "2" },
    { label: "3 Hours", value: "3" },
    { label: "4+ Hours", value: "4+" },
  ];

  // Create prep hours filter options
  const prepOptions = [
    { label: "No Prep", value: "0" },
    { label: "1 Hour", value: "1" },
    { label: "2 Hours", value: "2" },
    { label: "3 Hours", value: "3" },
    { label: "4+ Hours", value: "4+" },
  ];

  // Prepare curriculum options for Combobox
  const curriculumOptions: ComboboxOption[] = React.useMemo(() => {
    const options: ComboboxOption[] = [
      { value: "all", label: "All Subjects" },
      ...curriculums.map((curriculum) => ({
        value: curriculum.id,
        label: `${curriculum.program?.name || "Unknown Program"} - ${curriculum.effectivity}`,
        programName: curriculum.program?.name || "",
        effectivity: curriculum.effectivity,
      })),
    ];
    return options;
  }, [curriculums]);

  return (
    <>
      {/* Curriculum Filter Dropdown with Search */}
      {curriculums.length > 0 && onCurriculumChange && (
        <div className="mb-4 flex items-center gap-2">
          <label className="text-sm font-medium">Filter by Curriculum:</label>
          <Combobox
            options={curriculumOptions}
            value={selectedCurriculumId || "all"}
            onValueChange={(value) => onCurriculumChange(value === "all" ? null : value)}
            placeholder="Select a curriculum"
            searchPlaceholder="Search curriculum..."
            emptyText="No curriculum found"
            className="w-[350px]"
          />
        </div>
      )}
      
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
          {
            id: "units",
            title: "Units",
            options: unitsOptions,
            selectedValues: filters.units || [],
          },
          {
            id: "lec",
            title: "Lecture Hours",
            options: lectureOptions,
            selectedValues: filters.lec || [],
          },
          {
            id: "lab",
            title: "Lab Hours",
            options: labOptions,
            selectedValues: filters.lab || [],
          },
          {
            id: "prep",
            title: "Prep Hours",
            options: prepOptions,
            selectedValues: filters.prep || [],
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
              subject "{subjectToDelete?.name}".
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