"use client";

import { useState, useMemo, useCallback } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useDebounce } from "@/hooks/use-debounce";
import { PaginationParams } from "@/lib/types/pagination";
import { useSectionsPaginated, useCreateSection, useUpdateSection, useDeleteSection, useToggleSectionStatus } from "@/app/dashboard/sections/hooks/use-sections";
import { SectionTable } from "@/app/dashboard/sections/components/section-table";
import { EditSectionDialog } from "@/app/dashboard/sections/components/edit-section-dialog";
import { ProgramAdminAddSectionDialog } from "./components/program-admin-add-section-dialog";
import type { SectionData } from "@/app/dashboard/sections/data/schema";
import { useAuthStore } from "@/lib/store/auth-store";

export default function ProgramAdministratorSectionsPage() {
  const { user } = useAuthStore();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedSection, setSelectedSection] = useState<SectionData | null>(null);

  // Pagination state
  const [paginationParams, setPaginationParams] = useState<PaginationParams>({
    page: 0,
    size: 10,
    sortBy: "createdAt",
    sortDirection: "DESC",
  });

  const [filters, setFilters] = useState<Record<string, string[]>>({});
  const [searchQuery, setSearchQuery] = useState<string>("");
  const debouncedSearchQuery = useDebounce(searchQuery, 500);

  // Add institute filter based on user's institute
  const queryParams = useMemo(
    () => ({
      ...paginationParams,
      filters: {
        ...filters,
        ...(debouncedSearchQuery && { search: debouncedSearchQuery }),
        // Filter by user's institute
        instituteId: user?.instituteId ? [user.instituteId] : [],
      },
    }),
    [paginationParams, filters, debouncedSearchQuery, user?.instituteId]
  );

  // React Query hooks
  const { data: paginatedData, isLoading } = useSectionsPaginated(queryParams);
  const createSectionMutation = useCreateSection();
  const updateSectionMutation = useUpdateSection();
  const deleteSectionMutation = useDeleteSection();
  const toggleStatusMutation = useToggleSectionStatus();

  // Handlers
  const handlePageChange = useCallback((page: number) => {
    setPaginationParams((prev) => ({ ...prev, page }));
  }, []);

  const handlePageSizeChange = useCallback((size: number) => {
    setPaginationParams((prev) => ({ ...prev, page: 0, size }));
  }, []);

  const handleSortChange = useCallback((sortBy: string, sortDirection: "ASC" | "DESC") => {
    setPaginationParams((prev) => ({ ...prev, sortBy, sortDirection }));
  }, []);

  const handleFilterChange = useCallback((newFilters: Record<string, string[]>) => {
    setFilters(newFilters);
    setPaginationParams((prev) => ({ ...prev, page: 0 }));
  }, []);

  const handleSearchChange = useCallback((query: string) => {
    setSearchQuery(query);
    setPaginationParams((prev) => ({ ...prev, page: 0 }));
  }, []);

  const handleAddSection = async (section: any) => {
    try {
      // Auto-populate institute from user
      const sectionWithInstitute = {
        ...section,
        instituteId: user?.instituteId,
      };
      
      await createSectionMutation.mutateAsync(sectionWithInstitute);
      setIsAddDialogOpen(false);
      toast.success("Section created successfully");
    } catch (error: any) {
      toast.error(error.message || "Failed to create section");
    }
  };

  const handleEditSection = async (updatedSection: SectionData) => {
    try {
      await updateSectionMutation.mutateAsync({
        id: updatedSection.id,
        data: updatedSection,
      });
      setIsEditDialogOpen(false);
      setSelectedSection(null);
      toast.success("Section updated successfully");
    } catch (error: any) {
      toast.error(error.message || "Failed to update section");
    }
  };

  const handleToggleStatus = (id: string) => {
    toggleStatusMutation.mutate(id);
  };

  const handleEdit = (section: SectionData) => {
    setSelectedSection(section);
    setIsEditDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteSectionMutation.mutateAsync(id);
      toast.success("Section deleted successfully");
    } catch (error: any) {
      toast.error(error.message || "Failed to delete section");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Sections</h1>
          <p className="text-muted-foreground">
            Manage sections for your institute
          </p>
        </div>
        <Button onClick={() => setIsAddDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Section
        </Button>
      </div>

      <SectionTable
        data={paginatedData}
        loading={isLoading}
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
        onAdd={handleAddSection}
        isLoading={createSectionMutation.isPending}
      />

      {selectedSection && (
        <EditSectionDialog
          open={isEditDialogOpen}
          onOpenChange={setIsEditDialogOpen}
          section={selectedSection}
          onSave={handleEditSection}
          isLoading={updateSectionMutation.isPending}
        />
      )}
    </div>
  );
}