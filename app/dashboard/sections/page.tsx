"use client";

import { useState, useEffect } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { SectionTable } from "./components/section-table";
import { AddSectionDialog } from "./components/add-section-dialog";
import { EditSectionDialog } from "./components/edit-section-dialog";
import {
  useSectionsPaginated,
  useCreateSection,
  useUpdateSection,
  useDeleteSection,
  useToggleSectionStatus,
} from "./hooks/use-sections";
import type { SectionData } from "./data/schema";
import { PaginatedResponse } from "@/lib/types/pagination";

export default function SectionsPage() {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedSection, setSelectedSection] = useState<SectionData | null>(
    null
  );
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [sortBy, setSortBy] = useState<string>("name");
  const [sortDirection, setSortDirection] = useState<"ASC" | "DESC">("ASC");
  const [filters, setFilters] = useState<Record<string, string[]>>({});
  const [searchQuery, setSearchQuery] = useState<string>("");

  // React Query hooks - using paginated version
  const {
    data: paginatedData,
    isLoading,
    error,
    refetch,
  } = useSectionsPaginated({
    page,
    size: pageSize,
    sortBy,
    sortDirection,
    filters: {
      ...filters,
      ...(searchQuery && { search: searchQuery }),
    },
  });
  
  // Force refetch when filters change
  useEffect(() => {
    console.log('Filters changed, triggering refetch:', filters);
    refetch();
  }, [filters, refetch]);
  
  // Force refetch when search query changes
  useEffect(() => {
    console.log('Search query changed, triggering refetch:', searchQuery);
    refetch();
  }, [searchQuery, refetch]);
  const createSectionMutation = useCreateSection();
  const updateSectionMutation = useUpdateSection();
  const deleteSectionMutation = useDeleteSection();
  const toggleStatusMutation = useToggleSectionStatus();

  // Handle error
  useEffect(() => {
    if (error) {
      toast.error("Failed to fetch sections");
      console.error("Error fetching sections:", error);
    }
  }, [error]);

  // Function to add a new section
  const handleAddSection = async (
    section: Omit<SectionData, "id" | "createdAt" | "updatedAt">
  ) => {
    try {
      console.log('Add Section Payload:', section);
      await createSectionMutation.mutateAsync(section);
      setIsAddDialogOpen(false);
      toast.success("Section added successfully");
    } catch (error: any) {
      // Show specific error message from backend
      const errorMessage = error.message || "Failed to add section";
      toast.error(errorMessage);
      console.error("Error adding section:", error);
      // Don't close dialog on error so user can try again
    }
  };

  // Function to edit a section
  const handleEditSection = async (updatedSection: SectionData) => {
    try {
      // Transform the data to match backend expectations
      const { curriculum, ...sectionData } = updatedSection;
      
      await updateSectionMutation.mutateAsync({
        id: updatedSection.id,
        data: sectionData,
      });
      setIsEditDialogOpen(false);
      setSelectedSection(null);
      toast.success("Section updated successfully");
    } catch (error: any) {
      // Show specific error message from backend
      const errorMessage = error.message || "Failed to update section";
      toast.error(errorMessage);
      console.error("Error updating section:", error);
    }
  };

  // Function to toggle section status
  const handleToggleStatus = (id: string) => {
    toggleStatusMutation.mutate(id, {
      onSuccess: () => {
        toast.success("Section status updated successfully");
      },
      onError: (error: any) => {
        const errorMessage = error.message || "Failed to update section status";
        toast.error(errorMessage);
      },
    });
  };

  // Function to open edit dialog
  const handleEdit = (section: SectionData) => {
    setSelectedSection(section);
    setIsEditDialogOpen(true);
  };

  // Function to delete a section
  const handleDeleteSection = async (id: string) => {
    try {
      await deleteSectionMutation.mutateAsync(id);
      toast.success("Section deleted successfully");
    } catch (error: any) {
      // Show specific error message from backend
      const errorMessage = error.message || "Failed to delete section";
      toast.error(errorMessage);
      console.error("Error deleting section:", error);
    }
  };

  // Handle filter changes
  const handleFilterChange = (newFilters: Record<string, string[]>) => {
    console.log('Filter change triggered:', newFilters);
    setFilters(newFilters);
    setPage(0); // Reset to first page when filters change
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Sections</h1>
          <p className="text-muted-foreground">
            Manage your academic sections and their details.
          </p>
        </div>
        <Button onClick={() => setIsAddDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Section
        </Button>
      </div>
      <SectionTable
        paginatedData={
          paginatedData as PaginatedResponse<SectionData> | undefined
        }
        onEdit={handleEdit}
        onToggleStatus={handleToggleStatus}
        toggleStatusMutation={toggleStatusMutation}
        onDelete={handleDeleteSection}
        isLoading={isLoading}
        onPageChange={(newPage) => setPage(newPage)}
        onPageSizeChange={(newSize) => {
          setPageSize(newSize);
          setPage(0); // Reset to first page when page size changes
        }}
        onSortChange={(newSortBy, newSortDirection) => {
          setSortBy(newSortBy);
          setSortDirection(newSortDirection);
        }}
        filters={filters}
        onFilterChange={handleFilterChange}
        searchQuery={searchQuery}
        onSearchChange={(query) => {
          setSearchQuery(query);
          setPage(0); // Reset to first page when search changes
        }}
      />
      <AddSectionDialog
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
