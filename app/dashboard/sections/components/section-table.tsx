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
  UserPlus,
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
import { Combobox, type ComboboxOption } from "@/components/ui/combobox";
import React from "react";
import { useSections } from "../hooks/use-sections";
import { useActiveEffectivityYears } from "@/app/dashboard/settings/effectivity-years/hooks/use-effectivity-years";
import type { CurriculumData } from "@/lib/types/api";

interface SectionTableProps {
  paginatedData?: PaginatedResponse<SectionData>;
  onEdit: (section: SectionData) => void;
  onToggleStatus: (id: string) => void;
  toggleStatusMutation?: any;
  onDelete: (id: string) => void;
  onLinkProgramAdmin: (section: SectionData) => void;
  isLoading?: boolean;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  onSortChange?: (sortBy: string, sortDirection: "ASC" | "DESC") => void;
  filters?: Record<string, string[]>;
  onFilterChange?: (filters: Record<string, string[]>) => void;
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  curriculums?: CurriculumData[];
  selectedCurriculumId?: string | null;
  onCurriculumChange?: (curriculumId: string | null) => void;
}

export function SectionTable({
  paginatedData,
  onEdit,
  onToggleStatus,
  toggleStatusMutation,
  onDelete,
  onLinkProgramAdmin,
  isLoading = false,
  onPageChange,
  onPageSizeChange,
  onSortChange,
  filters,
  onFilterChange,
  searchQuery,
  onSearchChange,
  curriculums = [],
  selectedCurriculumId,
  onCurriculumChange,
}: SectionTableProps) {
  const router = useRouter();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [sectionToDelete, setSectionToDelete] = useState<SectionData | null>(
    null
  );
  const [localSearchQuery, setLocalSearchQuery] = useState(searchQuery || "");

  // Fetch curriculum list for mapping IDs to names
  const { data: curriculumList = [] } = useCurriculumList();

  // Fetch all sections (unfiltered) to get all possible filter values
  const { data: allSections = [] } = useSections();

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

  // Filter data locally to include both section name and curriculum search
  const filteredData = React.useMemo(() => {
    if (!paginatedData?.content) {
      return paginatedData;
    }

    // If no search query, return all data
    if (!localSearchQuery || localSearchQuery.trim() === "") {
      return paginatedData;
    }

    const query = localSearchQuery.toLowerCase().trim();
    const filtered = paginatedData.content.filter((section) => {
      // Check section name
      if (section.name?.toLowerCase().includes(query)) {
        return true;
      }
      
      // Check curriculum/program name
      const curriculumName = getCurriculumDisplayName(section.curriculum).toLowerCase();
      if (curriculumName.includes(query)) {
        return true;
      }
      
      // Check academic year
      if (section.academicYear?.toLowerCase().includes(query)) {
        return true;
      }
      
      return false;
    });

    return {
      ...paginatedData,
      content: filtered,
      totalElements: filtered.length,
      numberOfElements: filtered.length,
      // Update pagination info for filtered results
      totalPages: Math.ceil(filtered.length / (paginatedData.size || 10)),
      empty: filtered.length === 0,
    };
  }, [paginatedData, localSearchQuery, getCurriculumDisplayName]);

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
      programAdmin: section.createdBy ?
        `${section.createdBy.firstName || ""} ${section.createdBy.lastName || ""}`.trim() || section.createdBy.username || section.createdBy.email
        : "N/A",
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
        { key: "programAdmin", label: "Program Administrator" },
        { key: "status", label: "Status" },
        { key: "createdDate", label: "Created Date" },
      ]
    );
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
            GRADE_11: "Grade 11",
            GRADE_12: "Grade 12",
          }[yearLevel] || yearLevel;
        return displayText;
      },
    },
    {
      accessorKey: "createdBy",
      header: ({ column }) => (
        <SortableHeader column={column}>Program Admin</SortableHeader>
      ),
      cell: ({ row }) => {
        const section = row.original;
        if (!section.createdBy) {
          return <span className="text-muted-foreground">-</span>;
        }
        const admin = section.createdBy;
        const displayName = `${admin.firstName || ""} ${admin.lastName || ""}`.trim() || admin.username || admin.email;
        return (
          <div className="flex flex-col">
            <span className="text-sm font-medium">{displayName}</span>
            <span className="text-xs text-muted-foreground">{admin.email}</span>
          </div>
        );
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
              <DropdownMenuItem onClick={() => onLinkProgramAdmin(section)}>
                <UserPlus className="mr-2 h-4 w-4" />
                Link to Program Admin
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
    { label: "Grade 11", value: "GRADE_11" },
    { label: "Grade 12", value: "GRADE_12" },
  ];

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

  // Prepare curriculum options for Combobox
  const curriculumOptionsForCombobox: ComboboxOption[] = React.useMemo(() => {
    const options: ComboboxOption[] = [
      { value: "all", label: "All Sections" },
      ...curriculums.map((curriculum) => ({
        value: curriculum.id,
        label: getCurriculumDisplayName(curriculum),
        programName: curriculum.program?.name || "",
        effectivity: curriculum.effectivity,
      })),
    ];
    return options;
  }, [curriculums, getCurriculumDisplayName]);

  return (
    <>
      {/* Curriculum Filter Dropdown with Search */}
      {curriculums.length > 0 && onCurriculumChange && (
        <div className="mb-4 flex items-center gap-2">
          <label className="text-sm font-medium">Filter by Curriculum:</label>
          <Combobox
            options={curriculumOptionsForCombobox}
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
        data={filteredData}
        loading={isLoading}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
        onSortChange={onSortChange}
        searchKey="section/curriculum"
        searchQuery={localSearchQuery}
        onSearchChange={(query) => {
          setLocalSearchQuery(query);
          // Call parent's onSearchChange to trigger API call with all sections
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
