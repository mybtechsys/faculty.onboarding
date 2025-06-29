"use client";

import { useState, useEffect } from "react";
import { Plus, Calendar } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { FacultyTable } from "./components/faculty-table";
import { AddFacultyDialog } from "./components/add-faculty-dialog";
import { EditFacultyDialog } from "./components/edit-faculty-dialog";
import {
  useFaculties,
  useCreateFaculty,
  useUpdateFaculty,
  useDeleteFaculty,
  useToggleFacultyStatus,
} from "./hooks/use-faculty";
import type { FacultyData } from "./data/schema";

export default function FacultyPage() {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedFaculty, setSelectedFaculty] = useState<FacultyData | null>(
    null
  );
  const router = useRouter();

  // React Query hooks
  const { data: faculties = [], isLoading, error } = useFaculties();
  const createFacultyMutation = useCreateFaculty();
  const updateFacultyMutation = useUpdateFaculty();
  const deleteFacultyMutation = useDeleteFaculty();
  const toggleStatusMutation = useToggleFacultyStatus();

  // Handle error
  useEffect(() => {
    if (error) {
      // Use setTimeout to ensure toast is called outside of render
      setTimeout(() => {
        toast.error("Failed to fetch faculty members");
      }, 0);
      console.error("Error fetching faculty:", error);
    }
  }, [error]);

  // Function to add a new faculty
  const handleAddFaculty = async (
    faculty: Omit<FacultyData, "id" | "createdAt" | "updatedAt">
  ) => {
    try {
      await createFacultyMutation.mutateAsync(faculty);
      setIsAddDialogOpen(false);
      toast.success("Faculty member added successfully");
      // Form will be reset when dialog closes and reopens
    } catch (error: any) {
      // Show specific error message from backend
      const errorMessage = error.message || "Failed to add faculty member";
      toast.error(errorMessage);
      console.error("Error adding faculty:", error);
      // Don't close dialog on error so user can try again
    }
  };

  // Function to edit a faculty
  const handleEditFaculty = async (updatedFaculty: FacultyData) => {
    try {
      await updateFacultyMutation.mutateAsync({
        id: updatedFaculty.id,
        data: updatedFaculty,
      });
      setIsEditDialogOpen(false);
      setSelectedFaculty(null);
      toast.success("Faculty member updated successfully");
    } catch (error: any) {
      // Show specific error message from backend
      const errorMessage = error.message || "Failed to update faculty member";
      toast.error(errorMessage);
      console.error("Error updating faculty:", error);
    }
  };

  // Function to toggle faculty status
  const handleToggleStatus = (id: string) => {
    toggleStatusMutation.mutate(id, {
      onSuccess: () => {
        toast.success("Faculty status updated successfully");
      },
      onError: (error: any) => {
        const errorMessage = error.message || "Failed to update faculty status";
        toast.error(errorMessage);
      },
    });
  };

  // Function to open edit dialog
  const handleEdit = (faculty: FacultyData) => {
    setSelectedFaculty(faculty);
    setIsEditDialogOpen(true);
  };

  // Function to delete a faculty
  const handleDeleteFaculty = async (id: string) => {
    try {
      await deleteFacultyMutation.mutateAsync(id);
      toast.success("Faculty member deleted successfully");
    } catch (error: any) {
      // Show specific error message from backend
      const errorMessage = error.message || "Failed to delete faculty member";
      toast.error(errorMessage);
      console.error("Error deleting faculty:", error);
    }
  };

  // Function to view faculty details
  const handleView = (faculty: FacultyData) => {
    // Use setTimeout to ensure toast is called outside of render
    setTimeout(() => {
      toast.info(`Viewing ${faculty.name} details`);
    }, 0);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Faculty Management
          </h1>
          <p className="text-muted-foreground">
            Manage faculty members and their information
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button 
            variant="outline"
            onClick={() => router.push('/dashboard/faculty/1/schedule')}
          >
            <Calendar className="mr-2 h-4 w-4" />
            View Schedule
          </Button>
          <Button onClick={() => setIsAddDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Faculty
          </Button>
        </div>
      </div>

      <FacultyTable
        faculties={faculties}
        onView={handleView}
        onEdit={handleEdit}
        onToggleStatus={handleToggleStatus}
        toggleStatusMutation={toggleStatusMutation}
        onDelete={handleDeleteFaculty}
        isLoading={isLoading}
      />

      <AddFacultyDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        onAdd={handleAddFaculty}
        isLoading={createFacultyMutation.isPending}
      />

      {selectedFaculty && (
        <EditFacultyDialog
          open={isEditDialogOpen}
          onOpenChange={setIsEditDialogOpen}
          faculty={selectedFaculty}
          onSave={handleEditFaculty}
          isLoading={updateFacultyMutation.isPending}
        />
      )}
    </div>
  );
}
