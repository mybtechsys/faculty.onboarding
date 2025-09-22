"use client";

import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";

const BASE_URL = "/program-administrator/subjects";
const QUERY_KEY = ["program-admin-subjects"];

interface SubjectFilters {
  curriculumId?: string;
  yearLevel?: string;
  semester?: string;
}

export function useProgramAdminSubjects(filters: SubjectFilters) {
  return useQuery({
    queryKey: [...QUERY_KEY, filters],
    queryFn: async () => {
      const params = new URLSearchParams();

      if (filters.curriculumId) {
        params.append("curriculumId", filters.curriculumId);
      }
      if (filters.yearLevel) {
        params.append("yearLevel", filters.yearLevel);
      }
      if (filters.semester) {
        params.append("semester", filters.semester);
      }

      const response = await api.get(`${BASE_URL}?${params.toString()}`);
      return response.data?.data || response.data || [];
    },
    enabled: !!filters.curriculumId && filters.curriculumId !== "all",
  });
}