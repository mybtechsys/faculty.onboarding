"use client";

import React, { useState, useMemo } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { Edit, MoreHorizontal, Trash2, Trash, AlertTriangle } from "lucide-react";
import { useRouter } from "next/navigation";
import type { SubjectData } from "../data/schema";
import type { CurriculumData } from "@/lib/types/api";
import { Checkbox } from "@/components/ui/checkbox";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SortableHeader } from "@/components/ui/data-table/sortable-header";
import { StatusSwitch } from "@/components/mappers/status-switch";
import { YearLevelLabels, SemesterLabels } from "@/lib/constants/enums";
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
  onBulkDelete?: (ids: string[]) => void;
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
  onBulkDelete,
  curriculums = [],
  selectedCurriculumId,
  onCurriculumChange,
}: SubjectTableProps) {
  const subjects = data?.content || [];
  const router = useRouter();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [bulkDeleteDialogOpen, setBulkDeleteDialogOpen] = useState(false);
  const [subjectToDelete, setSubjectToDelete] = useState<SubjectData | null>(
    null
  );
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());
  const [isAllSelected, setIsAllSelected] = useState(false);

  // Reset selection when page changes
  React.useEffect(() => {
    setSelectedRows(new Set());
    setIsAllSelected(false);
  }, [data?.pageable?.pageNumber]);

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

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      const allIds = new Set(subjects.map(s => s.id));
      setSelectedRows(allIds);
      setIsAllSelected(true);
    } else {
      setSelectedRows(new Set());
      setIsAllSelected(false);
    }
  };

  const handleSelectRow = (id: string, checked: boolean) => {
    const newSelection = new Set(selectedRows);
    if (checked) {
      newSelection.add(id);
    } else {
      newSelection.delete(id);
    }
    setSelectedRows(newSelection);
    setIsAllSelected(newSelection.size === subjects.length && subjects.length > 0);
  };

  const handleBulkDelete = () => {
    setBulkDeleteDialogOpen(true);
  };

  const handleConfirmBulkDelete = () => {
    if (onBulkDelete && selectedRows.size > 0) {
      onBulkDelete(Array.from(selectedRows));
      setSelectedRows(new Set());
      setIsAllSelected(false);
      setBulkDeleteDialogOpen(false);
    }
  };

  const handleExport = (data: SubjectData[]) => {
    const exportData = data.map((subject) => ({
      code: subject.code,
      name: subject.name,
      curriculum: subject.curriculumName || "No curriculum",
      description: subject.description,
      yearLevel: subject.yearLevel
        ? YearLevelLabels[subject.yearLevel] || subject.yearLevel
        : "N/A",
      semester: subject.semester
        ? SemesterLabels[subject.semester] || subject.semester
        : "N/A",
      units: subject.units,
      lec: subject.lec,
      lab: subject.lab,
      prep: subject.prep,
      status: subject.status,
      createdDate: subject.createdAt
        ? new Date(subject.createdAt).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          })
        : "N/A",
    }));
    exportToCSV(
      exportData,
      `subjects-export-${new Date().toISOString().split("T")[0]}`,
      [
        { key: "code", label: "Code" },
        { key: "name", label: "Name" },
        { key: "curriculum", label: "Curriculum" },
        { key: "description", label: "Description" },
        { key: "yearLevel", label: "Year Level" },
        { key: "semester", label: "Semester" },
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
      id: "select",
      header: ({ table }) => (
        <Checkbox
          checked={isAllSelected}
          onCheckedChange={handleSelectAll}
          aria-label="Select all"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={selectedRows.has(row.original.id)}
          onCheckedChange={(checked) => handleSelectRow(row.original.id, checked as boolean)}
          aria-label="Select row"
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },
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
      accessorKey: "curriculumName",
      header: ({ column }) => (
        <SortableHeader column={column}>Curriculum</SortableHeader>
      ),
      cell: ({ row }) => {
        const subject = row.original;
        const curriculumName = subject.curriculumName;

        if (!curriculumName || !subject.curriculumId) {
          return <span className="text-muted-foreground">No curriculum</span>;
        }

        return (
          <div className="flex flex-col">
            <span className="font-medium text-sm">{curriculumName}</span>
          </div>
        );
      },
      filterFn: (row, id, value) => {
        const subject = row.original;
        // Check if subject's curriculum ID is in the filter values
        if (subject.curriculumId && value.includes(subject.curriculumId)) {
          return true;
        }
        return false;
      },
    },
    {
      accessorKey: "yearLevel",
      header: ({ column }) => (
        <SortableHeader column={column}>Year Level</SortableHeader>
      ),
      cell: ({ row }) => {
        const yearLevel = row.original.yearLevel;
        if (!yearLevel) return <span className="text-muted-foreground">-</span>;

        const yearVariants: Record<
          string,
          "default" | "secondary" | "outline" | "destructive"
        > = {
          FIRST_YEAR: "default",
          SECOND_YEAR: "secondary",
          THIRD_YEAR: "outline",
          FOURTH_YEAR: "default",
          FIFTH_YEAR: "secondary",
        };

        return (
          <Badge
            variant={yearVariants[yearLevel] || "default"}
            className="font-normal"
          >
            {YearLevelLabels[yearLevel] || yearLevel}
          </Badge>
        );
      },
      filterFn: (row, id, value) => {
        const yearLevel = row.getValue(id);
        return value.includes(yearLevel);
      },
    },
    {
      accessorKey: "semester",
      header: ({ column }) => (
        <SortableHeader column={column}>Semester</SortableHeader>
      ),
      cell: ({ row }) => {
        const semester = row.original.semester;
        if (!semester) return <span className="text-muted-foreground">-</span>;

        const semesterColors: Record<string, string> = {
          FIRST_SEMESTER:
            "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
          SECOND_SEMESTER:
            "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
          SUMMER:
            "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
        };

        return (
          <Badge
            variant="outline"
            className={`font-normal border-0 ${semesterColors[semester] || ""}`}
          >
            {SemesterLabels[semester] || semester}
          </Badge>
        );
      },
      filterFn: (row, id, value) => {
        const semester = row.getValue(id);
        return value.includes(semester);
      },
    },
    {
      accessorKey: "units",
      header: ({ column }) => (
        <SortableHeader column={column}>Units</SortableHeader>
      ),
      cell: ({ row }) => {
        const units = row.getValue("units") as number;
        return (
          <Badge variant="secondary" className="font-mono">
            {units} {units === 1 ? "unit" : "units"}
          </Badge>
        );
      },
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
      cell: ({ row }) => {
        const hours = (row.getValue("lec") as number) || 0;
        return (
          <div className="text-center">
            <span className="inline-flex items-center justify-center min-w-[2rem] px-2 py-0.5 text-xs font-medium rounded-full bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400">
              {hours}h
            </span>
          </div>
        );
      },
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
      cell: ({ row }) => {
        const hours = (row.getValue("lab") as number) || 0;
        return (
          <div className="text-center">
            <span className="inline-flex items-center justify-center min-w-[2rem] px-2 py-0.5 text-xs font-medium rounded-full bg-purple-50 text-purple-700 dark:bg-purple-900/20 dark:text-purple-400">
              {hours}h
            </span>
          </div>
        );
      },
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
      cell: ({ row }) => {
        const hours = (row.getValue("prep") as number) || 0;
        return (
          <div className="text-center">
            <span className="inline-flex items-center justify-center min-w-[2rem] px-2 py-0.5 text-xs font-medium rounded-full bg-amber-50 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400">
              {hours}h
            </span>
          </div>
        );
      },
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
          year: "numeric",
        });

        return (
          <div className="flex flex-col">
            <span className="text-sm">{formattedDate}</span>
            <span className="text-xs text-muted-foreground">
              {date.toLocaleTimeString("en-US", {
                hour: "2-digit",
                minute: "2-digit",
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

  // Create year level filter options
  const yearLevelOptions = Object.entries(YearLevelLabels).map(
    ([value, label]) => ({
      label,
      value,
    })
  );

  // Create semester filter options
  const semesterOptions = Object.entries(SemesterLabels).map(
    ([value, label]) => ({
      label,
      value,
    })
  );

  // Create curriculum filter options
  const curriculumFilterOptions = React.useMemo(() => {
    const options = curriculums.map((curriculum) => {
      const programName = curriculum?.program?.name || "Unknown Program";
      const shortName = curriculum?.program?.shortName || "N/A";
      const effectivity = curriculum.effectivity || "N/A";
      return {
        label: `${programName} (${shortName}) - ${effectivity}`,
        value: curriculum.id,
      };
    });
    return options;
  }, [curriculums]);

  // Prepare curriculum options for Combobox
  const curriculumOptions: ComboboxOption[] = React.useMemo(() => {
    const options: ComboboxOption[] = [
      { value: "all", label: "All Subjects", isDefault: true },
      ...curriculums.map((curriculum) => {
        const shortName = curriculum?.program?.shortName || "N/A";
        const fullName = curriculum?.program?.name || "Unknown Program";
        const effectivity = curriculum.effectivity || "N/A";

        return {
          value: curriculum.id,
          label: `${fullName} - ${effectivity}`, // Show name and effectivity when selected
          programName: fullName,
          shortName: shortName,
          effectivity: effectivity,
        };
      }),
    ];
    return options;
  }, [curriculums]);

  // Custom renderer for curriculum options
  const renderCurriculumOption = (option: ComboboxOption) => {
    if (option.isDefault || option.isSpecial) {
      return <span className="font-medium">{option.label}</span>;
    }

    return (
      <div className="flex flex-col">
        <span className="font-medium">{option.programName}</span>
        <span className="text-xs text-muted-foreground">
          {option.shortName} • {option.effectivity}
        </span>
      </div>
    );
  };

  return (
    <>
      {/* Curriculum Filter Dropdown with Search */}
      {curriculums.length > 0 && onCurriculumChange && (
        <div className="mb-4 flex items-center gap-2">
          <label className="text-sm font-medium">Filter by Curriculum:</label>
          <Combobox
            options={curriculumOptions}
            value={selectedCurriculumId || "all"}
            onValueChange={(value) => {
              if (value === "all") {
                onCurriculumChange(null);
              } else {
                onCurriculumChange(value);
              }
            }}
            placeholder="Select a curriculum"
            searchPlaceholder="Search curriculum..."
            emptyText="No curriculum found"
            className="w-[500px]"
            renderOption={renderCurriculumOption}
          />
        </div>
      )}

      {/* Bulk Actions Toolbar */}
      {selectedRows.size > 0 && (
        <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg mb-4">
          <div className="flex items-center gap-2">
            <Checkbox
              checked={isAllSelected}
              onCheckedChange={handleSelectAll}
              aria-label="Select all"
            />
            <span className="text-sm font-medium">
              {selectedRows.size} {selectedRows.size === 1 ? 'subject' : 'subjects'} selected
            </span>
          </div>
          <Button
            variant="destructive"
            size="sm"
            onClick={handleBulkDelete}
            className="flex items-center gap-2"
          >
            <Trash className="h-4 w-4" />
            Delete Selected
          </Button>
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
            id: "curriculumName",
            title: "Curriculum",
            options: curriculumFilterOptions,
            selectedValues: filters.curriculumName || [],
          },
          {
            id: "status",
            title: "Status",
            options: statusOptions,
            selectedValues: filters.status || [],
          },
          {
            id: "yearLevel",
            title: "Year Level",
            options: yearLevelOptions,
            selectedValues: filters.yearLevel || [],
          },
          {
            id: "semester",
            title: "Semester",
            options: semesterOptions,
            selectedValues: filters.semester || [],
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

      {/* Bulk Delete Confirmation Dialog */}
      <AlertDialog open={bulkDeleteDialogOpen} onOpenChange={setBulkDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              <div className="flex items-center gap-2 text-destructive">
                <AlertTriangle className="h-5 w-5" />
                Delete Multiple Subjects
              </div>
            </AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="space-y-2">
                <div>
                  You are about to delete {selectedRows.size} {selectedRows.size === 1 ? 'subject' : 'subjects'}.
                </div>
                <div className="font-semibold">
                  This action cannot be undone. All selected subjects will be permanently removed.
                </div>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmBulkDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete {selectedRows.size} {selectedRows.size === 1 ? 'Subject' : 'Subjects'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
