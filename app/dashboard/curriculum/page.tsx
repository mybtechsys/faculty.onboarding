"use client";              

import { useState, useEffect } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { CurriculumTable } from "./components/curriculum-table";
import { AddCurriculumDialog } from "./components/add-curriculum-dialog";
import { EditCurriculumDialog } from "./components/edit-curriculum-dialog";
import {
  useCurriculum,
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

  // React Query hooks
  const { data: curricula = [], isLoading, error } = useCurriculum();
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

  // Determine current and next academic year for filtering
  const currentYear = new Date().getFullYear();
  const currentAcademicYear = `${currentYear}-${currentYear + 1}`;
  const nextAcademicYear = `${currentYear + 1}-${currentYear + 2}`;

  // Helper to check if effectivity is new
  const isNewCurriculum = (effectivity: string) => {
    return (
      effectivity === currentAcademicYear ||
      effectivity === nextAcademicYear
    );
  };

  const newCurricula = curricula.filter((c) => isNewCurriculum(c.effectivity));
  const oldCurricula = curricula.filter((c) => !isNewCurriculum(c.effectivity));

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

      <Tabs defaultValue="new" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="new">New Curriculum</TabsTrigger>
          <TabsTrigger value="old">Old Curriculum</TabsTrigger>
        </TabsList>
        <TabsContent value="new">
          <CurriculumTable
            curricula={newCurricula}
            onEdit={handleEdit}
            onToggleStatus={handleToggleStatus}
            toggleStatusMutation={toggleStatusMutation}
            onDelete={handleDeleteCurriculum}
            isLoading={isLoading}
          />
        </TabsContent>
        <TabsContent value="old">
          <CurriculumTable
            curricula={oldCurricula}
            onEdit={handleEdit}
            onToggleStatus={handleToggleStatus}
            toggleStatusMutation={toggleStatusMutation}
            onDelete={handleDeleteCurriculum}
            isLoading={isLoading}
          />
        </TabsContent>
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
