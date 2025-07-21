"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
  useCreateSchedule,
  useUpdateSchedule,
  useDeleteSchedule,
} from "@/app/dashboard/schedule/hooks/use-schedules";
import type {
  ScheduleData,
  CreateScheduleRequest,
  UpdateScheduleRequest,
} from "@/app/dashboard/schedule/data/schema";

interface UseScheduleManagementOptions {
  onSuccess?: () => void;
  onError?: (error: Error) => void;
}

export function useScheduleManagement(options?: UseScheduleManagementOptions) {
  const [selectedSchedule, setSelectedSchedule] = useState<ScheduleData | null>(null);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isDuplicateDialogOpen, setIsDuplicateDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [scheduleToDelete, setScheduleToDelete] = useState<ScheduleData | null>(null);

  const createScheduleMutation = useCreateSchedule();
  const updateScheduleMutation = useUpdateSchedule();
  const deleteScheduleMutation = useDeleteSchedule();

  // Add Schedule
  const handleAddSchedule = async (schedule: CreateScheduleRequest) => {
    try {
      const result = await createScheduleMutation.mutateAsync(schedule);
      
      // Check if the schedule has overload warning
      if (result?.overloadWarning) {
        toast.warning(result.overloadWarning, {
          duration: 5000,
          description: "The faculty has exceeded their regular load units."
        });
      } else {
        toast.success("Schedule added successfully");
      }
      
      setIsAddDialogOpen(false);
      options?.onSuccess?.();
      return result;
    } catch (error: any) {
      const errorMessage = error.message || "Failed to add schedule";
      toast.error(errorMessage);
      options?.onError?.(error);
      throw error;
    }
  };

  // Update Schedule
  const handleUpdateSchedule = async (updatedSchedule: UpdateScheduleRequest) => {
    if (!selectedSchedule) {
      toast.error("No schedule selected for update");
      return;
    }

    try {
      const result = await updateScheduleMutation.mutateAsync({
        id: selectedSchedule.id,
        data: updatedSchedule,
      });
      
      toast.success("Schedule updated successfully");
      setIsEditDialogOpen(false);
      setSelectedSchedule(null);
      options?.onSuccess?.();
      return result;
    } catch (error: any) {
      const errorMessage = error.message || "Failed to update schedule";
      toast.error(errorMessage);
      options?.onError?.(error);
      throw error;
    }
  };

  // Delete Schedule
  const handleDeleteSchedule = async (scheduleOrId: ScheduleData | string) => {
    const id = typeof scheduleOrId === 'string' ? scheduleOrId : scheduleOrId.id;
    
    try {
      await deleteScheduleMutation.mutateAsync(id);
      toast.success("Schedule deleted successfully");
      setIsDeleteDialogOpen(false);
      setScheduleToDelete(null);
      options?.onSuccess?.();
    } catch (error: any) {
      const errorMessage = error.message || "Failed to delete schedule";
      toast.error(errorMessage);
      options?.onError?.(error);
      throw error;
    }
  };

  // Confirm Delete
  const confirmDeleteSchedule = (schedule: ScheduleData) => {
    setScheduleToDelete(schedule);
    setIsDeleteDialogOpen(true);
  };

  // Duplicate Schedule
  const handleDuplicateSchedule = async (schedule: ScheduleData) => {
    setSelectedSchedule(schedule);
    setIsDuplicateDialogOpen(true);
  };

  const handleDuplicateSubmit = async (duplicateData: CreateScheduleRequest) => {
    try {
      const result = await createScheduleMutation.mutateAsync(duplicateData);
      
      // Check if the schedule has overload warning
      if (result?.overloadWarning) {
        toast.warning(result.overloadWarning, {
          duration: 5000,
          description: "The faculty has exceeded their regular load units."
        });
      } else {
        toast.success("Schedule duplicated successfully");
      }
      
      setIsDuplicateDialogOpen(false);
      setSelectedSchedule(null);
      options?.onSuccess?.();
      return result;
    } catch (error: any) {
      const errorMessage = error.message || "Failed to duplicate schedule";
      toast.error(errorMessage);
      options?.onError?.(error);
      throw error;
    }
  };

  // View Schedule
  const handleViewSchedule = (schedule: ScheduleData) => {
    setSelectedSchedule(schedule);
    setIsViewDialogOpen(true);
  };

  // Edit Schedule
  const handleEditSchedule = (schedule: ScheduleData) => {
    setSelectedSchedule(schedule);
    setIsEditDialogOpen(true);
  };

  // Schedule Click (for grid/table clicks)
  const handleScheduleClick = (schedule: ScheduleData) => {
    handleViewSchedule(schedule);
  };

  // Open Add Dialog
  const openAddDialog = () => {
    setIsAddDialogOpen(true);
  };

  return {
    // State
    selectedSchedule,
    isAddDialogOpen,
    isEditDialogOpen,
    isViewDialogOpen,
    isDuplicateDialogOpen,
    isDeleteDialogOpen,
    scheduleToDelete,
    
    // Setters
    setSelectedSchedule,
    setIsAddDialogOpen,
    setIsEditDialogOpen,
    setIsViewDialogOpen,
    setIsDuplicateDialogOpen,
    setIsDeleteDialogOpen,
    
    // Handlers
    handleAddSchedule,
    handleUpdateSchedule,
    handleDeleteSchedule,
    confirmDeleteSchedule,
    handleDuplicateSchedule,
    handleDuplicateSubmit,
    handleViewSchedule,
    handleEditSchedule,
    handleScheduleClick,
    openAddDialog,
    
    // Mutations
    createScheduleMutation,
    updateScheduleMutation,
    deleteScheduleMutation,
  };
}