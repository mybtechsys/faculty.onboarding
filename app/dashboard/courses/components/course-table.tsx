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
import { PaginatedResponse } from "@/lib/types/pagination";
import type { CurriculumData } from "@/lib/types/api";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface CourseTableProps {
  data: PaginatedResponse<CourseData> | undefined;
  loading?: boolean;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  onSortChange?: (sortBy: string, sortDirection: "ASC" | "DESC") => void;
  onFilterChange?: (filters: Record<string, string[]>) => void;
  onSearchChange?: (query: string) => void;
  filters?: Record<string, string[]>;
  searchQuery?: string;
  onEdit: (course: CourseData) => void;
  onToggleStatus: (id: string) => void;
  toggleStatusMutation?: any;
  onDelete: (id: string) => void;
  onViewSummary: (course: CourseData) => void;
  curriculums?: CurriculumData[];
  selectedCurriculumId?: string | null;
  onCurriculumChange?: (curriculumId: string | null) => void;
}

export function CourseTable({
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
  onViewSummary,
  curriculums = [],
  selectedCurriculumId,
  onCurriculumChange,
}: CourseTableProps) {
  const courses = data?.content || [];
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
    const exportData = data.map((course) => ({
      code: course.code || "",
      curriculum: course.curriculum?.program?.name || course.program?.name || "No Curriculum",
      effectivity: course.curriculum?.effectivity || "",
      lec: course.totalLec ?? course.lec ?? 0,
      lab: course.totalLab ?? course.lab ?? 0,
      prep: course.totalPrep ?? course.prep ?? 0,
      units: course.totalUnits ?? course.units ?? 0,
      yearLevel: course.yearLevel,
      semester: course.semester,
      status: course.status,
      createdDate: course.createdAt
        ? new Date(course.createdAt).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          })
        : "N/A",
    }));
    exportToCSV(
      exportData,
      `courses-export-${new Date().toISOString().split("T")[0]}`,
      [
        { key: "code", label: "Course Code" },
        { key: "curriculum", label: "Curriculum" },
        { key: "effectivity", label: "Year" },
        { key: "lec", label: "Lec" },
        { key: "lab", label: "Lab" },
        { key: "prep", label: "Prep" },
        { key: "units", label: "Units" },
        { key: "yearLevel", label: "Year Level" },
        { key: "semester", label: "Semester" },
        { key: "status", label: "Status" },
        { key: "createdDate", label: "Created Date" },
      ]
    );
  };

  const columns: ColumnDef<CourseData>[] = [
    {
      id: "viewSubjects",
      header: "Subjects",
      cell: ({ row }) => {
        const course = row.original;
        return (
          <Button
            size="sm"
            onClick={() => {
              // Navigate to course subjects page
              router.push(`/dashboard/courses/${course.id}/subjects`);
            }}
            className="h-8"
          >
            <BookOpen className="mr-2 h-4 w-4" />
            Subjects
          </Button>
        );
      },
    },
    {
      accessorKey: "code",
      header: ({ column }) => (
        <SortableHeader column={column}>Code</SortableHeader>
      ),
      cell: ({ row }) => {
        const code = row.original.code;
        return (
          <span className="font-medium">{code || "-"}</span>
        );
      },
    },
    {
      accessorKey: "curriculum",
      header: ({ column }) => (
        <SortableHeader column={column}>Curriculum</SortableHeader>
      ),
      cell: ({ row }) => {
        const course = row.original;
        const curriculum = course.curriculum;
        const program = course.program;
        
        // Use curriculum program name or fall back to course program name
        const programName = curriculum?.program?.name || program?.name || "No Curriculum";
        const effectivity = curriculum?.effectivity || "";
        
        return (
          <div className="flex flex-col">
            <span className="text-sm font-medium">{programName}</span>
            {effectivity && (
              <span className="text-xs text-muted-foreground">{effectivity}</span>
            )}
          </div>
        );
      },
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
          return course.subjects.reduce(
            (sum, subject) => sum + (subject.lec || 0),
            0
          );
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
          return course.subjects.reduce(
            (sum, subject) => sum + (subject.lab || 0),
            0
          );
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
          return course.subjects.reduce(
            (sum, subject) => sum + (subject.prep || 0),
            0
          );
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
          return course.subjects.reduce(
            (sum, subject) => sum + (subject.units || 0),
            0
          );
        }

        // Fallback to legacy single subject or course's own value
        return course.subject?.units ?? course.units ?? "-";
      },
    },

    {
      accessorKey: "yearLevel",
      header: ({ column }) => (
        <SortableHeader column={column}>Year Level</SortableHeader>
      ),
      cell: ({ row }) => {
        const yearLevel = row.original.yearLevel;
        if (!yearLevel) return "-";

        const label = getEnumLabel(YearLevelLabels, yearLevel);

        // Using direct colors based on chart colors
        const yearLevelClasses = {
          FIRST_YEAR: "bg-[#5F52E5] text-white hover:bg-[#5347CD]", // Purple (chart-1)
          SECOND_YEAR: "bg-[#818CF8] text-white hover:bg-[#6D75F4]", // Light purple (chart-2)
          THIRD_YEAR: "bg-[#60A5FA] text-white hover:bg-[#4696FA]", // Blue (chart-3)
          FOURTH_YEAR: "bg-[#14B8A6] text-white hover:bg-[#16C8C7]", // Teal (chart-4)
          FIFTH_YEAR: "bg-[#5EEAD4] text-white hover:bg-[#4DD9C5]", // Light teal (chart-5)
        };

        return (
          <Badge
            className={`${
              yearLevelClasses[yearLevel] || "bg-gray-500 text-white"
            } font-medium border-0`}
          >
            {label}
          </Badge>
        );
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
                  // Navigate to course subjects page
                  router.push(`/dashboard/courses/${course.id}/subjects`);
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

  const yearLevelOptions = Object.entries(YearLevelLabels).map(
    ([value, label]) => ({
      label,
      value,
    })
  );

  const semesterOptions = Object.entries(SemesterLabels).map(
    ([value, label]) => ({
      label,
      value,
    })
  );

  return (
    <>
      {/* Curriculum Filter Dropdown */}
      {curriculums.length > 0 && onCurriculumChange && (
        <div className="mb-4 flex items-center gap-2">
          <label className="text-sm font-medium">Filter by Curriculum:</label>
          <Select
            value={selectedCurriculumId || "all"}
            onValueChange={(value) => onCurriculumChange(value === "all" ? null : value)}
          >
            <SelectTrigger className="w-[300px]">
              <SelectValue placeholder="Select a curriculum" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Courses</SelectItem>
              {curriculums.map((curriculum) => (
                <SelectItem key={curriculum.id} value={curriculum.id}>
                  {curriculum.program?.name || "Unknown Program"} - {curriculum.effectivity}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}
      
      <ServerPaginatedDataTable
        columns={columns}
        data={data}
        loading={loading}
        currentPage={data?.number}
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
