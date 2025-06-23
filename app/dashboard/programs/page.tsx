"use client";

import { useState, useEffect } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { ProgramTable } from "./components/program-table";
import { AddProgramDialog } from "./components/add-program-dialog";
import { EditProgramDialog } from "./components/edit-program-dialog";
import {
  usePrograms,
  useCreateProgram,
  useUpdateProgram,
  useDeleteProgram,
  useToggleProgramStatus,
} from "./hooks/use-programs";
import type { ProgramData } from "./data/schema";

export default function ProgramsPage() {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedProgram, setSelectedProgram] = useState<ProgramData | null>(
    null
  );

  // React Query hooks
  const { data: programs = [], isLoading, error } = usePrograms();
  const createProgramMutation = useCreateProgram();
  const updateProgramMutation = useUpdateProgram();
  const deleteProgramMutation = useDeleteProgram();
  const toggleStatusMutation = useToggleProgramStatus();

  // Handle error
  useEffect(() => {
    if (error) {
      toast.error("Failed to fetch programs");
      console.error("Error fetching programs:", error);
    }
  }, [error]);

  // Function to add a new program
  const handleAddProgram = async (program: Omit<ProgramData, "id">) => {
    try {
      await createProgramMutation.mutateAsync(program);
      setIsAddDialogOpen(false);
      toast.success("Program added successfully");
    } catch (error) {
      toast.error("Failed to add program");
      console.error("Error adding program:", error);
    }
  };

  // Function to edit a program
  const handleEditProgram = async (updatedProgram: ProgramData) => {
    try {
      await updateProgramMutation.mutateAsync({
        id: updatedProgram.id,
        data: updatedProgram,
      });
      setIsEditDialogOpen(false);
      setSelectedProgram(null);
      toast.success("Program updated successfully");
    } catch (error) {
      toast.error("Failed to update program");
      console.error("Error updating program:", error);
    }
  };

  // Function to toggle program status
  const handleToggleStatus = async (id: string) => {
    try {
      await toggleStatusMutation.mutateAsync(id);
      toast.success("Program status updated");
    } catch (error) {
      toast.error("Failed to update program status");
      console.error("Error toggling program status:", error);
    }
  };

  // Function to open edit dialog
  const handleEdit = (program: ProgramData) => {
    setSelectedProgram(program);
    setIsEditDialogOpen(true);
  };

  // Function to delete a program
  const handleDeleteProgram = async (id: string) => {
    try {
      await deleteProgramMutation.mutateAsync(id);
      toast.success("Program deleted successfully");
    } catch (error) {
      toast.error("Failed to delete program");
      console.error("Error deleting program:", error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Programs</h1>
          <p className="text-muted-foreground">
            Manage your academic programs and their details.
          </p>
        </div>
        <Button onClick={() => setIsAddDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Program
        </Button>
      </div>

      <ProgramTable
        programs={programs}
        onEdit={handleEdit}
        onToggleStatus={handleToggleStatus}
        onDelete={handleDeleteProgram}
        isLoading={isLoading}
      />

      <AddProgramDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        onAdd={handleAddProgram}
      />

      {selectedProgram && (
        <EditProgramDialog
          open={isEditDialogOpen}
          onOpenChange={setIsEditDialogOpen}
          program={selectedProgram}
          onSave={handleEditProgram}
        />
      )}
    </div>
  );
}
