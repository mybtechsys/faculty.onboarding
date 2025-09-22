"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { toast } from "sonner";
import { PaginationParams } from "@/lib/types/pagination";
import { usePaginatedQuery } from "@/hooks/use-paginated-query";
import type { ScheduleData } from "@/app/dashboard/schedule/data/schema";

const BASE_URL = "/program-administrator/schedules";
const QUERY_KEY = ["program-admin-schedules"];

// Get paginated schedules for Program Admin
export function useProgramAdminSchedulesPaginated(params?: PaginationParams) {
  return usePaginatedQuery<ScheduleData>({
    endpoint: BASE_URL,
    queryKey: QUERY_KEY,
    params,
  });
}

// Get single schedule
export function useProgramAdminSchedule(id?: string) {
  return useQuery({
    queryKey: [...QUERY_KEY, id],
    queryFn: async () => {
      const response = await api.get(`${BASE_URL}/${id}`);
      return response.data?.data || response.data;
    },
    enabled: !!id,
  });
}

// Create schedule
export function useCreateProgramAdminSchedule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: Partial<ScheduleData>) => {
      const response = await api.post(BASE_URL, data);
      return response.data?.data || response.data;
    },
    onSuccess: () => {
      // Invalidate all program-admin-schedules queries (including paginated ones)
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
      // Also invalidate with "paginated" prefix that usePaginatedQuery might use
      queryClient.invalidateQueries({ queryKey: ["paginated", ...QUERY_KEY] });
      // Invalidate option dropdowns that might be affected by schedule changes
      queryClient.invalidateQueries({ queryKey: ['program-admin-faculty'] });
      queryClient.invalidateQueries({ queryKey: ['program-admin-rooms'] });
      queryClient.invalidateQueries({ queryKey: ['program-admin-subjects'] });
      // Don't show toast here - let the handler show it
    },
    onError: (error: any) => {
      // Don't show toast here - let the handler show it
    },
  });
}

// Update schedule
export function useUpdateProgramAdminSchedule() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<ScheduleData> }) => {
      const response = await api.put(`${BASE_URL}/${id}`, data);
      return response.data?.data || response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
      // Invalidate option dropdowns that might be affected by schedule changes
      queryClient.invalidateQueries({ queryKey: ['program-admin-faculty'] });
      queryClient.invalidateQueries({ queryKey: ['program-admin-rooms'] });
      queryClient.invalidateQueries({ queryKey: ['program-admin-subjects'] });
      toast.success("Schedule updated successfully");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Failed to update schedule");
    },
  });
}

// Delete schedule
export function useDeleteProgramAdminSchedule() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`${BASE_URL}/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
      // Invalidate option dropdowns that might be affected by schedule changes
      queryClient.invalidateQueries({ queryKey: ['program-admin-faculty'] });
      queryClient.invalidateQueries({ queryKey: ['program-admin-rooms'] });
      queryClient.invalidateQueries({ queryKey: ['program-admin-subjects'] });

      // CRITICAL: Invalidate forwarded subjects to refresh inbox when schedule is deleted
      // This ensures that forwarded subjects with status set back to PENDING appear in inbox
      queryClient.invalidateQueries({ queryKey: ["forwarded-subjects"] });

      toast.success("Schedule deleted successfully");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Failed to delete schedule");
    },
  });
}

// Toggle schedule status
export function useToggleProgramAdminScheduleStatus() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: string) => {
      await api.patch(`${BASE_URL}/${id}/toggle-status`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
      // Invalidate option dropdowns that might be affected by schedule changes
      queryClient.invalidateQueries({ queryKey: ['program-admin-faculty'] });
      queryClient.invalidateQueries({ queryKey: ['program-admin-rooms'] });
      queryClient.invalidateQueries({ queryKey: ['program-admin-subjects'] });
      toast.success("Schedule status updated successfully");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Failed to update schedule status");
    },
  });
}