"use client";

import { useState, useEffect, useCallback } from "react";
import { Plus, Upload, Download, ChevronDown } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useDebounce } from "@/hooks/use-debounce";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ProgramTable } from "./components/program-table";
import { AddProgramDialog } from "./components/add-program-dialog";
import { EditProgramDialog } from "./components/edit-program-dialog";
import {
  useProgramsPaginated,
  useCreateProgram,
  useUpdateProgram,
  useDeleteProgram,
  useToggleProgramStatus,
  useExportPrograms,
} from "./hooks/use-programs";
import type {
  ProgramData,
  CreateProgramRequest,
  UpdateProgramRequest,
} from "./data/schema";
import { PaginatedResponse } from "@/lib/types/pagination";

export default function ProgramsPage() {
  const router = useRouter();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedProgram, setSelectedProgram] = useState<ProgramData | null>(
    null
  );
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [sortBy, setSortBy] = useState<string>("createdAt");
  const [sortDirection, setSortDirection] = useState<"ASC" | "DESC">("DESC");
  const [filters, setFilters] = useState<Record<string, string[]>>({});
  const [searchQuery, setSearchQuery] = useState<string>("");
  
  // Debounce the search query to avoid too many API calls
  const debouncedSearchQuery = useDebounce(searchQuery, 500);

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
    filters: {
      ...filters,
      ...(debouncedSearchQuery && { search: debouncedSearchQuery }),
    },
  });
  const createProgramMutation = useCreateProgram();
  const updateProgramMutation = useUpdateProgram();
  const deleteProgramMutation = useDeleteProgram();
  const toggleStatusMutation = useToggleProgramStatus();
  const exportPrograms = useExportPrograms();

  // Handle error
  useEffect(() => {
    if (error) {
      toast.error("Failed to fetch programs");
      console.error("Error fetching programs:", error);
    }
  }, [error]);

  // Function to add a new program
  const handleAddProgram = async (program: CreateProgramRequest) => {
    try {
      await createProgramMutation.mutateAsync(program);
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
  const handleEditProgram = async (updateData: UpdateProgramRequest) => {
    if (!selectedProgram) return;
    try {
      await updateProgramMutation.mutateAsync({
        id: selectedProgram.id,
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

  // Handle search changes
  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
    // Don't reset page immediately - let the debounced effect handle it
  };
  
  // Reset to first page when debounced search actually changes
  useEffect(() => {
    if (debouncedSearchQuery !== undefined) {
      setPage(0);
    }
  }, [debouncedSearchQuery]);

  // Export handlers
  const handleExportCurrentPage = useCallback(() => {
    exportPrograms.exportCurrentPage({
      page,
      size: pageSize,
      sortBy,
      sortDirection,
      filters: {
        ...filters,
        ...(debouncedSearchQuery && { search: debouncedSearchQuery }),
      },
    });
  }, [exportPrograms, page, pageSize, sortBy, sortDirection, filters, debouncedSearchQuery]);

  const handleExportAll = useCallback(() => {
    exportPrograms.exportAll({
      filters: {
        ...filters,
        ...(debouncedSearchQuery && { search: debouncedSearchQuery }),
      },
    });
  }, [exportPrograms, filters, debouncedSearchQuery]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Programs</h1>
          <p className="text-muted-foreground">
            Manage your academic programs and their details.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">
                <Download className="mr-2 h-4 w-4" />
                Export
                <ChevronDown className="ml-2 h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={handleExportCurrentPage}>
                Export Current Page ({paginatedData?.content?.length || 0} records)
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleExportAll}>
                Export All ({paginatedData?.totalElements || 0} records)
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button variant="outline" onClick={() => router.push("/dashboard/programs/import")}>
            <Upload className="mr-2 h-4 w-4" />
            Bulk Import
          </Button>
          <Button onClick={() => setIsAddDialogOpen(true)} data-testid="add-program-button">
            <Plus className="mr-2 h-4 w-4" />
            Add Program
          </Button>
        </div>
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
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        isSearching={searchQuery !== debouncedSearchQuery}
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
