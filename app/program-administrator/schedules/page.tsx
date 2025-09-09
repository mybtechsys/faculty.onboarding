"use client";

import { useState, useMemo, useCallback } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useDebounce } from "@/hooks/use-debounce";
import { PaginationParams } from "@/lib/types/pagination";
import { useSchedulesPaginated, useCreateSchedule, useUpdateSchedule, useDeleteSchedule, useToggleScheduleStatus } from "@/app/dashboard/schedule/hooks/use-schedules";
import { ScheduleTable } from "@/app/dashboard/schedule/components/schedule-table";
import { EditScheduleDialog } from "@/app/dashboard/schedule/components/edit-schedule-dialog";
import { ProgramAdminAddScheduleDialog } from "./components/program-admin-add-schedule-dialog";
import type { ScheduleData } from "@/app/dashboard/schedule/data/schema";
import { useAuthStore } from "@/lib/store/auth-store";

export default function ProgramAdministratorSchedulesPage() {
  const { user } = useAuthStore();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState<ScheduleData | null>(null);

  // Pagination state
  const [paginationParams, setPaginationParams] = useState<PaginationParams>({
    page: 0,
    size: 10,
    sortBy: "createdAt",
    sortDirection: "DESC",
  });

  const [filters, setFilters] = useState<Record<string, string[]>>({});
  const [searchQuery, setSearchQuery] = useState<string>("");
  const debouncedSearchQuery = useDebounce(searchQuery, 500);

  // Add institute filter based on user's institute
  const queryParams = useMemo(
    () => ({
      ...paginationParams,
      filters: {
        ...filters,
        ...(debouncedSearchQuery && { search: debouncedSearchQuery }),
        // Filter by user's institute through sections
        instituteId: user?.instituteId ? [user.instituteId] : [],
      },
    }),
    [paginationParams, filters, debouncedSearchQuery, user?.instituteId]
  );

  // React Query hooks
  const { data: paginatedData, isLoading } = useSchedulesPaginated(queryParams);
  const createScheduleMutation = useCreateSchedule();
  const updateScheduleMutation = useUpdateSchedule();
  const deleteScheduleMutation = useDeleteSchedule();
  const toggleStatusMutation = useToggleScheduleStatus();

  // Handlers
  const handlePageChange = useCallback((page: number) => {
    setPaginationParams((prev) => ({ ...prev, page }));
  }, []);

  const handlePageSizeChange = useCallback((size: number) => {
    setPaginationParams((prev) => ({ ...prev, page: 0, size }));
  }, []);

  const handleSortChange = useCallback((sortBy: string, sortDirection: "ASC" | "DESC") => {
    setPaginationParams((prev) => ({ ...prev, sortBy, sortDirection }));
  }, []);

  const handleFilterChange = useCallback((newFilters: Record<string, string[]>) => {
    setFilters(newFilters);
    setPaginationParams((prev) => ({ ...prev, page: 0 }));
  }, []);

  const handleSearchChange = useCallback((query: string) => {
    setSearchQuery(query);
    setPaginationParams((prev) => ({ ...prev, page: 0 }));
  }, []);

  const handleAddSchedule = async (schedule: any) => {
    try {
      await createScheduleMutation.mutateAsync(schedule);
      setIsAddDialogOpen(false);
      toast.success("Schedule created successfully");
    } catch (error: any) {
      toast.error(error.message || "Failed to create schedule");
    }
  };

  const handleEditSchedule = async (updatedSchedule: ScheduleData) => {
    try {
      await updateScheduleMutation.mutateAsync({
        id: updatedSchedule.id,
        data: updatedSchedule,
      });
      setIsEditDialogOpen(false);
      setSelectedSchedule(null);
      toast.success("Schedule updated successfully");
    } catch (error: any) {
      toast.error(error.message || "Failed to update schedule");
    }
  };

  const handleToggleStatus = (id: string) => {
    toggleStatusMutation.mutate(id);
  };

  const handleEdit = (schedule: ScheduleData) => {
    setSelectedSchedule(schedule);
    setIsEditDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteScheduleMutation.mutateAsync(id);
      toast.success("Schedule deleted successfully");
    } catch (error: any) {
      toast.error(error.message || "Failed to delete schedule");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Schedules</h1>
          <p className="text-muted-foreground">
            Manage schedules for your institute
          </p>
        </div>
        <Button onClick={() => setIsAddDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Schedule
        </Button>
      </div>

      <ScheduleTable
        data={paginatedData}
        loading={isLoading}
        onPageChange={handlePageChange}
        onPageSizeChange={handlePageSizeChange}
        onSortChange={handleSortChange}
        onFilterChange={handleFilterChange}
        onSearchChange={handleSearchChange}
        filters={filters}
        searchQuery={searchQuery}
        onEdit={handleEdit}
        onToggleStatus={handleToggleStatus}
        toggleStatusMutation={toggleStatusMutation}
        onDelete={handleDelete}
      />

      <ProgramAdminAddScheduleDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        onAdd={handleAddSchedule}
        isLoading={createScheduleMutation.isPending}
      />

      {selectedSchedule && (
        <EditScheduleDialog
          open={isEditDialogOpen}
          onOpenChange={setIsEditDialogOpen}
          schedule={selectedSchedule}
          onSave={handleEditSchedule}
          isLoading={updateScheduleMutation.isPending}
        />
      )}
    </div>
  );
}