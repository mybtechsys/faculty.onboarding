"use client";

import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";

const REPORTS_BASE_URL = "/reports";

export function useKPIData() {
  return useQuery({
    queryKey: ["reports", "kpi"],
    queryFn: async () => {
      const response = await api.get(`${REPORTS_BASE_URL}/kpi`);
      return response.data?.data || response.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useFacultyDistribution() {
  return useQuery({
    queryKey: ["reports", "faculty-distribution"],
    queryFn: async () => {
      const response = await api.get(`${REPORTS_BASE_URL}/faculty-distribution`);
      return response.data?.data || response.data;
    },
    staleTime: 5 * 60 * 1000,
  });
}

export function useCourseAnalytics() {
  return useQuery({
    queryKey: ["reports", "course-analytics"],
    queryFn: async () => {
      const response = await api.get(`${REPORTS_BASE_URL}/course-analytics`);
      return response.data?.data || response.data;
    },
    staleTime: 5 * 60 * 1000,
  });
}

export function useScheduleAnalytics() {
  return useQuery({
    queryKey: ["reports", "schedule-analytics"],
    queryFn: async () => {
      const response = await api.get(`${REPORTS_BASE_URL}/schedule-analytics`);
      return response.data?.data || response.data;
    },
    staleTime: 5 * 60 * 1000,
  });
}