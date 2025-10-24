"use client";

import { useState, useCallback, useMemo, useEffect } from "react";
import { Plus, Upload } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useDebounce } from "@/hooks/use-debounce";
import { PaginationParams } from "@/lib/types/pagination";
import {
  useProgramAdminSections,
  useCreateProgramAdminSection,
  useUpdateProgramAdminSection,
  useDeleteProgramAdminSection,
  useToggleProgramAdminSectionStatus
} from "./hooks/use-program-admin-sections";
import { ProgramAdminSectionTable } from "./components/program-admin-section-table";
import { ProgramAdminAddSectionDialog } from "./components/program-admin-add-section-dialog";
import { EditSectionDialog } from "@/app/dashboard/sections/components/edit-section-dialog";
import type { SectionData } from "@/app/dashboard/sections/data/schema";

export default function ProgramAdministratorSectionsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [selectedSection, setSelectedSection] = useState<SectionData | null>(null);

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
  const queryParams = useMemo(
    () => ({
      ...paginationParams,
      filters: {
        ...filters,
        ...(debouncedSearchQuery && { search: debouncedSearchQuery }),
      },
    }),
    [paginationParams, filters, debouncedSearchQuery]
  );

  // React Query hooks - using program-administrator specific endpoints only
  const { data: sectionsData, isLoading } = useProgramAdminSections(queryParams);
  const createSectionMutation = useCreateProgramAdminSection();
  const updateSectionMutation = useUpdateProgramAdminSection();
  const deleteSectionMutation = useDeleteProgramAdminSection();
  const toggleStatusMutation = useToggleProgramAdminSectionStatus();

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
    </div>
  );
}