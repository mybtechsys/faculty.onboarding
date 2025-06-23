"use client";

import { useState, useEffect } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";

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
    } catch (error) {
      toast.error("Failed to add faculty member");
      console.error("Error adding faculty:", error);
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
    } catch (error) {
      toast.error("Failed to update faculty member");
      console.error("Error updating faculty:", error);
    }
  };

  // Function to toggle faculty status
  const handleToggleStatus = async (id: string) => {
    try {
      await toggleStatusMutation.mutateAsync(id);
      toast.success("Faculty status updated");
    } catch (error) {
      toast.error("Failed to update faculty status");
      console.error("Error toggling faculty status:", error);
    }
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
    } catch (error) {
      toast.error("Failed to delete faculty member");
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
        <Button onClick={() => setIsAddDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Faculty
        </Button>
      </div>

      <FacultyTable
        faculties={faculties}
        onView={handleView}
        onEdit={handleEdit}
        onToggleStatus={handleToggleStatus}
        onDelete={handleDeleteFaculty}
        isLoading={isLoading}
      />

      <AddFacultyDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        onAdd={handleAddFaculty}
      />

      {selectedFaculty && (
        <EditFacultyDialog
          open={isEditDialogOpen}
          onOpenChange={setIsEditDialogOpen}
          faculty={selectedFaculty}
          onSave={handleEditFaculty}
        />
      )}
    </div>
  );
}
