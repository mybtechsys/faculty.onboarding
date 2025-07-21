"use client";

import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import type { FacultyLoadData } from "@/lib/types/entities";

const BASE_URL = "/faculty";

export function useFacultyLoad(facultyId: string) {
  return useQuery<FacultyLoadData>({
    queryKey: ["faculty", facultyId, "load"],
    queryFn: async () => {
      const response = await api.get(`${BASE_URL}/${facultyId}/load`);
      return response.data.data;
    },
    enabled: !!facultyId,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}