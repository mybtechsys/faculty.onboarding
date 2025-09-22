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

// Get all schedules with optional filters
export function useSchedules(filters?: Record<string, any>, options?: { enabled?: boolean }) {
  return useQuery<ScheduleData[]>({
    queryKey: [...QUERY_KEY, filters],
    queryFn: async () => {
      try {
        // Build query params from filters
        const params = new URLSearchParams();
        if (filters) {
          Object.entries(filters).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '' && value !== 'all') {
              // Map frontend filter keys to backend expected keys
              const backendKey = key === 'scheduleStatus' ? 'status' : key;
              params.append(backendKey, value.toString());
            }
          });
        }
        
        const url = params.toString() ? `${BASE_URL}?${params}` : BASE_URL;
        
        console.log("=== SCHEDULE FILTERS DEBUG ===");
        console.log("Original filters:", filters);
        console.log("Mapped params:", Object.fromEntries(params.entries()));
        console.log("Query string:", params.toString());
        console.log("Final URL:", url);
        console.log("===============================");
        const response = await api.get(url);
        const data = response.data;
        
        // Debug logging
        console.log("API Response URL:", url);
        console.log("API Response Structure:", {
          hasData: !!data,
          hasDataData: !!(data && data.data),
          hasDataContent: !!(data && data.data && data.data.content),
          isDataArray: Array.isArray(data),
          isDataDataArray: Array.isArray(data?.data),
          fullResponse: data
        });
        
        // Import helper function
        const { getTimeSlotFromRawTime } = await import('../utils/time-slot-helper');
        
        // Helper function to enrich schedule with time slot data
        const enrichScheduleWithTimeSlots = (schedule: any) => {
          // If timeSlotFrom and timeSlotTo are already present in correct format, keep them
          if (schedule.timeSlotFrom && schedule.timeSlotTo && schedule.timeSlotFrom.includes(' - ')) {
            return {
              ...schedule,
              scheduleStatus: schedule.scheduleStatus || schedule.status
            };
          }
          
          // Otherwise, calculate them from timeFrom and timeTo
          // This handles both missing timeSlots and incorrect format (e.g., "08:00 AM" instead of "08:00 - 08:30 AM")
          if (schedule.timeFrom && schedule.timeTo) {
            const { fromSlot, toSlot } = getTimeSlotFromRawTime(
              schedule.timeFrom.substring(0, 5),
              schedule.timeTo.substring(0, 5)
            );
            return {
              ...schedule,
              scheduleStatus: schedule.scheduleStatus || schedule.status,
              timeSlotFrom: fromSlot,
              timeSlotTo: toSlot,
              // Keep original API values for reference
              _apiTimeSlotFrom: schedule.timeSlotFrom,
              _apiTimeSlotTo: schedule.timeSlotTo
            };
          }
          
          // Return as-is if no time data
          return {
            ...schedule,
            scheduleStatus: schedule.scheduleStatus || schedule.status
          };
        };
        
        // Handle wrapped response with data.content property (Spring Boot Page)
        if (data && data.data && Array.isArray(data.data.content)) {
          const schedules = data.data.content.map(enrichScheduleWithTimeSlots);
          console.log("Processed schedules (paginated):", schedules);
          return schedules;
        }
        // Handle direct array response
        if (Array.isArray(data)) {
          return data.map(enrichScheduleWithTimeSlots);
        }
        // Handle wrapped response with data property
        if (data && Array.isArray(data.data)) {
          return data.data.map(enrichScheduleWithTimeSlots);
        }
        // Handle wrapped response with content property
        if (data && Array.isArray(data.content)) {
          return data.content.map(enrichScheduleWithTimeSlots);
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
    enabled: options?.enabled !== false,
  });
}

// Simple test hook without filters for debugging
export function useSchedulesSimple() {
  return useQuery<ScheduleData[]>({
    queryKey: ["schedules", "simple"],
    queryFn: async () => {
      console.log("Simple fetch - no filters");
      const response = await api.get(BASE_URL);
      console.log("Simple fetch response:", response.data);
      
      const data = response.data;
      if (data && data.data && Array.isArray(data.data.content)) {
        return data.data.content;
      }
      if (data && Array.isArray(data.data)) {
        return data.data;
      }
      return [];
    },
    staleTime: 0, // No caching for debugging
    retry: 1,
  });
}

// Get single schedule
export function useSchedule(id: string, options?: { enabled?: boolean }) {
  return useQuery<ScheduleData>({
    queryKey: [...QUERY_KEY, id],
    queryFn: async () => {
      const { data } = await api.get<ScheduleResponse>(`${BASE_URL}/${id}`);
      if (!data.data) {
        throw new Error("Schedule not found");
      }
      
      const schedule = data.data;
      
      // Enrich with time slots if not present or in wrong format
      if (!schedule.timeSlotFrom || !schedule.timeSlotTo || !schedule.timeSlotFrom.includes(' - ')) {
        if (schedule.timeFrom && schedule.timeTo) {
          const { getTimeSlotFromRawTime } = await import('../utils/time-slot-helper');
          const { fromSlot, toSlot } = getTimeSlotFromRawTime(
            schedule.timeFrom.substring(0, 5),
            schedule.timeTo.substring(0, 5)
          );
          return {
            ...schedule,
            timeSlotFrom: fromSlot,
            timeSlotTo: toSlot,
            // Keep original API values for reference
            _apiTimeSlotFrom: schedule.timeSlotFrom,
            _apiTimeSlotTo: schedule.timeSlotTo
          };
        }
      }
      
      return schedule;
    },
    enabled: !!id && options?.enabled !== false,
    staleTime: 1000 * 60 * 5,
    retry: 1,
    refetchOnWindowFocus: false,
    ...options,
  });
}

// Create schedule
export function useCreateSchedule() {
  const queryClient = useQueryClient();

  return useMutation<ScheduleData, Error, CreateScheduleRequest>({
    mutationFn: async (newSchedule) => {
      console.log("Creating schedule with data:", newSchedule);
      
      try {
        const response = await api.post<ScheduleResponse>(BASE_URL, newSchedule);
        console.log("Create schedule response:", response);
        
        const data = response.data;
        console.log("Response data:", data);
        
        // Handle different response structures
        if (data?.data) {
          console.log("Schedule created successfully:", data.data);
          return data.data;
        }
        
        // If response doesn't have expected structure, still check if it's successful
        if (response.status === 201 && data) {
          console.log("Schedule created with direct response:", data);
          return data as unknown as ScheduleData;
        }
        
        throw new Error(data?.message || "Failed to create schedule - invalid response");
      } catch (error: any) {
        console.error("Create schedule error:", error);
        console.error("Error response:", error.response);
        
        // Extract detailed error information
        const errorMessage = 
          error.response?.data?.message || 
          error.response?.data?.error || 
          error.message || 
          "Failed to create schedule";
          
        console.error("Throwing error:", errorMessage);
        throw new Error(errorMessage);
      }
    },
    onSuccess: (data, variables) => {
      console.log("Create schedule mutation success:", data);
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
      
      // Also invalidate faculty queries to refresh their load units
      queryClient.invalidateQueries({ queryKey: ["faculty"] });
      queryClient.invalidateQueries({ queryKey: ["options", "faculty"] });
      
      // Invalidate specific faculty if facultyId is provided
      if (variables.facultyId) {
        queryClient.invalidateQueries({ 
          queryKey: ["faculty", variables.facultyId] 
        });
      }
    },
    onError: (error: any) => {
      console.error("Create schedule mutation error:", error);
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
      
      // Also invalidate faculty queries to refresh their load units
      queryClient.invalidateQueries({ queryKey: ["faculty"] });
      
      // Invalidate specific faculty if facultyId is provided
      if (variables.data.facultyId) {
        queryClient.invalidateQueries({ 
          queryKey: ["faculty", variables.data.facultyId] 
        });
      }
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
      console.log("Deleting schedule with ID:", id);
      const response = await api.delete(`${BASE_URL}/${id}`);
      console.log("Delete response:", response);
      return response.data;
    },
    onMutate: async (deletedId) => {
      // Cancel any outgoing refetches so they don't overwrite our optimistic update
      await queryClient.cancelQueries({ queryKey: QUERY_KEY });
      
      // Remove the schedule from all cached queries immediately
      queryClient.setQueriesData({ queryKey: QUERY_KEY }, (old: any) => {
        if (!old) return old;
        
        // Handle array of schedules
        if (Array.isArray(old)) {
          return old.filter((schedule: ScheduleData) => schedule.id !== deletedId);
        }
        
        // Handle paginated response
        if (old.content && Array.isArray(old.content)) {
          return {
            ...old,
            content: old.content.filter((schedule: ScheduleData) => schedule.id !== deletedId),
            totalElements: old.totalElements ? old.totalElements - 1 : 0
          };
        }
        
        return old;
      });
      
      // Also cancel queries for the specific schedule
      await queryClient.cancelQueries({ queryKey: [...QUERY_KEY, deletedId] });
      // Remove the specific schedule from cache
      queryClient.removeQueries({ queryKey: [...QUERY_KEY, deletedId] });
    },
    onSuccess: (_, id) => {
      console.log("Delete successful for ID:", id);
      // Invalidate to ensure fresh data from server
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });

      // Also invalidate faculty queries to refresh their load units
      queryClient.invalidateQueries({ queryKey: ["faculty"] });
      queryClient.invalidateQueries({ queryKey: ["options", "faculty"] });

      // CRITICAL: Invalidate forwarded subjects to refresh inbox when schedule is deleted
      // This ensures that forwarded subjects with status set back to PENDING appear in inbox
      queryClient.invalidateQueries({ queryKey: ["forwarded-subjects"] });

      // Note: For delete, we invalidate all faculty since we don't have the facultyId here
      // The optimistic update in onMutate should handle immediate UI updates
    },
    onError: (error: any, deletedId) => {
      console.error("Failed to delete schedule:", error);
      console.error("Error response:", error.response);
      // Revert the optimistic update by invalidating the queries
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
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
    onSuccess: (data, id) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: [...QUERY_KEY, id] });
      
      // Also invalidate faculty queries to refresh their load units
      queryClient.invalidateQueries({ queryKey: ["faculty"] });
      
      // Invalidate specific faculty if available in the response data
      if (data.facultyId) {
        queryClient.invalidateQueries({ 
          queryKey: ["faculty", data.facultyId] 
        });
      }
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