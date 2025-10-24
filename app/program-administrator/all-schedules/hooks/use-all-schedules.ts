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

interface AllSchedulesFilters extends PaginationParams {
  search?: string;
  academicYear?: string[];
  section?: string[];
  room?: string[];
}

export function useAllSchedulesPaginated(params?: AllSchedulesFilters) {
  return useQuery({
    queryKey: [...QUERY_KEY, params],
    queryFn: async () => {
      const queryParams = new URLSearchParams();

      if (params?.search) queryParams.append("search", params.search);
      if (params?.page !== undefined) queryParams.append("page", params.page.toString());
      if (params?.size) queryParams.append("size", params.size.toString());
      if (params?.sortBy) queryParams.append("sort", `${params.sortBy},${params.sortDirection || "DESC"}`);

      // Add array filters
      if (params?.academicYear?.length) {
        params.academicYear.forEach(year => queryParams.append("academicYear", year));
      }
      if (params?.section?.length) {
        params.section.forEach(id => queryParams.append("sectionId", id));
      }
      if (params?.room?.length) {
        params.room.forEach(id => queryParams.append("roomId", id));
      }

      const response = await api.get(`${ALL_SCHEDULES_URL}?${queryParams.toString()}`);
      return response.data?.data || response.data;
    },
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

      // Handle both response formats: response.data.content OR response.data.data.content
      const schedules = response.data?.content || response.data?.data?.content || [];

      // Extract unique curriculums
      const curriculumMap = new Map();
      const academicYears = new Set<string>();
      const semesters = new Set<string>();
      const sections = new Map();
      const rooms = new Map();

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

        // Collect unique rooms
        if (schedule.roomId && schedule.roomName) {
          rooms.set(schedule.roomId, schedule.roomName);
        }
      });

      const metadata = {
        curriculums: Array.from(curriculumMap, ([id, name]) => ({ id, name })),
        academicYears: Array.from(academicYears).sort().reverse(),
        semesters: Array.from(semesters),
        sections: Array.from(sections, ([id, name]) => ({ id, name })),
        rooms: Array.from(rooms, ([id, name]) => ({ id, name })),
      };

      return metadata;
    },
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });
}