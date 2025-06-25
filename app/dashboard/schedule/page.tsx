"use client";

import { useState, useEffect } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { ScheduleTable } from "./components/schedule-table";
import { AddScheduleDialog } from "./components/add-schedule-dialog";
import { EditScheduleDialog } from "./components/edit-schedule-dialog";
import {
  useSchedules,
  useCreateSchedule,
  useUpdateSchedule,
  useDeleteSchedule,
  useToggleScheduleStatus,
} from "./hooks/use-schedules";
import type { ScheduleData } from "./data/schema";

export default function SchedulePage() {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState<ScheduleData | null>(null);

  // React Query hooks
  const { data: schedules = [], isLoading, error } = useSchedules();
  const createScheduleMutation = useCreateSchedule();
  const updateScheduleMutation = useUpdateSchedule();
  const deleteScheduleMutation = useDeleteSchedule();
  const toggleStatusMutation = useToggleScheduleStatus();

  // Handle error
  useEffect(() => {
    if (error) {
      toast.error("Failed to fetch schedules");
      console.error("Error fetching schedules:", error);
    }
  }, [error]);

  // Function to add a new schedule
  const handleAddSchedule = async (schedule: Omit<ScheduleData, "id">) => {
    try {
      await createScheduleMutation.mutateAsync(schedule);
      setIsAddDialogOpen(false);
      toast.success("Schedule added successfully");
    } catch (error: any) {
      // Show specific error message from backend
      const errorMessage = error.message || "Failed to add schedule";
      toast.error(errorMessage);
      console.error("Error adding schedule:", error);
      // Don't close dialog on error so user can try again
    }
  };

  // Function to edit a schedule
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
      // Show specific error message from backend
      const errorMessage = error.message || "Failed to update schedule";
      toast.error(errorMessage);
      console.error("Error updating schedule:", error);
    }
  };

  // Function to toggle schedule status
  const handleToggleStatus = (id: string) => {
    toggleStatusMutation.mutate(id, {
      onSuccess: () => {
        toast.success("Schedule status updated successfully");
      },
      onError: (error: any) => {
        const errorMessage = error.message || "Failed to update schedule status";
        toast.error(errorMessage);
      },
    });
  };

  // Function to open edit dialog
  const handleEdit = (schedule: ScheduleData) => {
    setSelectedSchedule(schedule);
    setIsEditDialogOpen(true);
  };

  // Function to delete a schedule
  const handleDeleteSchedule = async (id: string) => {
    try {
      await deleteScheduleMutation.mutateAsync(id);
      toast.success("Schedule deleted successfully");
    } catch (error: any) {
      // Show specific error message from backend
      const errorMessage = error.message || "Failed to delete schedule";
      toast.error(errorMessage);
      console.error("Error deleting schedule:", error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Schedule</h1>
          <p className="text-muted-foreground">
            Manage class schedules and their details.
          </p>
        </div>
        <Button onClick={() => setIsAddDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Schedule
        </Button>
      </div>

      <ScheduleTable
        schedules={schedules}
        onEdit={handleEdit}
        onToggleStatus={handleToggleStatus}
        toggleStatusMutation={toggleStatusMutation}
        onDelete={handleDeleteSchedule}
        isLoading={isLoading}
      />

      <AddScheduleDialog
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