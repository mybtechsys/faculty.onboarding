"use client";

import { useState, useEffect } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { SubjectTable } from "./components/subject-table";
import { AddSubjectDialog } from "./components/add-subject-dialog";
import { EditSubjectDialog } from "./components/edit-subject-dialog";
import {
  useSubjects,
  useCreateSubject,
  useUpdateSubject,
  useDeleteSubject,
  useToggleSubjectStatus,
} from "./hooks/use-subjects";
import type { SubjectData } from "./data/schema";

export default function SubjectsPage() {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState<SubjectData | null>(null);

  // React Query hooks
  const { data: subjects = [], isLoading, error } = useSubjects();
  const createSubjectMutation = useCreateSubject();
  const updateSubjectMutation = useUpdateSubject();
  const deleteSubjectMutation = useDeleteSubject();
  const toggleStatusMutation = useToggleSubjectStatus();

  // Handle error
  useEffect(() => {
    if (error) {
      toast.error("Failed to fetch subjects");
      console.error("Error fetching subjects:", error);
    }
  }, [error]);

  // Function to add a new subject
  const handleAddSubject = async (subject: Omit<SubjectData, "id">) => {
    try {
      await createSubjectMutation.mutateAsync(subject);
      setIsAddDialogOpen(false);
      toast.success("Subject added successfully");
    } catch (error) {
      toast.error("Failed to add subject");
      console.error("Error adding subject:", error);
    }
  };

  // Function to edit a subject
  const handleEditSubject = async (updatedSubject: SubjectData) => {
    try {
      await updateSubjectMutation.mutateAsync({
        id: updatedSubject.id,
        data: updatedSubject,
      });
      setIsEditDialogOpen(false);
      setSelectedSubject(null);
      toast.success("Subject updated successfully");
    } catch (error) {
      toast.error("Failed to update subject");
      console.error("Error updating subject:", error);
    }
  };

  // Function to toggle subject status
  const handleToggleStatus = async (id: string) => {
    try {
      await toggleStatusMutation.mutateAsync(id);
      toast.success("Subject status updated");
    } catch (error) {
      toast.error("Failed to update subject status");
      console.error("Error toggling subject status:", error);
    }
  };

  // Function to open edit dialog
  const handleEdit = (subject: SubjectData) => {
    setSelectedSubject(subject);
    setIsEditDialogOpen(true);
  };

  // Function to delete a subject
  const handleDeleteSubject = async (id: string) => {
    try {
      await deleteSubjectMutation.mutateAsync(id);
      toast.success("Subject deleted successfully");
    } catch (error) {
      toast.error("Failed to delete subject");
      console.error("Error deleting subject:", error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Subjects</h1>
          <p className="text-muted-foreground">
            Manage your academic subjects and their details.
          </p>
        </div>
        <Button onClick={() => setIsAddDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Subject
        </Button>
      </div>

      <SubjectTable
        subjects={subjects}
        onEdit={handleEdit}
        onToggleStatus={handleToggleStatus}
        onDelete={handleDeleteSubject}
        isLoading={isLoading}
      />

      <AddSubjectDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        onAdd={handleAddSubject}
      />

      {selectedSubject && (
        <EditSubjectDialog
          open={isEditDialogOpen}
          onOpenChange={setIsEditDialogOpen}
          subject={selectedSubject}
          onSave={handleEditSubject}
        />
      )}
    </div>
  );
}