"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { ServerPaginatedDataTable } from "@/components/ui/data-table/server-paginated-data-table";
import { PaginationParams, defaultPaginationParams } from "@/lib/types/pagination";
import { AddInstituteDialog } from "./components/add-institute-dialog";
import { EditInstituteDialog } from "./components/edit-institute-dialog";
import {
  useInstitutesPaginated,
  useCreateInstitute,
  useUpdateInstitute,
  useDeleteInstitute,
  useToggleInstituteStatus,
} from "./hooks/use-institutes";
import { columns } from "./components/institute-columns";
import type { InstituteData } from "./data/schema";

/**
 * Example of a paginated page component using server-side pagination.
 * This demonstrates how to integrate the paginated hooks with the ServerPaginatedDataTable.
 */
export default function InstitutesPagePaginated() {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedInstitute, setSelectedInstitute] = useState<InstituteData | null>(null);
  
  // Pagination state
  const [paginationParams, setPaginationParams] = useState<PaginationParams>(defaultPaginationParams);

  // React Query hooks with pagination
  const { data: paginatedData, isLoading, error } = useInstitutesPaginated(paginationParams);
  const createInstituteMutation = useCreateInstitute();
  const updateInstituteMutation = useUpdateInstitute();
  const deleteInstituteMutation = useDeleteInstitute();
  const toggleStatusMutation = useToggleInstituteStatus();

  // Handle pagination changes
  const handlePageChange = (newPage: number) => {
    setPaginationParams(prev => ({ ...prev, page: newPage }));
  };

  const handlePageSizeChange = (newSize: number) => {
    setPaginationParams(prev => ({ ...prev, size: newSize, page: 0 })); // Reset to first page
  };

  const handleSortChange = (sortBy: string, sortDirection: 'ASC' | 'DESC') => {
    setPaginationParams(prev => ({ ...prev, sortBy, sortDirection, page: 0 }));
  };

  // Handle CRUD operations
  const handleAddInstitute = async (institute: Omit<InstituteData, "id">) => {
    try {
      await createInstituteMutation.mutateAsync(institute);
      setIsAddDialogOpen(false);
      toast.success("Institute added successfully");
    } catch (error) {
      toast.error("Failed to add institute");
    }
  };

  const handleEditInstitute = async (institute: InstituteData) => {
    try {
      await updateInstituteMutation.mutateAsync({ 
        id: institute.id, 
        data: institute 
      });
      setIsEditDialogOpen(false);
      setSelectedInstitute(null);
      toast.success("Institute updated successfully");
    } catch (error) {
      toast.error("Failed to update institute");
    }
  };

  const handleDeleteInstitute = async (id: string) => {
    try {
      await deleteInstituteMutation.mutateAsync(id);
      toast.success("Institute deleted successfully");
    } catch (error) {
      toast.error("Failed to delete institute");
    }
  };

  const handleToggleStatus = async (id: string) => {
    try {
      await toggleStatusMutation.mutateAsync(id);
      toast.success("Institute status updated");
    } catch (error) {
      toast.error("Failed to update institute status");
    }
  };

  const handleEditClick = (institute: InstituteData) => {
    setSelectedInstitute(institute);
    setIsEditDialogOpen(true);
  };

  // Enhanced columns with actions
  const enhancedColumns = [
    ...columns,
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }: any) => {
        const institute = row.original;
        return (
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleEditClick(institute)}
            >
              Edit
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleToggleStatus(institute.id)}
            >
              {institute.status === "active" ? "Deactivate" : "Activate"}
            </Button>
            <Button
              size="sm"
              variant="destructive"
              onClick={() => handleDeleteInstitute(institute.id)}
            >
              Delete
            </Button>
          </div>
        );
      },
    },
  ];

  if (error) {
    return (
      <div className="flex h-full items-center justify-center">
        <p className="text-red-500">Error loading institutes. Please try again.</p>
      </div>
    );
  }

  return (
    <div className="h-full flex-1 flex-col space-y-8 p-8 md:flex">
      <div className="flex items-center justify-between space-y-2">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Institutes</h2>
          <p className="text-muted-foreground">
            Manage your educational institutes and campuses
          </p>
        </div>
        <Button onClick={() => setIsAddDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Institute
        </Button>
      </div>

      <ServerPaginatedDataTable
        columns={enhancedColumns}
        data={paginatedData}
        loading={isLoading}
        onPageChange={handlePageChange}
        onPageSizeChange={handlePageSizeChange}
        onSortChange={handleSortChange}
        searchKey="name"
        placeholder="Filter institutes..."
        facetedFilters={[
          {
            column: "status",
            title: "Status",
            options: [
              { label: "Active", value: "active" },
              { label: "Inactive", value: "inactive" },
            ],
          },
        ]}
      />

      <AddInstituteDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        onSubmit={handleAddInstitute}
      />

      {selectedInstitute && (
        <EditInstituteDialog
          open={isEditDialogOpen}
          onOpenChange={setIsEditDialogOpen}
          institute={selectedInstitute}
          onSubmit={handleEditInstitute}
        />
      )}
    </div>
  );
}