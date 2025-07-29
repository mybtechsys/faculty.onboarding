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
} from "lucide-react";
import type { SectionData, Semester, YearLevel, Status } from "../data/schema";
import { PaginatedResponse } from "@/lib/types/pagination";
import { useCurriculumList } from "../hooks/use-curriculum-list";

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
import React from "react";

interface SectionTableProps {
  paginatedData?: PaginatedResponse<SectionData>;
  onEdit: (section: SectionData) => void;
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
}

export function SectionTable({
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
}: SectionTableProps) {
  const router = useRouter();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [sectionToDelete, setSectionToDelete] = useState<SectionData | null>(
    null
  );

  // Fetch curriculum list for mapping IDs to names
  const { data: curriculumList = [] } = useCurriculumList();

  // Create a mapping from curriculum ID to curriculum details
  const curriculumMap = new Map(
    curriculumList.map((curriculum) => [curriculum.id, curriculum])
  );

  const handleDeleteClick = (section: SectionData) => {
    setSectionToDelete(section);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    if (sectionToDelete) {
      onDelete(sectionToDelete.id);
      setDeleteDialogOpen(false);
      setSectionToDelete(null);
    }
  };

  const handleExport = (data: SectionData[]) => {
    const exportData = data.map(
      ({ id, createdAt, updatedAt, curriculum, ...rest }) => ({
        ...rest,
        curriculum:
          curriculum && typeof curriculum === "object"
            ? `${curriculum.program.name} - ${curriculum.effectivity}`
            : curriculum,
      })
    );
    exportToCSV(
      exportData,
      `sections-export-${new Date().toISOString().split("T")[0]}`,
      [
        { key: "name", label: "Section Name" },
        { key: "curriculum", label: "Curriculum" },
        { key: "academicYear", label: "Academic Year" },
        { key: "semester", label: "Semester" },
        { key: "yearLevel", label: "Year Level" },
        { key: "status", label: "Status" },
      ]
    );
  };

  // Helper function to get curriculum display name
  const getCurriculumDisplayName = (curriculum: any) => {
    if (curriculum && typeof curriculum === "object") {
      const programName = curriculum.program?.name || "";
      const effectivity = curriculum.effectivity || "";
      return effectivity ? `${programName} (${effectivity})` : programName;
    }

    // If curriculum is an ID string, look it up in the curriculum map
    if (typeof curriculum === "string") {
      const curriculumData = curriculumMap.get(curriculum);
      if (curriculumData) {
        const programName = curriculumData.program?.name || "";
        const effectivity = curriculumData.effectivity || "";
        return effectivity ? `${programName} (${effectivity})` : programName;
      }
      return curriculum; // Return the ID if not found
    }

    return curriculum || "-";
  };

  const columns: ColumnDef<SectionData>[] = [
    {
      id: "schedule",
      header: "Schedule",
      cell: ({ row }) => {
        const section = row.original;
        return (
          <Button
            variant="default"
            size="sm"
            onClick={() => router.push(`/dashboard/sections/${section.id}`)}
          >
            <Calendar className="h-4 w-4 mr-1" />
            View
          </Button>
        );
      },
    },
    {
      accessorKey: "name",
      header: ({ column }) => (
        <SortableHeader column={column}>Section Name</SortableHeader>
      ),
    },
    {
      accessorKey: "curriculumId",
      header: () => null,
      cell: () => null,
      enableHiding: false,
      enableColumnFilter: true,
      filterFn: (row, id, value) => {
        return value.includes(row.getValue(id));
      },
    },
    {
      accessorKey: "curriculum",
      header: ({ column }) => (
        <SortableHeader column={column}>Curriculum</SortableHeader>
      ),
      cell: ({ row }) => {
        const curriculum = row.original.curriculum;
        return getCurriculumDisplayName(curriculum);
      },
    },
    {
      accessorKey: "academicYear",
      header: ({ column }) => (
        <SortableHeader column={column}>Academic Year</SortableHeader>
      ),
    },
    {
      accessorKey: "semester",
      header: "Semester",
      cell: ({ row }) => {
        const semester = row.getValue("semester") as Semester;
        const semesterConfig = {
          FIRST_SEMESTER: {
            text: "First Semester",
            variant: "default" as const,
          },
          SECOND_SEMESTER: {
            text: "Second Semester",
            variant: "secondary" as const,
          },
          SUMMER: { text: "Summer", variant: "destructive" as const },
          INTERSESSION: { text: "Intersession", variant: "outline" as const },
        };
        const config = semesterConfig[semester] || {
          text: semester,
          variant: "outline" as const,
        };
        return <Badge variant={config.variant}>{config.text}</Badge>;
      },
    },
    {
      accessorKey: "yearLevel",
      header: ({ column }) => (
        <SortableHeader column={column}>Year Level</SortableHeader>
      ),
      cell: ({ row }) => {
        const yearLevel = row.getValue("yearLevel") as YearLevel;
        const displayText =
          {
            FIRST_YEAR: "First Year",
            SECOND_YEAR: "Second Year",
            THIRD_YEAR: "Third Year",
            FOURTH_YEAR: "Fourth Year",
            FIFTH_YEAR: "Fifth Year",
          }[yearLevel] || yearLevel;
        return displayText;
      },
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const section = row.original;
        return (
          <StatusSwitch
            checked={section.status === "ACTIVE"}
            onToggle={() => onToggleStatus(section.id)}
            mutationFn={
              toggleStatusMutation
                ? () => toggleStatusMutation.mutateAsync(section.id)
                : undefined
            }
            id={`status-switch-${section.id}`}
            entityName={`${section.name}`}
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
        const section = row.original;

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
                onClick={() => router.push(`/dashboard/sections/${section.id}`)}
              >
                <Calendar className="mr-2 h-4 w-4" />
                View Schedule
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onEdit(section)}>
                <Edit className="mr-2 h-4 w-4" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem
                className="text-destructive"
                onClick={() => handleDeleteClick(section)}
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

  const semesterOptions = [
    { label: "First Semester", value: "FIRST_SEMESTER" },
    { label: "Second Semester", value: "SECOND_SEMESTER" },
    { label: "Summer", value: "SUMMER" },
    { label: "Intersession", value: "INTERSESSION" },
  ];

  const yearLevelOptions = [
    { label: "First Year", value: "FIRST_YEAR" },
    { label: "Second Year", value: "SECOND_YEAR" },
    { label: "Third Year", value: "THIRD_YEAR" },
    { label: "Fourth Year", value: "FOURTH_YEAR" },
    { label: "Fifth Year", value: "FIFTH_YEAR" },
  ];

  // Get unique academic years from the data
  const academicYearOptions = React.useMemo(() => {
    if (!paginatedData?.content) return [];
    const years = new Set(
      paginatedData.content
        .map((section) => section.academicYear)
        .filter(Boolean)
    );
    return Array.from(years)
      .sort()
      .map((year) => ({
        label: year,
        value: year,
      }));
  }, [paginatedData?.content]);

  // Get curriculum options from the loaded curriculum list
  const curriculumOptions = React.useMemo(() => {
    return curriculumList.map((curriculum) => ({
      label: getCurriculumDisplayName(curriculum),
      value: curriculum.id,
    }));
  }, [curriculumList]);

  return (
    <>
      <ServerPaginatedDataTable
        columns={columns}
        data={paginatedData}
        loading={isLoading}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
        onSortChange={onSortChange}
        searchKey="name"
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        filters={filters}
        onFilterChange={onFilterChange}
        filterableColumns={[
          {
            id: "curriculumId",
            title: "Program/Curriculum",
            options: curriculumOptions,
          },
          {
            id: "status",
            title: "Status",
            options: statusOptions,
          },
          {
            id: "academicYear",
            title: "Academic Year",
            options: academicYearOptions,
          },
          {
            id: "semester",
            title: "Semester",
            options: semesterOptions,
          },
          {
            id: "yearLevel",
            title: "Year Level",
            options: yearLevelOptions,
          },
        ]}
      />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the
              section "{sectionToDelete?.name}" for{" "}
              {sectionToDelete &&
                getCurriculumDisplayName(sectionToDelete.curriculum)}
              .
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
