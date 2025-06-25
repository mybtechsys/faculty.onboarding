"use client";

import { useState, useEffect } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { InstituteTable } from "./components/institute-table";
import { AddInstituteDialog } from "./components/add-institute-dialog";
import { EditInstituteDialog } from "./components/edit-institute-dialog";
import {
  useInstitutes,
  useCreateInstitute,
  useUpdateInstitute,
  useDeleteInstitute,
  useToggleInstituteStatus,
} from "./hooks/use-institutes";
import type { InstituteData } from "./data/schema";

export default function InstitutesPage() {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedInstitute, setSelectedInstitute] =
    useState<InstituteData | null>(null);

  // React Query hooks
  const { data: institutes = [], isLoading, error } = useInstitutes();
  const createInstituteMutation = useCreateInstitute();
  const updateInstituteMutation = useUpdateInstitute();
  const deleteInstituteMutation = useDeleteInstitute();
  const toggleStatusMutation = useToggleInstituteStatus();

  // Handle error
  useEffect(() => {
    if (error) {
      toast.error("Failed to fetch institutes");
      console.error("Error fetching institutes:", error);
    }
  }, [error]);

  // Function to add a new institute
  const handleAddInstitute = async (institute: Omit<InstituteData, "id">) => {
    try {
      await createInstituteMutation.mutateAsync(institute);
      setIsAddDialogOpen(false);
      toast.success("Institute added successfully");
      // Form will be reset when dialog closes and reopens
    } catch (error: any) {
      // Show specific error message from backend
      const errorMessage = error.message || "Failed to add institute";
      toast.error(errorMessage);
      console.error("Error adding institute:", error);
      // Don't close dialog on error so user can try again
    }
  };

  // Function to edit an institute
  const handleEditInstitute = async (updatedInstitute: InstituteData) => {
    try {
      await updateInstituteMutation.mutateAsync({
        id: updatedInstitute.id,
        data: updatedInstitute,
      });
      setIsEditDialogOpen(false);
      setSelectedInstitute(null);
      toast.success("Institute updated successfully");
    } catch (error: any) {
      // Show specific error message from backend
      const errorMessage = error.message || "Failed to update institute";
      toast.error(errorMessage);
      console.error("Error updating institute:", error);
    }
  };

  // Function to toggle institute status
  const handleToggleStatus = (id: string) => {
    toggleStatusMutation.mutate(id, {
      onSuccess: () => {
        toast.success("Institute status updated successfully");
      },
      onError: (error: any) => {
        const errorMessage = error.message || "Failed to update institute status";
        toast.error(errorMessage);
      },
    });
  };

  // Function to open edit dialog
  const handleEdit = (institute: InstituteData) => {
    setSelectedInstitute(institute);
    setIsEditDialogOpen(true);
  };

  // Function to delete an institute
  const handleDeleteInstitute = async (id: string) => {
    try {
      await deleteInstituteMutation.mutateAsync(id);
      toast.success("Institute deleted successfully");
    } catch (error: any) {
      // Show specific error message from backend
      const errorMessage = error.message || "Failed to delete institute";
      toast.error(errorMessage);
      console.error("Error deleting institute:", error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Institutes</h1>
          <p className="text-muted-foreground">
            Manage your educational institutes and their details.
          </p>
        </div>
        <Button onClick={() => setIsAddDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Institute
        </Button>
      </div>

      <InstituteTable
        institutes={institutes}
        onEdit={handleEdit}
        onToggleStatus={handleToggleStatus}
        toggleStatusMutation={toggleStatusMutation}
        onDelete={handleDeleteInstitute}
        isLoading={isLoading}
      />

      <AddInstituteDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        onAdd={handleAddInstitute}
        isLoading={createInstituteMutation.isPending}
      />

      {selectedInstitute && (
        <EditInstituteDialog
          open={isEditDialogOpen}
          onOpenChange={setIsEditDialogOpen}
          institute={selectedInstitute}
          onSave={handleEditInstitute}
          isLoading={updateInstituteMutation.isPending}
        />
      )}
    </div>
  );
}
