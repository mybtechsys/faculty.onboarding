"use client";

import { useState, useEffect } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { ProgramTable } from "./components/program-table";
import { AddProgramDialog } from "./components/add-program-dialog";
import { EditProgramDialog } from "./components/edit-program-dialog";
import {
  useProgramsPaginated,
  useCreateProgram,
  useUpdateProgram,
  useDeleteProgram,
  useToggleProgramStatus,
} from "./hooks/use-programs";
import type {
  ProgramData,
  CreateProgramRequest,
  UpdateProgramRequest,
} from "./data/schema";
import { PaginatedResponse } from "@/lib/types/pagination";

export default function ProgramsPage() {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedProgram, setSelectedProgram] = useState<ProgramData | null>(
    null
  );
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [sortBy, setSortBy] = useState<string>("name");
  const [sortDirection, setSortDirection] = useState<"ASC" | "DESC">("ASC");
  const [filters, setFilters] = useState<Record<string, string[]>>({});

  // React Query hooks - using paginated version
  const {
    data: paginatedData,
    isLoading,
    error,
  } = useProgramsPaginated({
    page,
    size: pageSize,
    sortBy,
    sortDirection,
    filters,
  });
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
      // Ensure instituteId is required for creation
      const createData: CreateProgramRequest = {
        ...program,
        instituteId: program.instituteId || "", // Provide default empty string if not provided
      };
      await createProgramMutation.mutateAsync(createData);
      setIsAddDialogOpen(false);
      toast.success("Program added successfully");
    } catch (error: any) {
      // Show specific error message from backend
      const errorMessage = error.message || "Failed to add program";
      toast.error(errorMessage);
      console.error("Error adding program:", error);
      // Don't close dialog on error so user can try again
    }
  };

  // Function to edit a program
  const handleEditProgram = async (updatedProgram: ProgramData) => {
    try {
      // Ensure instituteId is required for update
      const updateData: UpdateProgramRequest = {
        ...updatedProgram,
        instituteId: updatedProgram.instituteId || "", // Provide default empty string if not provided
      };
      await updateProgramMutation.mutateAsync({
        id: updatedProgram.id,
        data: updateData,
      });
      setIsEditDialogOpen(false);
      setSelectedProgram(null);
      toast.success("Program updated successfully");
    } catch (error: any) {
      // Show specific error message from backend
      const errorMessage = error.message || "Failed to update program";
      toast.error(errorMessage);
      console.error("Error updating program:", error);
    }
  };

  // Function to toggle program status
  const handleToggleStatus = (id: string) => {
    toggleStatusMutation.mutate(id, {
      onSuccess: () => {
        toast.success("Program status updated successfully");
      },
      onError: (error: any) => {
        const errorMessage = error.message || "Failed to update program status";
        toast.error(errorMessage);
      },
    });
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
    } catch (error: any) {
      // Show specific error message from backend
      const errorMessage = error.message || "Failed to delete program";
      toast.error(errorMessage);
      console.error("Error deleting program:", error);
    }
  };

  // Handle filter changes
  const handleFilterChange = (newFilters: Record<string, string[]>) => {
    setFilters(newFilters);
    setPage(0); // Reset to first page when filters change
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
        paginatedData={
          paginatedData as PaginatedResponse<ProgramData> | undefined
        }
        onEdit={handleEdit}
        onToggleStatus={handleToggleStatus}
        toggleStatusMutation={toggleStatusMutation}
        onDelete={handleDeleteProgram}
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
      />

      <AddProgramDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        onAdd={handleAddProgram}
        isLoading={createProgramMutation.isPending}
      />

      {selectedProgram && (
        <EditProgramDialog
          open={isEditDialogOpen}
          onOpenChange={setIsEditDialogOpen}
          program={selectedProgram}
          onSave={handleEditProgram}
          isLoading={updateProgramMutation.isPending}
        />
      )}
    </div>
  );
}
