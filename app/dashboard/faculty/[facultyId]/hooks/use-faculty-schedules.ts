import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { toast } from "sonner";
import type { ScheduleData } from "@/app/dashboard/schedule/data/schema";
import { handleScheduleError, getRoomIdByCode } from "@/lib/utils/schedule-error-handler";

// Create schedule for faculty
export function useCreateFacultySchedule(facultyId: string, facultyName: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: Partial<ScheduleData>) => {
      const response = await axios.post('/api/schedule', {
        ...data,
        facultyId,
        facultyName,
        assignedTo: facultyId,
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/schedules/view', 'faculty', facultyId] });
      queryClient.invalidateQueries({ queryKey: ['/api/schedule'] });
      toast.success('Schedule created successfully');
    },
    onError: async (error: any) => {
      // Use custom error handler for schedule conflicts
      handleScheduleError(error, {
        onRoomClick: async (roomCode) => {
          // Try to get room ID from room code
          const roomId = await getRoomIdByCode(roomCode);
          if (roomId) {
            window.open(`/dashboard/rooms/${roomId}`, '_blank');
          } else {
            // If we can't find the room ID, just open the rooms page with search
            window.open(`/dashboard/rooms?search=${roomCode}`, '_blank');
          }
        }
      });
      throw error; // Re-throw to let dialog handle it
    },
  });
}

// Update faculty schedule
export function useUpdateFacultySchedule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<ScheduleData> }) => {
      const response = await axios.put(`/api/schedule/${id}`, data);
      return response.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['/api/schedules/view'] });
      queryClient.invalidateQueries({ queryKey: ['/api/schedule'] });
      toast.success('Schedule updated successfully');
    },
    onError: async (error: any) => {
      // Use custom error handler for schedule conflicts
      handleScheduleError(error, {
        onRoomClick: async (roomCode) => {
          // Try to get room ID from room code
          const roomId = await getRoomIdByCode(roomCode);
          if (roomId) {
            window.open(`/dashboard/rooms/${roomId}`, '_blank');
          } else {
            // If we can't find the room ID, just open the rooms page with search
            window.open(`/dashboard/rooms?search=${roomCode}`, '_blank');
          }
        }
      });
    },
  });
}

// Delete faculty schedule
export function useDeleteFacultySchedule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await axios.delete(`/api/schedule/${id}`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/schedules/view'] });
      queryClient.invalidateQueries({ queryKey: ['/api/schedule'] });
      toast.success('Schedule deleted successfully');
    },
    onError: (error: any) => {
      const message = error.response?.data?.error || error.message || 'Failed to delete schedule';
      toast.error(message);
    },
  });
}

// Toggle faculty schedule status
export function useToggleFacultyScheduleStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await axios.patch(`/api/schedule/${id}/toggle-status`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/schedules/view'] });
      queryClient.invalidateQueries({ queryKey: ['/api/schedule'] });
      toast.success('Schedule status updated successfully');
    },
    onError: (error: any) => {
      const message = error.response?.data?.error || error.message || 'Failed to update schedule status';
      toast.error(message);
    },
  });
}