import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { toast } from "sonner";
import type { ScheduleData } from "@/app/dashboard/schedule/data/schema";
import { handleScheduleError, getRoomIdByCode } from "@/lib/utils/schedule-error-handler";

// Create schedule for section
export function useCreateSectionSchedule(sectionId: string, sectionName: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: Partial<ScheduleData>) => {
      const response = await axios.post('/api/schedule', {
        ...data,
        sectionId,
        sectionName,
        assignedTo: 'SECTION',
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/schedules/view', 'section', sectionId] });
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

// Update section schedule
export function useUpdateSectionSchedule() {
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

// Delete section schedule
export function useDeleteSectionSchedule() {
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

// Toggle section schedule status
export function useToggleSectionScheduleStatus() {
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