"use client";

import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import type { FacultyLoadData } from "@/lib/types/entities";

const BASE_URL = "/faculty";

/**
 * Faculty load is per term (academic year + semester). Omitting the term makes the backend total
 * every schedule the faculty has ever had, which is almost never what a screen wants - pass both.
 */
export function useFacultyLoad(
  facultyId: string,
  academicYear?: string,
  semester?: string
) {
  return useQuery<FacultyLoadData>({
    queryKey: ["faculty", facultyId, "load", academicYear, semester],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (academicYear) params.set("academicYear", academicYear);
      if (semester) params.set("semester", semester);
      const queryString = params.toString();

      const response = await api.get(
        `${BASE_URL}/${facultyId}/load${queryString ? `?${queryString}` : ""}`
      );
      return response.data.data;
    },
    enabled: !!facultyId,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}