"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ColumnDef } from "@tanstack/react-table";
import {
  Edit,
  MoreHorizontal,
  Trash2,
  Calendar,
  Copy,
} from "lucide-react";
import type { SectionData, Semester, YearLevel, Status } from "@/app/dashboard/sections/data/schema";
import { PaginatedResponse } from "@/lib/types/pagination";
import { useProgramAdminCurriculums } from "../../hooks/use-program-admin-options";

import { Button } from "@/components/ui/button";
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
import { useProgramAdminSectionsAll } from "../hooks/use-program-admin-sections";
import { useActiveEffectivityYears } from "@/app/dashboard/settings/effectivity-years/hooks/use-effectivity-years";
import Link from "next/link";

interface ProgramAdminSectionTableProps {
  paginatedData?: PaginatedResponse<SectionData>;
  onEdit: (section: SectionData) => void;
  onToggleStatus: (id: string) => void;
  toggleStatusMutation?: any;
  onDelete: (id: string) => void;
  onDuplicate?: (section: SectionData) => void;
  isLoading?: boolean;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  onSortChange?: (sortBy: string, sortDirection: "ASC" | "DESC") => void;
  filters?: Record<string, string[]>;
  onFilterChange?: (filters: Record<string, string[]>) => void;
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
}

export function ProgramAdminSectionTable({
  paginatedData,
  onEdit,
  onToggleStatus,
  toggleStatusMutation,
  onDelete,
  onDuplicate,
  isLoading = false,
  onPageChange,
  onPageSizeChange,
  onSortChange,
  filters,
  onFilterChange,
  searchQuery,
  onSearchChange,
}: ProgramAdminSectionTableProps) {
  const router = useRouter();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [sectionToDelete, setSectionToDelete] = useState<SectionData | null>(
    null
  );
  const [localSearchQuery, setLocalSearchQuery] = useState(searchQuery || "");

  // Fetch curriculum list for mapping IDs to names - using Program Admin filtered list
  const { data: curriculumResponse } = useProgramAdminCurriculums();
  const curriculumList = React.useMemo(() => {
    if (!curriculumResponse) return [];
    // Map the response to match the expected format
    return curriculumResponse.map(curr => ({
      id: curr.id,
      program: {
        name: curr.programName || '',
        shortName: curr.programShortName || ''
      },
      effectivity: curr.effectivity || ''
    }));
  }, [curriculumResponse]);
  
  // Fetch all sections (unfiltered) to get all possible filter values
  const { data: allSectionsData } = useProgramAdminSectionsAll(0, 1000, undefined, undefined);
  const allSections = allSectionsData?.content || [];

  // Fetch effectivity years from settings
  const { data: effectivityYears = [] } = useActiveEffectivityYears();

  // Create a mapping from curriculum ID to curriculum details
  const curriculumMap = new Map(
    curriculumList.map((curriculum) => [curriculum.id, curriculum])
  );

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

  // Sync local search query with parent
  React.useEffect(() => {
    setLocalSearchQuery(searchQuery || "");
  }, [searchQuery]);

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
    const exportData = data.map((section) => ({
      name: section.name,
      curriculum:
        section.curriculum && typeof section.curriculum === "object"
          ? `${section.curriculum.program.name} - ${section.curriculum.effectivity}`
          : section.curriculum,
      academicYear: section.academicYear,
      semester: section.semester,
      yearLevel: section.yearLevel,
      status: section.status,
      createdDate: section.createdAt ? new Date(section.createdAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric"
      }) : "N/A",
    }));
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
        { key: "createdDate", label: "Created Date" },
      ]
    );
  };

  const columns: ColumnDef<SectionData>[] = [
    {
      id: "schedule",
      header: () => <div className="whitespace-nowrap">Schedule</div>,
      cell: ({ row }) => {
        const section = row.original;
        const params = new URLSearchParams();

        // Get curriculum ID
        const curriculumId = typeof section.curriculum === 'string'
          ? section.curriculum
          : section.curriculum?.id || section.curriculumId;

        if (curriculumId) {
          params.append('curriculum', curriculumId);
        }
        if (section.academicYear) {
          params.append('academicYear', section.academicYear);
        }
        if (section.semester) {
          params.append('semester', section.semester);
        }
        // Add year level if available
        if (section.yearLevel) {
          params.append('yearLevel', section.yearLevel);
        }
        // IMPORTANT: Add section ID so it's pre-selected on the schedules page
        if (section.id) {
          params.append('section', section.id);
        }

        return (
          <Link href={`/program-administrator/schedules?${params.toString()}`}>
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
      accessorKey: "name",
      header: "Section Name",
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
      header: "Curriculum",
      cell: ({ row }) => {
        const curriculum = row.original.curriculum;
        return getCurriculumDisplayName(curriculum);
      },
    },
    {
      accessorKey: "academicYear",
      header: "Academic Year",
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
      header: "Year Level",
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
        const params = new URLSearchParams();

        // Get curriculum ID
        const curriculumId = typeof section.curriculum === 'string'
          ? section.curriculum
          : section.curriculum?.id || section.curriculumId;

        if (curriculumId) {
          params.append('curriculum', curriculumId);
        }
        if (section.academicYear) {
          params.append('academicYear', section.academicYear);
        }
        if (section.semester) {
          params.append('semester', section.semester);
        }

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
                onClick={() => router.push(`/program-administrator/schedules?${params.toString()}`)}
              >
                <Calendar className="mr-2 h-4 w-4" />
                View Schedule
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onEdit(section)}>
                <Edit className="mr-2 h-4 w-4" />
                Edit
              </DropdownMenuItem>
              {onDuplicate && (
                <DropdownMenuItem onClick={() => onDuplicate(section)}>
                  <Copy className="mr-2 h-4 w-4" />
                  Duplicate
                </DropdownMenuItem>
              )}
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
    { label: "Grade 11", value: "GRADE_11" },
    { label: "Grade 12", value: "GRADE_12" },
  ];

  // Get unique academic years from all sections (unfiltered)
  // Combine academic years from effectivity years settings and existing sections
  const academicYearOptions = React.useMemo(() => {
    const years = new Set<string>();

    // Add effectivity years from settings
    if (effectivityYears && effectivityYears.length > 0) {
      effectivityYears.forEach((year) => {
        if (year.yearRange) {
          years.add(year.yearRange);
        }
      });
    }

    // Also add academic years from existing sections (in case some are not in settings)
    allSections.forEach((section) => {
      if (section.academicYear) {
        years.add(section.academicYear);
      }
    });

    // If we still don't have years from allSections, check current paginated data
    if (years.size === 0 && paginatedData?.content) {
      paginatedData.content.forEach((section) => {
        if (section.academicYear) {
          years.add(section.academicYear);
        }
      });
    }

    // If no data available, generate fallback options
    if (years.size === 0) {
      const currentYear = new Date().getFullYear();
      years.add(`${currentYear - 1}-${currentYear}`);
      years.add(`${currentYear}-${currentYear + 1}`);
      years.add(`${currentYear + 1}-${currentYear + 2}`);
    }

    // Convert to array, sort, and map to options
    return Array.from(years)
      .sort()
      .map((year) => ({
        label: year,
        value: year,
      }));
  }, [allSections, paginatedData?.content, effectivityYears]);

  // Get curriculum options from the loaded curriculum list - ensure unique by label
  const curriculumOptions = React.useMemo(() => {
    // Use a Map to ensure unique options by label (display name)
    // This prevents duplicate entries with the same display name
    const uniqueOptionsByLabel = new Map();
    
    curriculumList.forEach((curriculum) => {
      const label = getCurriculumDisplayName(curriculum);
      const value = curriculum.id;
      
      // Only add if we haven't seen this label before
      // This ensures each program/curriculum appears only once in the filter
      if (!uniqueOptionsByLabel.has(label)) {
        uniqueOptionsByLabel.set(label, { label, value });
      }
    });
    
    // Convert Map values to array and sort alphabetically by label
    return Array.from(uniqueOptionsByLabel.values()).sort((a, b) => 
      a.label.localeCompare(b.label)
    );
  }, [curriculumList, getCurriculumDisplayName]);

  return (
    <>
      <ServerPaginatedDataTable
        columns={columns}
        data={paginatedData}
        loading={isLoading}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
        onSortChange={onSortChange}
        searchKey="Section Code"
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
