"use client";

import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";

export interface ProgramAdmin {
  id: string;
  username: string;
  email: string;
  firstName?: string;
  lastName?: string;
  role: string;
  facultyId?: string;
}

export function useProgramAdminsByCurriculum(curriculumId?: string) {
  return useQuery<ProgramAdmin[]>({
    queryKey: ["program-admins", "curriculum", curriculumId],
    queryFn: async () => {
      if (!curriculumId) throw new Error("Curriculum ID is required");
      const response = await api.get(`/users/program-admins/by-curriculum/${curriculumId}`);
      return response.data?.data || response.data || [];
    },
    enabled: !!curriculumId,
  });
}