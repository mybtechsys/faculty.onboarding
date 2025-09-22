"use client";

import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";

interface SectionFilters {
  status?: string;
  academicYear?: string;
  semester?: string;
  yearLevel?: string;
}

export function useProgramAdminSections(filters?: SectionFilters) {
  const queryKey = ["program-admin-sections", filters];

  return useQuery({
    queryKey,
    queryFn: async () => {
      const params = new URLSearchParams();

      if (filters?.status) params.append("status", filters.status);
      if (filters?.academicYear) params.append("academicYear", filters.academicYear);
      if (filters?.semester) params.append("semester", filters.semester);
      if (filters?.yearLevel) params.append("yearLevel", filters.yearLevel);

      params.append("size", "100"); // Get all sections

      const response = await api.get(`/program-administrator/sections?${params.toString()}`);
      return response.data;
    },
    enabled: !!(filters?.academicYear && filters?.semester && filters?.yearLevel),
  });
}