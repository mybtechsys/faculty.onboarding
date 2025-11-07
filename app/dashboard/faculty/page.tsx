"use client";

import { useState, useMemo, useCallback, useEffect } from "react";
import { Plus, Upload, Download, ChevronDown, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { useDebounce } from "@/hooks/use-debounce";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { FacultyTable } from "./components/faculty-table";
import { AddFacultyDialog } from "./components/add-faculty-dialog";
import { EditFacultyDialog } from "./components/edit-faculty-dialog";
import { SyncUnitsDialog } from "./components/sync-units-dialog";
import { useAuthStore } from "@/lib/store/auth-store";
import {
  useFacultiesPaginated,
  useCreateFaculty,
  useUpdateFaculty,
  useDeleteFaculty,
  useToggleFacultyStatus,
  useSyncFacultyUnits,
  useExportFaculty,
} from "./hooks/use-faculty";
import { useInstitutes } from "@/app/dashboard/institutes/hooks/use-institutes";
import type { FacultyData, CreateFacultyRequest } from "./data/schema";
import { PaginationParams } from "@/lib/types/pagination";

export default function FacultyPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  // Debug logging
  console.log("Current user role:", user?.role);

  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isSyncDialogOpen, setIsSyncDialogOpen] = useState(false);
  const [selectedFaculty, setSelectedFaculty] = useState<FacultyData | null>(
    null
  );
  const [paginationParams, setPaginationParams] = useState<PaginationParams>({
    page: 0,
    size: 10,
    sortBy: "createdAt",
    sortDirection: "DESC",
  });

  // Filter state
  const [filters, setFilters] = useState<Record<string, string[]>>({});
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Debounce the search query to avoid too many API calls
  const debouncedSearchQuery = useDebounce(searchQuery, 500);

  // Fetch all institutes for the filter
  const { data: institutesData } = useInstitutes();

  // Memoize the query parameters to prevent infinite loops
  const queryParams = useMemo(
    () => ({
      ...paginationParams,
      filters: {
        ...filters,
        ...(debouncedSearchQuery && { search: debouncedSearchQuery }),
      },
    }),
    [paginationParams, filters, debouncedSearchQuery]
  );

  // React Query hooks
  const {
    data: paginatedData,
    isLoading,
    error,
  } = useFacultiesPaginated(queryParams);
  const faculties = paginatedData?.content || [];
  const totalElements = paginatedData?.totalElements || 0;
  const totalPages = paginatedData?.totalPages || 0;
  const createFacultyMutation = useCreateFaculty();
  const updateFacultyMutation = useUpdateFaculty();
  const deleteFacultyMutation = useDeleteFaculty();
  const toggleStatusMutation = useToggleFacultyStatus();
  const syncUnitsMutation = useSyncFacultyUnits();
  const exportFaculty = useExportFaculty();

  // Pagination handlers - using useCallback to prevent recreating functions
  const handlePageChange = useCallback((page: number) => {
    setPaginationParams((prev) => ({ ...prev, page }));
  }, []);

  const handlePageSizeChange = useCallback((size: number) => {
    setPaginationParams((prev) => ({ ...prev, size, page: 0 }));
  }, []);

  const handleSortChange = useCallback(
    (sortBy: string, sortDirection: "ASC" | "DESC") => {
      setPaginationParams((prev) => ({
        ...prev,
        sortBy,
        sortDirection,
        page: 0,
      }));
    },
    []
  );

  // Filter handlers - using useCallback to prevent recreating functions
  const handleFilterChange = useCallback(
    (newFilters: Record<string, string[]>) => {
      setFilters(newFilters);
      setPaginationParams((prev) => ({ ...prev, page: 0 })); // Reset to first page when filtering
    },
    []
  );

  const handleSearchChange = useCallback((query: string) => {
    setSearchQuery(query);
    // Don't reset page immediately - let the debounced effect handle it
  }, []);

  // Reset to first page when debounced search actually changes
  useEffect(() => {
    if (debouncedSearchQuery !== undefined) {
      setPaginationParams((prev) => ({ ...prev, page: 0 }));
    }
  }, [debouncedSearchQuery]);

  // Memoize pagination object to prevent infinite re-renders
  const paginationProps = useMemo(
    () => ({
      currentPage: paginationParams.page,
      totalPages: totalPages,
      totalElements: totalElements,
      pageSize: paginationParams.size,
      onPageChange: handlePageChange,
      onPageSizeChange: handlePageSizeChange,
    }),
    [
      paginationParams.page,
      paginationParams.size,
      totalPages,
      totalElements,
      handlePageChange,
      handlePageSizeChange,
    ]
  );

  // Function to add a new faculty
  const handleAddFaculty = async (faculty: CreateFacultyRequest) => {
    try {
      await createFacultyMutation.mutateAsync(faculty);
      setIsAddDialogOpen(false);
      // Toast is handled by the mutation hook's onSuccess
      // Form will be reset when dialog closes and reopens
    } catch (error: any) {
      // Error toast is handled by the mutation hook's onError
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
      // Toast is handled by the mutation hook's onSuccess
    } catch (error: any) {
      // Error toast is handled by the mutation hook's onError
    }
  };

  // Function to toggle faculty status
  const handleToggleStatus = async (id: string) => {
    try {
      await toggleStatusMutation.mutateAsync(id);
    } catch (error) {
      // Error is already handled by the mutation hook
      console.error("Failed to toggle status:", error);
    }
  };

  // Function to open edit dialog
  const handleEdit = (faculty: FacultyData) => {
    console.log("=== EDITING FACULTY ===");
    console.log("Faculty Data:", faculty);
    console.log("Faculty ID:", faculty.id);
    console.log("Faculty Name:", faculty.name);
    console.log("Employee ID:", faculty.employeeId);
    console.log("Institute:", faculty.institute);
    console.log("Institute ID:", faculty.instituteId);
    console.log("Full Faculty Object:", JSON.stringify(faculty, null, 2));
    console.log("===================");

    setSelectedFaculty(faculty);
    setIsEditDialogOpen(true);
  };


  // Function to delete a faculty
  const handleDeleteFaculty = async (id: string) => {
    try {
      await deleteFacultyMutation.mutateAsync(id);
      // Toast is handled by the mutation hook's onSuccess
    } catch (error: any) {
      // Error toast is handled by the mutation hook's onError
    }
  };

  // Function to sync faculty units
  const handleSyncUnits = async (id: string) => {
    try {
      await syncUnitsMutation.mutateAsync(id);
    } catch (error) {
      // Error is already handled by the mutation hook
      console.error("Failed to sync units:", error);
    }
  };

  // Function to view faculty details
  const handleView = (faculty: FacultyData) => {
    console.log(`Viewing ${faculty.name} details`);
  };

  // Export handlers
  const handleExportCurrentPage = useCallback(() => {
    exportFaculty.exportCurrentPage({
      page: paginationParams.page,
      size: paginationParams.size,
      sortBy: paginationParams.sortBy,
      sortDirection: paginationParams.sortDirection,
      filters: {
        ...filters,
        ...(debouncedSearchQuery && { search: debouncedSearchQuery }),
      },
    });
  }, [exportFaculty, paginationParams, filters, debouncedSearchQuery]);

  const handleExportAll = useCallback(() => {
    exportFaculty.exportAll({
      filters: {
        ...filters,
        ...(debouncedSearchQuery && { search: debouncedSearchQuery }),
      },
    });
  }, [exportFaculty, filters, debouncedSearchQuery]);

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
            onClick={() => setIsSyncDialogOpen(true)}
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            Sync Units
          </Button>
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
                Export Current Page ({faculties.length} records)
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleExportAll}>
                Export All ({totalElements} records)
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button
            variant="outline"
            onClick={() => router.push("/dashboard/faculty/upload")}
          >
            <Upload className="mr-2 h-4 w-4" />
            Bulk Upload
          </Button>
          <Button onClick={() => setIsAddDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Faculty
          </Button>
        </div>
      </div>

      <FacultyTable
        faculties={faculties}
        institutes={institutesData || []}
        onView={handleView}
        onEdit={handleEdit}
        onToggleStatus={handleToggleStatus}
        onDelete={handleDeleteFaculty}
        onSyncUnits={handleSyncUnits}
        isLoading={isLoading}
        pagination={paginationProps}
        onSortChange={handleSortChange}
        filters={filters}
        onFilterChange={handleFilterChange}
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        isSearching={searchQuery !== debouncedSearchQuery}
        isProgramAdmin={
          user?.role === "PROGRAM_ADMIN" || user?.role === "ADMIN" || user?.role === "STAFF"
        }
      />

      <AddFacultyDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        onAdd={handleAddFaculty}
        isLoading={createFacultyMutation.isPending}
      />

      {selectedFaculty && (
        <>
          <EditFacultyDialog
            open={isEditDialogOpen}
            onOpenChange={setIsEditDialogOpen}
            faculty={selectedFaculty}
            onSave={handleEditFaculty}
            isLoading={updateFacultyMutation.isPending}
          />
        </>
      )}

      <SyncUnitsDialog
        open={isSyncDialogOpen}
        onOpenChange={setIsSyncDialogOpen}
        onSuccess={() => {
          // Refetch faculty data after successful sync
          queryClient.invalidateQueries({ queryKey: ["faculty"] });
        }}
      />
    </div>
  );
}
