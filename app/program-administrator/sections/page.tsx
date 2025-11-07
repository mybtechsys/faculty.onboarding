"use client";

import { useState, useCallback, useMemo, useEffect } from "react";
import { Plus, Upload, Calendar } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useDebounce } from "@/hooks/use-debounce";
import { PaginationParams } from "@/lib/types/pagination";
import { Combobox } from "@/components/ui/combobox";
import {
  useCurrentEffectivityYear,
  useActiveEffectivityYears,
} from "@/app/dashboard/settings/effectivity-years/hooks/use-effectivity-years";
import {
  useProgramAdminSections,
  useCreateProgramAdminSection,
  useUpdateProgramAdminSection,
  useDeleteProgramAdminSection,
  useToggleProgramAdminSectionStatus,
  useDuplicateProgramAdminSection
} from "./hooks/use-program-admin-sections";
import { ProgramAdminSectionTable } from "./components/program-admin-section-table";
import { ProgramAdminAddSectionDialog } from "./components/program-admin-add-section-dialog";
import { EditSectionDialog } from "@/app/dashboard/sections/components/edit-section-dialog";
import { DuplicateSectionDialog } from "./components/duplicate-section-dialog";
import type { SectionData } from "@/app/dashboard/sections/data/schema";

export default function ProgramAdministratorSectionsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [selectedSection, setSelectedSection] = useState<SectionData | null>(null);
  const [sectionToDuplicate, setSectionToDuplicate] = useState<SectionData | null>(null);

  // Fetch current and active academic years
  const { data: currentYear, isLoading: isCurrentYearLoading } = useCurrentEffectivityYear();
  const { data: activeYears = [], isLoading: isYearsLoading } = useActiveEffectivityYears();

  // Academic year filter state - defaults to current year
  const [selectedAcademicYear, setSelectedAcademicYear] = useState<string>("");

  // Initialize with current year when it loads
  useEffect(() => {
    if (currentYear && !selectedAcademicYear) {
      setSelectedAcademicYear(currentYear.yearRange);
    }
  }, [currentYear, selectedAcademicYear]);

  // Use single state object for pagination params (following faculty page pattern)
  const [paginationParams, setPaginationParams] = useState<PaginationParams>({
    page: 0,
    size: 10,
    sortBy: "createdAt",
    sortDirection: "DESC",
  });

  // Separate filter state
  const [filters, setFilters] = useState<Record<string, string[]>>({});
  const [searchQuery, setSearchQuery] = useState(searchParams.get("search") || "");

  // Debounce search to prevent excessive API calls
  const debouncedSearchQuery = useDebounce(searchQuery, 500);

  // CRITICAL: Memoize query params to prevent infinite loops
  // Include academic year filter in the query params
  const queryParams = useMemo(
    () => ({
      ...paginationParams,
      filters: {
        ...filters,
        ...(selectedAcademicYear && { academicYear: [selectedAcademicYear] }),
        ...(debouncedSearchQuery && { search: debouncedSearchQuery }),
      },
    }),
    [paginationParams, filters, selectedAcademicYear, debouncedSearchQuery]
  );

  // React Query hooks - using program-administrator specific endpoints only
  const { data: sectionsData, isLoading } = useProgramAdminSections(queryParams);
  const createSectionMutation = useCreateProgramAdminSection();
  const updateSectionMutation = useUpdateProgramAdminSection();
  const deleteSectionMutation = useDeleteProgramAdminSection();
  const toggleStatusMutation = useToggleProgramAdminSectionStatus();
  const duplicateSectionMutation = useDuplicateProgramAdminSection();

  // Use useCallback for all handlers to prevent re-renders
  const handlePageChange = useCallback((page: number) => {
    setPaginationParams((prev) => ({ ...prev, page }));
  }, []);

  const handlePageSizeChange = useCallback((size: number) => {
    setPaginationParams((prev) => ({ ...prev, size, page: 0 }));
  }, []);

  const handleFilterChange = useCallback((newFilters: Record<string, string[]>) => {
    setFilters(newFilters);
    setPaginationParams((prev) => ({ ...prev, page: 0 })); // Reset to page 0
  }, []);

  const handleSearchChange = useCallback((query: string) => {
    setSearchQuery(query);
  }, []);

  const handleSortChange = useCallback((sortBy: string, sortDirection: "ASC" | "DESC") => {
    setPaginationParams((prev) => ({ ...prev, sortBy, sortDirection, page: 0 }));
  }, []);

  // Reset to first page when debounced search actually changes
  useEffect(() => {
    if (debouncedSearchQuery !== undefined) {
      setPaginationParams((prev) => ({ ...prev, page: 0 }));
    }
  }, [debouncedSearchQuery]);

  const handleEdit = useCallback((section: SectionData) => {
    setSelectedSection(section);
  }, []);

  const handleDelete = useCallback(async (id: string) => {
    await deleteSectionMutation.mutateAsync(id);
  }, [deleteSectionMutation]);

  const handleToggleStatus = useCallback(async (id: string) => {
    await toggleStatusMutation.mutateAsync(id);
  }, [toggleStatusMutation]);

  const handleDuplicate = useCallback((section: SectionData) => {
    setSectionToDuplicate(section);
  }, []);

  const handleDuplicateConfirm = useCallback(async (sectionId: string, newAcademicYear: string) => {
    await duplicateSectionMutation.mutateAsync({ id: sectionId, academicYear: newAcademicYear });
    setSectionToDuplicate(null);
  }, [duplicateSectionMutation]);

  const handleAcademicYearChange = useCallback((year: string) => {
    setSelectedAcademicYear(year);
    setPaginationParams((prev) => ({ ...prev, page: 0 })); // Reset to page 0
  }, []);

  // Prepare academic year options for Combobox
  const academicYearOptions = useMemo(() => {
    return activeYears
      .map((year) => ({
        value: year.yearRange,
        label: year.yearRange,
        isCurrent: year.isCurrent,
      }))
      .sort((a, b) => b.label.localeCompare(a.label)); // Sort descending (newest first)
  }, [activeYears]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">My Sections</h1>
          <p className="text-muted-foreground">
            View and manage sections you have created
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => router.push("/program-administrator/sections/import")}>
            <Upload className="mr-2 h-4 w-4" />
            Bulk Import
          </Button>
          <Button onClick={() => setIsAddDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Section
          </Button>
        </div>
      </div>

      {/* Academic Year Filter - Prominent placement outside table */}
      <div className="flex items-center gap-4 p-4 border rounded-lg bg-muted/50">
        <div className="flex items-center gap-2">
          <Calendar className="h-5 w-5 text-muted-foreground" />
          <Label htmlFor="academic-year-filter" className="text-sm font-medium">
            Academic Year:
          </Label>
        </div>
        <div className="w-[250px]">
          <Combobox
            options={academicYearOptions}
            value={selectedAcademicYear}
            onValueChange={handleAcademicYearChange}
            placeholder={isYearsLoading ? "Loading..." : "Select academic year"}
            searchPlaceholder="Search years..."
            emptyText="No academic years available"
            disabled={isYearsLoading}
            renderOption={(option) => (
              <div className="flex items-center justify-between w-full">
                <span className={option.isCurrent ? "font-semibold" : ""}>
                  {option.label}
                </span>
                {option.isCurrent && (
                  <span className="text-xs bg-primary text-primary-foreground px-2 py-0.5 rounded">
                    Current
                  </span>
                )}
              </div>
            )}
          />
        </div>
        {selectedAcademicYear && (
          <div className="text-sm text-muted-foreground">
            Showing sections for <span className="font-semibold">{selectedAcademicYear}</span>
          </div>
        )}
      </div>

      <ProgramAdminSectionTable
        paginatedData={sectionsData}
        isLoading={isLoading}
        onPageChange={handlePageChange}
        onPageSizeChange={handlePageSizeChange}
        onSortChange={handleSortChange}
        onFilterChange={handleFilterChange}
        onSearchChange={handleSearchChange}
        filters={filters}
        searchQuery={searchQuery}
        onEdit={handleEdit}
        onToggleStatus={handleToggleStatus}
        toggleStatusMutation={toggleStatusMutation}
        onDelete={handleDelete}
        onDuplicate={handleDuplicate}
      />

      <ProgramAdminAddSectionDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        onAdd={async (section) => {
          await createSectionMutation.mutateAsync(section);
          setIsAddDialogOpen(false);
        }}
        isLoading={createSectionMutation.isPending}
      />

      {selectedSection && (
        <EditSectionDialog
          section={selectedSection}
          open={!!selectedSection}
          onOpenChange={(open) => !open && setSelectedSection(null)}
          onSave={async (updatedSection) => {
            await updateSectionMutation.mutateAsync({
              id: updatedSection.id,
              data: updatedSection,
            });
            setSelectedSection(null);
          }}
          isLoading={updateSectionMutation.isPending}
        />
      )}

      <DuplicateSectionDialog
        section={sectionToDuplicate}
        open={!!sectionToDuplicate}
        onOpenChange={(open) => !open && setSectionToDuplicate(null)}
        onDuplicate={handleDuplicateConfirm}
        isLoading={duplicateSectionMutation.isPending}
      />
    </div>
  );
}