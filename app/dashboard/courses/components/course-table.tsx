"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ColumnDef } from "@tanstack/react-table";
import {
  Edit,
  MoreHorizontal,
  Trash2,
  ArrowUpDown,
  Calendar,
  BookOpen,
} from "lucide-react";
import type { CourseData } from "../data/schema";

import { Button } from "@/components/ui/button";
import { SortableHeader } from "@/components/ui/data-table/sortable-header";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { StatusSwitch } from "@/components/mappers/status-switch";
import {
  YearLevelLabels,
  SemesterLabels,
  getEnumLabel,
} from "@/lib/constants/enums";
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
interface CourseTableProps {
  courses: CourseData[];
  onEdit: (course: CourseData) => void;
  onToggleStatus: (id: string) => void;
  toggleStatusMutation?: any;
  onDelete: (id: string) => void;
  isLoading?: boolean;
  pagination?: {
    currentPage: number;
    totalPages: number;
    totalElements: number;
    pageSize: number;
    onPageChange: (page: number) => void;
    onPageSizeChange: (size: number) => void;
  };
  onViewSummary: (course: CourseData) => void;
  filters?: Record<string, string[]>;
  onFilterChange?: (filters: Record<string, string[]>) => void;
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
}

export function CourseTable({
  courses,
  onEdit,
  onToggleStatus,
  toggleStatusMutation,
  onDelete,
  isLoading = false,
  pagination,
  onViewSummary,
  filters = {},
  onFilterChange,
  searchQuery,
  onSearchChange,
}: CourseTableProps) {
  const router = useRouter();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [courseToDelete, setCourseToDelete] = useState<CourseData | null>(null);

  const handleDeleteClick = (course: CourseData) => {
    setCourseToDelete(course);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    if (courseToDelete) {
      onDelete(courseToDelete.id);
      setDeleteDialogOpen(false);
      setCourseToDelete(null);
    }
  };

  const handleExport = (data: CourseData[]) => {
    const exportData = data.map(
      ({ id, createdAt, updatedAt, ...rest }) => rest
    );
    exportToCSV(
      exportData,
      `courses-export-${new Date().toISOString().split("T")[0]}`,
      [
        { key: "code", label: "Code" },
        { key: "name", label: "Title" },
        { key: "lec", label: "Lec" },
        { key: "lab", label: "Lab" },
        { key: "prep", label: "Prep" },
        { key: "units", label: "Units" },
        { key: "type", label: "Type" },
        { key: "yearLevel", label: "Year Level" },
        { key: "semester", label: "Semester" },
        { key: "status", label: "Status" },
      ]
    );
  };

  const columns: ColumnDef<CourseData>[] = [
    {
      accessorKey: "code",
      header: ({ column }) => (
        <SortableHeader column={column}>Code</SortableHeader>
      ),
    },
    {
      accessorKey: "name",
      header: ({ column }) => (
        <SortableHeader column={column}>Title</SortableHeader>
      ),
    },
    {
      accessorKey: "lec",
      header: "Lecture",
      cell: ({ row }) => {
        const course = row.original;
        
        // Use calculated total from backend first (most accurate)
        if (course.totalLec !== undefined) {
          return course.totalLec;
        }
        
        // Calculate from multiple subjects if available
        if (course.subjects && course.subjects.length > 0) {
          return course.subjects.reduce((sum, subject) => sum + (subject.lec || 0), 0);
        }
        
        // Fallback to legacy single subject or course's own value
        return course.subject?.lec ?? course.lec ?? 0;
      },
    },
    {
      accessorKey: "lab",
      header: ({ column }) => (
        <SortableHeader column={column}>Lab</SortableHeader>
      ),
      cell: ({ row }) => {
        const course = row.original;
        
        // Use calculated total from backend first (most accurate)
        if (course.totalLab !== undefined) {
          return course.totalLab;
        }
        
        // Calculate from multiple subjects if available
        if (course.subjects && course.subjects.length > 0) {
          return course.subjects.reduce((sum, subject) => sum + (subject.lab || 0), 0);
        }
        
        // Fallback to legacy single subject or course's own value
        return course.subject?.lab ?? course.lab ?? 0;
      },
    },
    {
      accessorKey: "prep",
      header: ({ column }) => (
        <SortableHeader column={column}>Prep</SortableHeader>
      ),
      cell: ({ row }) => {
        const course = row.original;
        
        // Use calculated total from backend first (most accurate)
        if (course.totalPrep !== undefined) {
          return course.totalPrep;
        }
        
        // Calculate from multiple subjects if available
        if (course.subjects && course.subjects.length > 0) {
          return course.subjects.reduce((sum, subject) => sum + (subject.prep || 0), 0);
        }
        
        // Fallback to legacy single subject or course's own value
        return course.subject?.prep ?? course.prep ?? 0;
      },
    },
    {
      accessorKey: "units",
      header: ({ column }) => (
        <SortableHeader column={column}>Units</SortableHeader>
      ),
      cell: ({ row }) => {
        const course = row.original;
        
        // Use calculated total from backend first (most accurate)
        if (course.totalUnits !== undefined) {
          return course.totalUnits;
        }
        
        // Calculate from multiple subjects if available
        if (course.subjects && course.subjects.length > 0) {
          return course.subjects.reduce((sum, subject) => sum + (subject.units || 0), 0);
        }
        
        // Fallback to legacy single subject or course's own value
        return course.subject?.units ?? course.units ?? "-";
      },
    },
    {
      accessorKey: "type",
      header: ({ column }) => (
        <SortableHeader column={column}>Type</SortableHeader>
      ),
      cell: ({ row }) => {
        const type = row.original.type;
        return type || "-";
      },
    },
    {
      accessorKey: "yearLevel",
      header: ({ column }) => (
        <SortableHeader column={column}>Year Level</SortableHeader>
      ),
      cell: ({ row }) => {
        const yearLevel = row.original.yearLevel;
        return yearLevel ? getEnumLabel(YearLevelLabels, yearLevel) : "-";
      },
      filterFn: (row, id, value) => {
        return value.includes(row.getValue(id));
      },
    },
    {
      accessorKey: "semester",
      header: ({ column }) => (
        <SortableHeader column={column}>Semester</SortableHeader>
      ),
      cell: ({ row }) => {
        const semester = row.original.semester;
        return semester ? getEnumLabel(SemesterLabels, semester) : "-";
      },
      filterFn: (row, id, value) => {
        return value.includes(row.getValue(id));
      },
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const course = row.original;
        return (
          <StatusSwitch
            checked={course.status === "ACTIVE"}
            onToggle={() => onToggleStatus(course.id)}
            mutationFn={
              toggleStatusMutation
                ? () => toggleStatusMutation.mutateAsync(course.id)
                : undefined
            }
            id={`status-switch-${course.id}`}
            entityName={`${course.name}`}
          />
        );
      },
      filterFn: (row, id, value) => {
        return value.includes(row.getValue(id));
      },
    },
    {
      id: "actions",
      enableHiding: false,
      cell: ({ row }) => {
        const course = row.original;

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
                  // Navigate to subjects page with course filter
                  const courseName = encodeURIComponent(course.name);
                  router.push(`/dashboard/subjects?course=${courseName}`);
                }}
              >
                <BookOpen className="mr-2 h-4 w-4" />
                View Subjects
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() =>
                  router.push(`/dashboard/courses/${course.code}/schedule`)
                }
              >
                <Calendar className="mr-2 h-4 w-4" />
                View Schedule
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onEdit(course)}>
                <Edit className="mr-2 h-4 w-4" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onViewSummary(course)}>
                <MoreHorizontal className="mr-2 h-4 w-4" />
                View Summary
              </DropdownMenuItem>
              <DropdownMenuItem
                className="text-destructive"
                onClick={() => handleDeleteClick(course)}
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

  const yearLevelOptions = Object.entries(YearLevelLabels).map(([value, label]) => ({
    label,
    value,
  }));

  const semesterOptions = Object.entries(SemesterLabels).map(([value, label]) => ({
    label,
    value,
  }));

  return (
    <>
      <ServerPaginatedDataTable
        columns={columns}
        data={{
          content: courses,
          totalElements: pagination?.totalElements || 0,
          totalPages: pagination?.totalPages || 0,
          number: pagination?.currentPage || 0,
          size: pagination?.pageSize || 10,
        }}
        loading={isLoading}
        onPageChange={pagination?.onPageChange}
        onPageSizeChange={pagination?.onPageSizeChange}
        searchKey="name"
        filterableColumns={[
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
              course "{courseToDelete?.name}".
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
