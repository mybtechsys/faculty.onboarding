"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { usePaginatedQuery } from "@/hooks/use-paginated-query";
import { PaginationParams } from "@/lib/types/pagination";
import type { 
  ScheduleData, 
  CreateScheduleRequest, 
  UpdateScheduleRequest,
  ScheduleListResponse,
  ScheduleResponse 
} from "../data/schema";

const BASE_URL = "/schedule"; // Points to Next.js API route
const QUERY_KEY = ["schedules"];

// Get all schedules
export function useSchedules() {
  return useQuery<ScheduleData[]>({
    queryKey: QUERY_KEY,
    queryFn: async () => {
      try {
        const response = await api.get(BASE_URL);
        const data = response.data;
        
        // Handle wrapped response with data.content property (Spring Boot Page)
        if (data && data.data && Array.isArray(data.data.content)) {
          return data.data.content.map((schedule: any) => ({
            ...schedule,
            status: schedule.status?.toLowerCase() || 'inactive'
          }));
        }
        // Handle direct array response
        if (Array.isArray(data)) {
          return data;
        }
        // Handle wrapped response with data property
        if (data && Array.isArray(data.data)) {
          return data.data;
        }
        // Handle wrapped response with content property
        if (data && Array.isArray(data.content)) {
          return data.content;
        }
        
        console.warn("Unexpected schedules data format:", data);
        return [];
      } catch (error) {
        console.error("Error fetching schedules:", error);
        throw error;
      }
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
    retry: 1,
    refetchOnWindowFocus: false,
  });
}

// Get single schedule
export function useSchedule(id: string) {
  return useQuery<ScheduleData>({
    queryKey: [...QUERY_KEY, id],
    queryFn: async () => {
      const { data } = await api.get<ScheduleResponse>(`${BASE_URL}/${id}`);
      if (!data.data) {
        throw new Error("Schedule not found");
      }
      return data.data;
    },
    enabled: !!id,
    staleTime: 1000 * 60 * 5,
    retry: 1,
    refetchOnWindowFocus: false,
  });
}

// Create schedule
export function useCreateSchedule() {
  const queryClient = useQueryClient();

  return useMutation<ScheduleData, Error, CreateScheduleRequest>({
    mutationFn: async (newSchedule) => {
      const { data } = await api.post<ScheduleResponse>(BASE_URL, newSchedule);
      if (!data.data) {
        throw new Error(data.message || "Failed to create schedule");
      }
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
    onError: (error: any) => {
      console.error("Failed to create schedule:", error);
      // Extract error message from response
      const errorMessage = 
        error.response?.data?.message || 
        error.message || 
        "Failed to create schedule";
      throw new Error(errorMessage);
    },
  });
}

// Update schedule
export function useUpdateSchedule() {
  const queryClient = useQueryClient();

  return useMutation<ScheduleData, Error, { id: string; data: UpdateScheduleRequest }>({
    mutationFn: async ({ id, data }) => {
      const response = await api.put<ScheduleResponse>(`${BASE_URL}/${id}`, data);
      if (!response.data.data) {
        throw new Error(response.data.message || "Failed to update schedule");
      }
      return response.data.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: [...QUERY_KEY, variables.id] });
    },
    onError: (error: any) => {
      console.error("Failed to update schedule:", error);
      // Extract error message from response
      const errorMessage = 
        error.response?.data?.message || 
        error.message || 
        "Failed to update schedule";
      throw new Error(errorMessage);
    },
  });
}

// Delete schedule
export function useDeleteSchedule() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: async (id) => {
      await api.delete(`${BASE_URL}/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
    onError: (error: any) => {
      console.error("Failed to delete schedule:", error);
      // Extract error message from response
      const errorMessage = 
        error.response?.data?.message || 
        error.message || 
        "Failed to delete schedule";
      throw new Error(errorMessage);
    },
  });
}

// Toggle schedule status
export function useToggleScheduleStatus() {
  const queryClient = useQueryClient();

  return useMutation<ScheduleData, Error, string>({
    mutationFn: async (id) => {
      const { data } = await api.patch<ScheduleResponse>(`${BASE_URL}/${id}/toggle-status`);
      if (!data.data) {
        throw new Error(data.message || "Failed to toggle schedule status");
      }
      return data.data;
    },
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: [...QUERY_KEY, id] });
    },
    onError: (error: any) => {
      console.error("Failed to toggle schedule status:", error);
      // Extract error message from response
      const errorMessage = 
        error.response?.data?.message || 
        error.message || 
        "Failed to toggle schedule status";
      throw new Error(errorMessage);
    },
  });
}

// Get paginated schedules
export function useSchedulesPaginated(params?: PaginationParams) {
  return usePaginatedQuery({
    endpoint: BASE_URL,
    queryKey: QUERY_KEY,
    params,
  });
}