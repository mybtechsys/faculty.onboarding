"use client";

import { toast } from "sonner";
import {
  useSchedules,
  useCreateSchedule,
  useUpdateSchedule,
  useDeleteSchedule,
  useToggleScheduleStatus,
} from "@/app/dashboard/schedule/hooks/use-schedules";
import type {
  ScheduleData,
  CreateScheduleRequest,
  UpdateScheduleRequest,
} from "@/app/dashboard/schedule/data/schema";

// Hook to get schedules for a specific room
export function useRoomSchedules(roomId: string) {
  return useSchedules({ roomId });
}

// Hook to create a schedule for a room
export function useCreateRoomSchedule(roomId: string, roomName: string) {
  const createSchedule = useCreateSchedule();

  const handleCreate = async (data: CreateScheduleRequest) => {
    try {
      // Ensure roomId and roomName are set
      const scheduleData = {
        ...data,
        roomId,
        roomName,
      };

      await createSchedule.mutateAsync(scheduleData);
      toast.success("Schedule created successfully");
    } catch (error: any) {
      toast.error(error.message || "Failed to create schedule");
      throw error;
    }
  };

  return {
    ...createSchedule,
    mutateAsync: handleCreate,
  };
}

// Hook to update a room schedule
export function useUpdateRoomSchedule() {
  const updateSchedule = useUpdateSchedule();

  const handleUpdate = async (id: string, data: UpdateScheduleRequest) => {
    try {
      await updateSchedule.mutateAsync({ id, data });
      toast.success("Schedule updated successfully");
    } catch (error: any) {
      toast.error(error.message || "Failed to update schedule");
      throw error;
    }
  };

  return {
    ...updateSchedule,
    mutateAsync: handleUpdate,
  };
}

// Hook to delete a room schedule
export function useDeleteRoomSchedule() {
  const deleteSchedule = useDeleteSchedule();

  const handleDelete = async (id: string) => {
    try {
      await deleteSchedule.mutateAsync(id);
      toast.success("Schedule deleted successfully");
    } catch (error: any) {
      toast.error(error.message || "Failed to delete schedule");
      throw error;
    }
  };

  return {
    ...deleteSchedule,
    mutateAsync: handleDelete,
  };
}

// Hook to toggle room schedule status
export function useToggleRoomScheduleStatus() {
  const toggleStatus = useToggleScheduleStatus();

  const handleToggle = async (id: string) => {
    try {
      await toggleStatus.mutateAsync(id);
      toast.success("Schedule status updated successfully");
    } catch (error: any) {
      toast.error(error.message || "Failed to update schedule status");
      throw error;
    }
  };

  return {
    ...toggleStatus,
    mutateAsync: handleToggle,
  };
}