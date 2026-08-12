"use client";

import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import { ScheduleView } from "@/lib/types/schedule";

export type EntityType = "faculty" | "room" | "section";

interface UseScheduleViewParams {
  entityType: EntityType;
  entityId: string;
  semester?: string;
  academicYear?: string;
  enabled?: boolean;
}

export function useScheduleView({
  entityType,
  entityId,
  semester,
  academicYear,
  enabled = true
}: UseScheduleViewParams) {
  return useQuery<ScheduleView>({
    // academicYear belongs in the key as well - without it, switching year reused the cached
    // response for the previous one.
    queryKey: ["schedule-view", entityType, entityId, semester, academicYear],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (semester) params.set("semester", semester);
      if (academicYear) params.set("academicYear", academicYear);
      const queryString = params.toString();

      const { data } = await api.get(
        `/schedules/view/${entityType}/${entityId}${queryString ? `?${queryString}` : ""}`
      );
      return data.data;
    },
    enabled: enabled && !!entityType && !!entityId,
    staleTime: 1000 * 60 * 5, // 5 minutes
    retry: 1,
    refetchOnWindowFocus: false,
  });
}

// Hook for searching schedules
export function useScheduleSearch(query: string, enabled = true) {
  return useQuery<any[]>({
    queryKey: ["schedule-search", query],
    queryFn: async () => {
      if (!query) return [];
      const { data } = await api.get(`/schedule/search?query=${encodeURIComponent(query)}`);
      return data.data || [];
    },
    enabled: enabled && !!query,
    staleTime: 1000 * 60 * 2, // 2 minutes
    retry: 1,
  });
}

// Hook for getting schedules by instructor
export function useSchedulesByInstructor(instructor: string, enabled = true) {
  return useQuery<any[]>({
    queryKey: ["schedules-by-instructor", instructor],
    queryFn: async () => {
      const { data } = await api.get(`/schedule/instructor/${encodeURIComponent(instructor)}`);
      return data.data || [];
    },
    enabled: enabled && !!instructor,
    staleTime: 1000 * 60 * 5,
    retry: 1,
  });
}

// Hook for getting schedules by room
export function useSchedulesByRoom(room: string, enabled = true) {
  return useQuery<any[]>({
    queryKey: ["schedules-by-room", room],
    queryFn: async () => {
      const { data } = await api.get(`/schedule/room/${encodeURIComponent(room)}`);
      return data.data || [];
    },
    enabled: enabled && !!room,
    staleTime: 1000 * 60 * 5,
    retry: 1,
  });
}

// Hook for getting schedules by day
export function useSchedulesByDay(day: string, enabled = true) {
  return useQuery<any[]>({
    queryKey: ["schedules-by-day", day],
    queryFn: async () => {
      const { data } = await api.get(`/schedule/day/${encodeURIComponent(day)}`);
      return data.data || [];
    },
    enabled: enabled && !!day,
    staleTime: 1000 * 60 * 5,
    retry: 1,
  });
}