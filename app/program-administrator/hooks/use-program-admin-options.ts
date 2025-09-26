"use client";

import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import { useAuthStore } from "@/lib/store/auth-store";

interface CurriculumOption {
  id: string;
  name: string;
  programName: string;
  programShortName: string;
  instituteId: string;
  instituteShortName: string;
  instituteName: string;
  effectivity: string;
}

interface FacultyOption {
  value: string;  // For dropdown compatibility
  label: string;  // For dropdown display
  id?: string;    // Original ID (optional for backward compat)
  name: string;
  employeeNumber?: string;  // Employee number
  type?: string;  // Faculty type (FULL_TIME, PART_TIME)
  accountType?: string;  // Legacy field
  currentLoadUnits: number;
  maxRegularUnits: number;
  isOverloaded: boolean;
  overloadUnits: number;
  availableUnits?: number;
  instituteId?: string;
  instituteName?: string;
  instituteShortName?: string;
}

// Hook to fetch curriculums for Program Admin
export function useProgramAdminCurriculums(enabled = true) {
  const { user } = useAuthStore();

  return useQuery<CurriculumOption[]>({
    queryKey: ["program-admin-curriculums", user?.instituteId],
    enabled: enabled && !!user,
    queryFn: async () => {
      const response = await api.get(
        "/program-administrator/options/curriculums"
      );
      const data = response.data;

      // Handle the API response structure
      if (data?.data) {
        return data.data;
      }
      if (Array.isArray(data)) {
        return data;
      }
      return [];
    },
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
  });
}

// Hook to fetch faculty for Program Admin
export function useProgramAdminFaculty(enabled = true) {
  const { user } = useAuthStore();

  return useQuery<FacultyOption[]>({
    queryKey: ["program-admin-faculty", user?.instituteId],
    enabled: enabled && !!user,
    queryFn: async () => {
      const response = await api.get("/program-administrator/options/faculty");
      console.log("Program Admin Faculty response:", response);
      const data = response.data;

      // Handle the API response structure and add load information
      let facultyList = [];
      if (data?.data) {
        facultyList = data.data;
      } else if (Array.isArray(data)) {
        facultyList = data;
      }

      // Format faculty options with load information
      return facultyList.map((faculty: any) => {
        const currentLoad = faculty.currentLoadUnits || 0;
        const maxLoad = faculty.maxRegularUnits || (faculty.type === 'PART_TIME' ? 12 : 24);
        const availableUnits = maxLoad - currentLoad;
        const isOverloaded = currentLoad > maxLoad;
        const overloadUnits = isOverloaded ? currentLoad - maxLoad : 0;

        let loadInfo = '';
        if (availableUnits > 0) {
          loadInfo = `${availableUnits} units available`;
        } else if (isOverloaded) {
          loadInfo = `Overloaded by ${overloadUnits} units`;
        } else {
          loadInfo = 'At capacity';
        }

        return {
          value: faculty.id,
          label: `${faculty.name} (${loadInfo})`,
          name: faculty.name,
          type: faculty.type,
          currentLoadUnits: currentLoad,
          maxRegularUnits: maxLoad,
          isOverloaded: isOverloaded,
          overloadUnits: overloadUnits,
          availableUnits: availableUnits
        };
      });
    },
    staleTime: 1000 * 10, // Cache for 10 seconds to show updated load frequently
  });
}

// Hook to fetch rooms for Program Admin (if needed)
export function useProgramAdminRooms(enabled = true) {
  const { user } = useAuthStore();

  return useQuery({
    queryKey: ["program-admin-rooms", user?.instituteId],
    enabled: enabled && !!user,
    queryFn: async () => {
      const response = await api.get("/program-administrator/options/rooms");
      const data = response.data;

      // Handle the API response structure
      if (data?.data) {
        return data.data;
      }
      if (Array.isArray(data)) {
        return data;
      }
      return [];
    },
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
  });
}

// Hook to fetch courses for Program Admin (if needed)
export function useProgramAdminCourses(enabled = true) {
  const { user } = useAuthStore();

  return useQuery({
    queryKey: ["program-admin-courses", user?.instituteId],
    enabled: enabled && !!user,
    queryFn: async () => {
      const response = await api.get("/program-administrator/options/courses");
      const data = response.data;

      // Handle the API response structure
      if (data?.data) {
        return data.data;
      }
      if (Array.isArray(data)) {
        return data;
      }
      return [];
    },
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
  });
}

// Hook to fetch subjects for a specific course
export function useProgramAdminSubjects(
  curriculumId?: string,
  semester?: string,
  yearLevel?: string,
  enabled = true
) {
  return useQuery({
    queryKey: ["program-admin-subjects", curriculumId, semester, yearLevel],
    enabled: enabled && !!curriculumId && !!semester && !!yearLevel,
    queryFn: async () => {
      if (!curriculumId || !semester || !yearLevel) return [];

      const params = new URLSearchParams({
        curriculumId,
        semester,
        yearLevel,
      });

      const response = await api.get(
        `/program-administrator/options/subjects?${params}`
      );
      const data = response.data;

      // Handle the API response structure
      if (data?.data) {
        return data.data;
      }
      if (Array.isArray(data)) {
        return data;
      }
      return [];
    },
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
  });
}
