import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import type { ScheduleContextType, ScheduleViewDto } from "../types";
import type { Schedule } from "@/lib/types";

interface UseScheduleDataParams {
  type: ScheduleContextType;
  entityId?: string;
  filters?: Record<string, any>;
  semester?: string;
}

export function useScheduleData({
  type,
  entityId,
  filters,
  semester,
}: UseScheduleDataParams) {
  // For entity-specific views, use the unified view endpoint
  if (type !== 'main' && entityId) {
    return useQuery({
      queryKey: ['/api/schedules/view', type, entityId, semester],
      queryFn: async () => {
        const params = new URLSearchParams();
        if (semester) params.set('semester', semester);
        
        const response = await axios.get(
          `/api/schedules/view/${type}/${entityId}${params.toString() ? `?${params}` : ''}`
        );
        // The backend wraps the response in ApiResponse with data field
        return response.data.data as ScheduleViewDto;
      },
      enabled: !!entityId,
    });
  }

  // For main schedule view, use the regular endpoint with filters
  return useQuery({
    queryKey: ['/api/schedules', filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      
      // Add filters to params
      if (filters) {
        Object.entries(filters).forEach(([key, value]) => {
          if (value !== undefined && value !== null && value !== '') {
            params.set(key, String(value));
          }
        });
      }
      
      const response = await axios.get(
        `/api/schedule${params.toString() ? `?${params}` : ''}`
      );
      return response.data.data as Schedule[];
    },
  });
}