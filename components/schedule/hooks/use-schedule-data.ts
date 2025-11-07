import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import type { ScheduleContextType, ScheduleViewDto } from "../types";
import type { Schedule } from "@/lib/types";

interface UseScheduleDataParams {
  type: ScheduleContextType;
  entityId?: string;
  filters?: Record<string, any>;
  semester?: string;
  academicYear?: string;
}

export function useScheduleData({
  type,
  entityId,
  filters,
  semester,
  academicYear,
}: UseScheduleDataParams) {
  // Determine if we should use entity view or main view
  const isEntityView = type !== 'main' && !!entityId;

  // Always call useQuery, but configure it based on the view type
  return useQuery({
    queryKey: isEntityView
      ? ['/api/schedules/view', type, entityId, semester, academicYear]
      : ['/api/schedules', filters],
    queryFn: async () => {
      if (isEntityView) {
        // Entity-specific view
        const params = new URLSearchParams();
        if (semester) params.set('semester', semester);
        if (academicYear) params.set('academicYear', academicYear);

        const response = await axios.get(
          `/api/schedules/view/${type}/${entityId}${params.toString() ? `?${params}` : ''}`
        );
        // The backend wraps the response in ApiResponse with data field
        return response.data.data as ScheduleViewDto;
      } else {
        // Main schedule view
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
        
        // Transform regular schedules to view format
        const schedules = response.data?.data?.content || response.data?.content || [];
        return {
          schedules: schedules as Schedule[],
          metadata: {
            totalElements: response.data?.data?.totalElements || schedules.length,
            totalPages: response.data?.data?.totalPages || 1,
            pageNumber: response.data?.data?.pageNumber || 0,
            pageSize: response.data?.data?.pageSize || schedules.length,
          }
        } as ScheduleViewDto;
      }
    },
    enabled: isEntityView ? !!entityId : true,
  });
}