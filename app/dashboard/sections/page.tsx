"use client";

import { useState, useEffect } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { SectionTable } from "./components/section-table";
import { AddSectionDialog } from "./components/add-section-dialog";
import { EditSectionDialog } from "./components/edit-section-dialog";
import {
  useSections,
  useCreateSection,
  useUpdateSection,
  useDeleteSection,
  useToggleSectionStatus,
} from "./hooks/use-sections";
import type { SectionData } from "./data/schema";

export default function SectionsPage() {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedSection, setSelectedSection] = useState<SectionData | null>(null);

  // React Query hooks
  const { data: sections = [], isLoading, error } = useSections();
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
  const handleAddSection = async (section: Omit<SectionData, "id" | "createdAt" | "updatedAt">) => {
    try {
      await createSectionMutation.mutateAsync(section);
      setIsAddDialogOpen(false);
      toast.success("Section added successfully");
    } catch (error) {
      toast.error("Failed to add section");
      console.error("Error adding section:", error);
    }
  };

  // Function to edit a section
  const handleEditSection = async (updatedSection: SectionData) => {
    try {
      await updateSectionMutation.mutateAsync({
        id: updatedSection.id,
        data: updatedSection,
      });
      setIsEditDialogOpen(false);
      setSelectedSection(null);
      toast.success("Section updated successfully");
    } catch (error) {
      toast.error("Failed to update section");
      console.error("Error updating section:", error);
    }
  };

  // Function to toggle section status
  const handleToggleStatus = async (id: string) => {
    try {
      await toggleStatusMutation.mutateAsync(id);
      toast.success("Section status updated");
    } catch (error) {
      toast.error("Failed to update section status");
      console.error("Error toggling section status:", error);
    }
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
    } catch (error) {
      toast.error("Failed to delete section");
      console.error("Error deleting section:", error);
    }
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
        sections={sections}
        onEdit={handleEdit}
        onToggleStatus={handleToggleStatus}
        onDelete={handleDeleteSection}
        isLoading={isLoading}
      />
      <AddSectionDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        onAdd={handleAddSection}
      />
      {selectedSection && (
        <EditSectionDialog
          open={isEditDialogOpen}
          onOpenChange={setIsEditDialogOpen}
          section={selectedSection}
          onSave={handleEditSection}
        />
      )}
    </div>
  );
}
