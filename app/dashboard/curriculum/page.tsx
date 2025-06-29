"use client";              

import { useState, useEffect } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { PaginationParams } from "@/lib/types/pagination";

import { Button } from "@/components/ui/button";
import { CurriculumTable } from "./components/curriculum-table";
import { AddCurriculumDialog } from "./components/add-curriculum-dialog";
import { EditCurriculumDialog } from "./components/edit-curriculum-dialog";
import {
  useCurriculumPaginated,
  useCreateCurriculum,
  useUpdateCurriculum,
  useDeleteCurriculum,
  useToggleCurriculumStatus,
} from "./hooks/use-curriculum";
import type { CurriculumData, CurriculumFormData } from "./data/schema";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

export default function CurriculumPage() {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedCurriculum, setSelectedCurriculum] = useState<CurriculumData | null>(null);
  const [paginationParams, setPaginationParams] = useState<PaginationParams>({
    page: 0,
    size: 10,
    sortBy: "program.name",
    sortDirection: "ASC",
  });

  // React Query hooks
  const { data: paginatedData, isLoading, error } = useCurriculumPaginated(paginationParams);
  const createCurriculumMutation = useCreateCurriculum();
  const updateCurriculumMutation = useUpdateCurriculum();
  const deleteCurriculumMutation = useDeleteCurriculum();
  const toggleStatusMutation = useToggleCurriculumStatus();

  // Handle error
  useEffect(() => {
    if (error) {
      toast.error("Failed to fetch curricula");
      console.error("Error fetching curricula:", error);
    }
  }, [error]);

  // Pagination handlers
  const handlePageChange = (page: number) => {
    setPaginationParams(prev => ({ ...prev, page }));
  };

  const handlePageSizeChange = (size: number) => {
    setPaginationParams(prev => ({ ...prev, size, page: 0 }));
  };

  // Function to add a new curriculum
  const handleAddCurriculum = async (curriculum: CurriculumFormData) => {
    try {
      await createCurriculumMutation.mutateAsync(curriculum);
      setIsAddDialogOpen(false);
      toast.success("Curriculum added successfully");
    } catch (error: any) {
      // Show specific error message from backend
      const errorMessage = error.message || "Failed to add curriculum";
      toast.error(errorMessage);
      console.error("Error adding curriculum:", error);
      // Don't close dialog on error so user can try again
    }
  };

  // Function to edit a curriculum
  const handleEditCurriculum = async (updatedCurriculum: CurriculumData) => {
    try {
      const formData: CurriculumFormData = {
        programId: updatedCurriculum.program.id,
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
      // Show specific error message from backend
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
      // Show specific error message from backend
      const errorMessage = error.message || "Failed to delete curriculum";
      toast.error(errorMessage);
      console.error("Error deleting curriculum:", error);
    }
  };

  // Get curricula from paginated data
  const curricula = (paginatedData?.content || []) as CurriculumData[];

  // Get unique effectivity years and sort them in descending order
  const effectivityYears = Array.from(
    new Set(curricula.map((c: CurriculumData) => c.effectivity))
  ).sort((a, b) => {
    // Extract the first year from the effectivity string (e.g., "2024" from "2024-2025")
    const yearA = parseInt(a.split('-')[0]);
    const yearB = parseInt(b.split('-')[0]);
    return yearB - yearA; // Descending order (newest first)
  });

  // Create a map of curricula grouped by effectivity
  const curriculaByEffectivity = effectivityYears.reduce((acc, effectivity) => {
    acc[effectivity] = curricula.filter((c: CurriculumData) => c.effectivity === effectivity);
    return acc;
  }, {} as Record<string, CurriculumData[]>);

  // Set default active tab to the most recent effectivity year if available
  const defaultTab = effectivityYears.length > 0 ? effectivityYears[0] : "all";
  const [activeTab, setActiveTab] = useState<string>(defaultTab);

  // Update active tab when effectivity years change
  useEffect(() => {
    if (!effectivityYears.includes(activeTab) && activeTab !== "all") {
      setActiveTab(defaultTab);
    }
  }, [effectivityYears, activeTab, defaultTab]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Curriculum</h1>
          <p className="text-muted-foreground">
            Manage your academic curricula and their details.
          </p>
        </div>
        <Button onClick={() => setIsAddDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Curriculum
        </Button>
      </div>

      <Tabs 
        value={activeTab} 
        onValueChange={setActiveTab}
        className="w-full"
      >
        <TabsList className="mb-4 flex-wrap h-auto">
          <TabsTrigger value="all" className="flex items-center gap-2">
            All
            <span className="ml-1 rounded-full bg-muted px-2 py-0.5 text-xs font-medium">
              {paginatedData?.totalElements || curricula.length}
            </span>
          </TabsTrigger>
          {effectivityYears.map((year) => (
            <TabsTrigger key={year} value={year} className="flex items-center gap-2">
              {year}
              <span className="ml-1 rounded-full bg-muted px-2 py-0.5 text-xs font-medium">
                {curriculaByEffectivity[year]?.length || 0}
              </span>
            </TabsTrigger>
          ))}
        </TabsList>
        
        <TabsContent value="all">
          <CurriculumTable
            curricula={curricula}
            onEdit={handleEdit}
            onToggleStatus={handleToggleStatus}
            toggleStatusMutation={toggleStatusMutation}
            onDelete={handleDeleteCurriculum}
            isLoading={isLoading}
            pagination={paginatedData ? {
              currentPage: paginatedData.number,
              totalPages: paginatedData.totalPages,
              totalElements: paginatedData.totalElements,
              pageSize: paginatedData.size,
              onPageChange: handlePageChange,
              onPageSizeChange: handlePageSizeChange,
            } : undefined}
          />
        </TabsContent>
        
        {effectivityYears.map((year) => (
          <TabsContent key={year} value={year}>
            <CurriculumTable
              curricula={curriculaByEffectivity[year] || []}
              onEdit={handleEdit}
              onToggleStatus={handleToggleStatus}
              toggleStatusMutation={toggleStatusMutation}
              onDelete={handleDeleteCurriculum}
              isLoading={isLoading}
            />
          </TabsContent>
        ))}
      </Tabs>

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
    </div>
  );
}
