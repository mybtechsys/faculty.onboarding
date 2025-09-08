"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { CurriculumTable } from "./components/curriculum-table";
import { AddCurriculumDialog } from "./components/add-curriculum-dialog";
import { EditCurriculumDialog } from "./components/edit-curriculum-dialog";
import { CurriculumDetailDialog } from "./components/curriculum-detail-dialog";
import {
  useCurriculumPaginated,
  useCreateCurriculum,
  useUpdateCurriculum,
  useDeleteCurriculum,
  useToggleCurriculumStatus,
} from "./hooks/use-curriculum";
import type { CurriculumData, CurriculumFormData } from "./data/schema";

export default function CurriculumPage() {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);
  const [selectedCurriculum, setSelectedCurriculum] = useState<CurriculumData | null>(null);
  const [detailCurriculum, setDetailCurriculum] = useState<CurriculumData | null>(null);
  
  // Simplified pagination state
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortDirection, setSortDirection] = useState<"ASC" | "DESC">("DESC");
  const [filters, setFilters] = useState<Record<string, string[]>>({});
  const [searchQuery, setSearchQuery] = useState<string>("");

  // React Query hooks
  const { data: paginatedData, isLoading } = useCurriculumPaginated({
    page,
    size: pageSize,
    sortBy,
    sortDirection,
    filters: {
      ...filters,
      ...(searchQuery && { search: searchQuery }),
    },
  });
  
  const createCurriculumMutation = useCreateCurriculum();
  const updateCurriculumMutation = useUpdateCurriculum();
  const deleteCurriculumMutation = useDeleteCurriculum();
  const toggleStatusMutation = useToggleCurriculumStatus();

  // Function to add a new curriculum
  const handleAddCurriculum = async (curriculum: CurriculumFormData) => {
    try {
      await createCurriculumMutation.mutateAsync(curriculum);
      setIsAddDialogOpen(false);
      toast.success("Curriculum added successfully");
    } catch (error: any) {
      const errorMessage = error.message || "Failed to add curriculum";
      toast.error(errorMessage);
      console.error("Error adding curriculum:", error);
    }
  };

  // Function to edit a curriculum
  const handleEditCurriculum = async (updatedCurriculum: CurriculumData) => {
    try {
      const formData: CurriculumFormData = {
        programId: updatedCurriculum.program?.id || "",
        effectivity: updatedCurriculum.effectivity,
        status: updatedCurriculum.status,
      };
      await updateCurriculumMutation.mutateAsync({
        id: updatedCurriculum.id,
        data: formData,
      });
      setIsEditDialogOpen(false);
      setSelectedCurriculum(null);
      toast.success("Curriculum updated successfully");
    } catch (error: any) {
      const errorMessage = error.message || "Failed to update curriculum";
      toast.error(errorMessage);
      console.error("Error updating curriculum:", error);
    }
  };

  // Function to toggle curriculum status
  const handleToggleStatus = (id: string) => {
    toggleStatusMutation.mutate(id, {
      onSuccess: () => {
        toast.success("Curriculum status updated successfully");
      },
      onError: (error: any) => {
        const errorMessage = error.message || "Failed to update curriculum status";
        toast.error(errorMessage);
      },
    });
  };

  // Function to open edit dialog
  const handleEdit = (curriculum: CurriculumData) => {
    setSelectedCurriculum(curriculum);
    setIsEditDialogOpen(true);
  };

  // Function to delete a curriculum
  const handleDeleteCurriculum = async (id: string) => {
    try {
      await deleteCurriculumMutation.mutateAsync(id);
      toast.success("Curriculum deleted successfully");
    } catch (error: any) {
      const errorMessage = error.message || "Failed to delete curriculum";
      toast.error(errorMessage);
      console.error("Error deleting curriculum:", error);
    }
  };

  // Handle filter changes
  const handleFilterChange = (filters: Record<string, string[]>) => {
    console.log('Curriculum Page - Setting filters:', filters);
    setFilters(filters);
    setPage(0); // Reset to first page when filtering
  };

  // Handle search changes
  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
    setPage(0); // Reset to first page when searching
  };

  // Get curricula from paginated data - simple extraction
  const curricula = paginatedData?.content || [];

  // Handle view courses
  const handleViewCourses = (curriculum: CurriculumData) => {
    setDetailCurriculum(curriculum);
    setIsDetailDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Curriculum</h1>
          <p className="text-muted-foreground">
            Manage your academic curricula and their details.
          </p>
        </div>
        <Button onClick={() => setIsAddDialogOpen(true)} data-testid="add-curriculum-button">
          <Plus className="mr-2 h-4 w-4" />
          Add Curriculum
        </Button>
      </div>

      <CurriculumTable
        data={paginatedData}
        loading={isLoading}
        onPageChange={setPage}
        onPageSizeChange={(size: number) => {
          setPageSize(size);
          setPage(0);
        }}
        onSortChange={(newSortBy: string, newSortDirection: "ASC" | "DESC") => {
          setSortBy(newSortBy);
          setSortDirection(newSortDirection);
        }}
        filters={filters}
        onFilterChange={handleFilterChange}
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        onEdit={handleEdit}
        onToggleStatus={handleToggleStatus}
        toggleStatusMutation={toggleStatusMutation}
        onDelete={handleDeleteCurriculum}
        onViewCourses={handleViewCourses}
      />

      <AddCurriculumDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        onAdd={handleAddCurriculum}
        isLoading={createCurriculumMutation.isPending}
      />

      {selectedCurriculum && (
        <EditCurriculumDialog
          open={isEditDialogOpen}
          onOpenChange={setIsEditDialogOpen}
          curriculum={selectedCurriculum}
          onSave={handleEditCurriculum}
          isLoading={updateCurriculumMutation.isPending}
        />
      )}

      <CurriculumDetailDialog
        open={isDetailDialogOpen}
        onOpenChange={setIsDetailDialogOpen}
        curriculum={detailCurriculum}
      />
    </div>
  );
}