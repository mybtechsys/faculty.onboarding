"use client";

import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import { ScheduleView } from "@/lib/types/schedule";

export type EntityType = "faculty" | "room" | "section";

interface UseScheduleViewParams {
  entityType: EntityType;
  entityId: string;
  semester?: string;
  enabled?: boolean;
}

export function useScheduleView({ 
  entityType, 
  entityId, 
  semester,
  enabled = true 
}: UseScheduleViewParams) {
  return useQuery<ScheduleView>({
    queryKey: ["schedule-view", entityType, entityId, semester],
    queryFn: async () => {
      const url = semester 
        ? `/schedules/view/${entityType}/${entityId}?semester=${encodeURIComponent(semester)}`
        : `/schedules/view/${entityType}/${entityId}`;
      
      const { data } = await api.get(url);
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