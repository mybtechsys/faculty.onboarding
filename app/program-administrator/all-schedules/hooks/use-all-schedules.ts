"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { toast } from "sonner";
import { usePaginatedQuery } from "@/hooks/use-paginated-query";
import { PaginationParams } from "@/lib/types/pagination";
import type { ScheduleData } from "@/app/dashboard/schedule/data/schema";

const BASE_URL = "/program-administrator/schedules";
const ALL_SCHEDULES_URL = "/program-administrator/all-schedules";
const QUERY_KEY = ["program-admin-all-schedules"];

export function useAllSchedulesPaginated(params?: PaginationParams) {
  return usePaginatedQuery<ScheduleData>({
    endpoint: ALL_SCHEDULES_URL,
    queryKey: QUERY_KEY,
    params,
  });
}

export function useAllSchedule(id?: string) {
  return useQuery({
    queryKey: [...QUERY_KEY, id],
    queryFn: async () => {
      const response = await api.get(`${BASE_URL}/${id}`);
      return response.data?.data || response.data;
    },
    enabled: !!id,
  });
}

export function useDeleteAllSchedule() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`${BASE_URL}/${id}`);
    },
    onSuccess: () => {
      // Invalidate all related queries
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ["paginated", ...QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: ["all-schedules"] });
      queryClient.invalidateQueries({ queryKey: ["paginated", "all-schedules"] });
      queryClient.invalidateQueries({ queryKey: ["program-admin-schedules"] });
      queryClient.invalidateQueries({ queryKey: ["paginated", "program-admin-schedules"] });
      toast.success("Schedule deleted successfully");
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || error.message || "Failed to delete schedule";
      toast.error(message);
    },
  });
}

export function useToggleAllScheduleStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.patch(`${BASE_URL}/${id}/toggle-status`);
    },
    onSuccess: () => {
      // Invalidate all related queries
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ["paginated", ...QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: ["all-schedules"] });
      queryClient.invalidateQueries({ queryKey: ["paginated", "all-schedules"] });
      queryClient.invalidateQueries({ queryKey: ["program-admin-schedules"] });
      queryClient.invalidateQueries({ queryKey: ["paginated", "program-admin-schedules"] });
      toast.success("Schedule status updated successfully");
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || error.message || "Failed to update status";
      toast.error(message);
    },
  });
}

// Helper function to extract unique curriculum metadata from schedules
export function useScheduleMetadata() {
  return useQuery({
    queryKey: [...QUERY_KEY, "metadata"],
    queryFn: async () => {
      // Fetch all schedules without pagination to get complete metadata
      const response = await api.get(`${ALL_SCHEDULES_URL}?size=1000`);
      const schedules = response.data?.data?.content || [];

      // Extract unique curriculums
      const curriculumMap = new Map();
      const academicYears = new Set<string>();
      const semesters = new Set<string>();
      const sections = new Map();

      schedules.forEach((schedule: any) => {
        // Collect unique curriculums
        if (schedule.curriculumId && schedule.curriculumName) {
          curriculumMap.set(schedule.curriculumId, schedule.curriculumName);
        }

        // Collect unique academic years
        if (schedule.academicYear) {
          academicYears.add(schedule.academicYear);
        }

        // Collect unique semesters
        if (schedule.semester) {
          semesters.add(schedule.semester);
        }

        // Collect unique sections
        if (schedule.sectionId && schedule.sectionName) {
          sections.set(schedule.sectionId, schedule.sectionName);
        }
      });

      return {
        curriculums: Array.from(curriculumMap, ([id, name]) => ({ id, name })),
        academicYears: Array.from(academicYears).sort().reverse(),
        semesters: Array.from(semesters),
        sections: Array.from(sections, ([id, name]) => ({ id, name })),
      };
    },
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });
}