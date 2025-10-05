"use client";

import { useState, useCallback } from "react";
import { Plus, Upload } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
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

  // Pagination state - following curriculum/institutes pattern
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortDirection, setSortDirection] = useState<"ASC" | "DESC">("DESC");
  const [filters, setFilters] = useState<Record<string, string[]>>({});
  const [searchQuery, setSearchQuery] = useState(searchParams.get("search") || "");

  // React Query hooks - using program-administrator specific endpoints only
  const { data: sectionsData, isLoading } = useProgramAdminSections({
    page,
    size: pageSize,
    sortBy,
    sortDirection,
    filters: {
      ...filters,
      ...(searchQuery && { search: searchQuery }),
    },
  });
  const createSectionMutation = useCreateProgramAdminSection();
  const updateSectionMutation = useUpdateProgramAdminSection();
  const deleteSectionMutation = useDeleteProgramAdminSection();
  const toggleStatusMutation = useToggleProgramAdminSectionStatus();

  // Handlers
  const handlePageChange = useCallback((newPage: number) => {
    setPage(newPage);
  }, []);

  const handlePageSizeChange = useCallback((size: number) => {
    setPageSize(size);
    setPage(0);
  }, []);

  const handleFilterChange = useCallback((newFilters: Record<string, string[]>) => {
    setFilters(newFilters);
    setPage(0);
  }, []);

  const handleSearchChange = useCallback((query: string) => {
    setSearchQuery(query);
    setPage(0);
  }, []);

  const handleSortChange = useCallback((sortBy: string, sortDirection: "ASC" | "DESC") => {
    setSortBy(sortBy);
    setSortDirection(sortDirection);
    setPage(0);
  }, []);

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