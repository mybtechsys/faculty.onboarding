"use client";

import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";

interface UseScheduleOptionsReturn {
  faculties: Array<{ id: string; name: string; accountType: string }>;
  rooms: Array<{ id: string; name: string; capacity: number }>;
  courses: Array<{ id: string; name: string; code: string; curriculumId: string }>;
  curriculums: Array<{ id: string; name: string; code: string }>;
  isLoading: boolean;
}

export function useScheduleOptions(): UseScheduleOptionsReturn {
  // Fetch faculties (all account types)
  const { data: faculties = [], isLoading: facultiesLoading } = useQuery({
    queryKey: ["faculties", "all-types"],
    queryFn: async () => {
      const { data } = await api.get("/faculty?size=100");
      // Handle paginated response
      if (data && data.data && Array.isArray(data.data.content)) {
        return data.data.content.map((faculty: any) => ({
          id: faculty.id,
          name: `${faculty.firstName} ${faculty.lastName}`,
          accountType: faculty.accountType,
        }));
      }
      // Handle direct array response
      if (data && Array.isArray(data.data)) {
        return data.data.map((faculty: any) => ({
          id: faculty.id,
          name: `${faculty.firstName} ${faculty.lastName}`,
          accountType: faculty.accountType,
        }));
      }
      return [];
    },
    staleTime: 1000 * 60 * 10, // 10 minutes
  });

  // Fetch rooms
  const { data: rooms = [], isLoading: roomsLoading } = useQuery({
    queryKey: ["rooms"],
    queryFn: async () => {
      const { data } = await api.get("/rooms?size=100");
      // Handle paginated response
      if (data && data.data && Array.isArray(data.data.content)) {
        return data.data.content.map((room: any) => ({
          id: room.id,
          name: room.roomNumber || room.name,
          capacity: room.capacity || 0,
        }));
      }
      // Handle direct array response
      if (data && Array.isArray(data.data)) {
        return data.data.map((room: any) => ({
          id: room.id,
          name: room.roomNumber || room.name,
          capacity: room.capacity || 0,
        }));
      }
      return [];
    },
    staleTime: 1000 * 60 * 10,
  });

  // Fetch courses
  const { data: courses = [], isLoading: coursesLoading } = useQuery({
    queryKey: ["courses"],
    queryFn: async () => {
      const { data } = await api.get("/courses?size=100");
      // Handle paginated response
      if (data && data.data && Array.isArray(data.data.content)) {
        return data.data.content.map((course: any) => ({
          id: course.id,
          name: course.name,
          code: course.code,
          curriculumId: course.curriculumId,
        }));
      }
      // Handle direct array response
      if (data && Array.isArray(data.data)) {
        return data.data.map((course: any) => ({
          id: course.id,
          name: course.name,
          code: course.code,
          curriculumId: course.curriculumId,
        }));
      }
      return [];
    },
    staleTime: 1000 * 60 * 10,
  });

  // Fetch curriculums
  const { data: curriculums = [], isLoading: curriculumsLoading } = useQuery({
    queryKey: ["curriculums"],
    queryFn: async () => {
      const { data } = await api.get("/curriculum?size=100");
      // Handle paginated response
      if (data && data.data && Array.isArray(data.data.content)) {
        return data.data.content.map((curriculum: any) => ({
          id: curriculum.id,
          name: curriculum.program?.name || curriculum.name || `Curriculum ${curriculum.id}`,
          code: curriculum.effectivity || curriculum.code,
        }));
      }
      // Handle direct array response
      if (data && Array.isArray(data.data)) {
        return data.data.map((curriculum: any) => ({
          id: curriculum.id,
          name: curriculum.program?.name || curriculum.name || `Curriculum ${curriculum.id}`,
          code: curriculum.effectivity || curriculum.code,
        }));
      }
      return [];
    },
    staleTime: 1000 * 60 * 10,
  });

  return {
    faculties,
    rooms,
    courses,
    curriculums,
    isLoading: facultiesLoading || roomsLoading || coursesLoading || curriculumsLoading,
  };
}

// Individual hook exports for compatibility
export function useCurriculums() {
  return useQuery({
    queryKey: ["curriculums"],
    queryFn: async () => {
      const { data } = await api.get("/curriculum?size=100");
      // Handle paginated response
      if (data && data.data && Array.isArray(data.data.content)) {
        return data.data.content.map((curriculum: any) => ({
          id: curriculum.id,
          name: curriculum.program?.name || curriculum.name || `Curriculum ${curriculum.id}`,
          code: curriculum.effectivity || curriculum.code,
        }));
      }
      // Handle direct array response
      if (data && Array.isArray(data.data)) {
        return data.data.map((curriculum: any) => ({
          id: curriculum.id,
          name: curriculum.program?.name || curriculum.name || `Curriculum ${curriculum.id}`,
          code: curriculum.effectivity || curriculum.code,
        }));
      }
      return [];
    },
    staleTime: 1000 * 60 * 10,
  });
}

export function useCourses(curriculumId?: string) {
  return useQuery({
    queryKey: ["courses", curriculumId],
    queryFn: async () => {
      const endpoint = curriculumId 
        ? `/courses?curriculumId=${curriculumId}&size=100`
        : "/courses?size=100";
      const { data } = await api.get(endpoint);
      
      // Handle paginated response
      if (data && data.data && Array.isArray(data.data.content)) {
        return data.data.content
          .filter((course: any) => !curriculumId || course.curriculumId === curriculumId)
          .map((course: any) => ({
            id: course.id,
            name: course.name,
            code: course.code,
            units: course.units,
            lec: course.lec,
            lab: course.lab,
            prep: course.prep,
            curriculumId: course.curriculumId,
          }));
      }
      // Handle direct array response
      if (data && Array.isArray(data.data)) {
        return data.data
          .filter((course: any) => !curriculumId || course.curriculumId === curriculumId)
          .map((course: any) => ({
            id: course.id,
            name: course.name,
            code: course.code,
            units: course.units,
            lec: course.lec,
            lab: course.lab,
            prep: course.prep,
            curriculumId: course.curriculumId,
          }));
      }
      return [];
    },
    enabled: !curriculumId || !!curriculumId,
    staleTime: 1000 * 60 * 10,
  });
}

export function useFaculty() {
  return useQuery({
    queryKey: ["faculties", "all-types"],
    queryFn: async () => {
      const { data } = await api.get("/faculty?size=100");
      // Handle paginated response
      if (data && data.data && Array.isArray(data.data.content)) {
        return data.data.content.map((faculty: any) => ({
          id: faculty.id,
          name: `${faculty.firstName} ${faculty.lastName}`,
          accountType: faculty.accountType,
        }));
      }
      // Handle direct array response
      if (data && Array.isArray(data.data)) {
        return data.data.map((faculty: any) => ({
          id: faculty.id,
          name: `${faculty.firstName} ${faculty.lastName}`,
          accountType: faculty.accountType,
        }));
      }
      return [];
    },
    staleTime: 1000 * 60 * 10,
  });
}

export function useRooms() {
  return useQuery({
    queryKey: ["rooms"],
    queryFn: async () => {
      const { data } = await api.get("/rooms?size=100");
      // Handle paginated response
      if (data && data.data && Array.isArray(data.data.content)) {
        return data.data.content.map((room: any) => ({
          id: room.id,
          name: room.roomNumber || room.name,
          capacity: room.capacity || 0,
        }));
      }
      // Handle direct array response
      if (data && Array.isArray(data.data)) {
        return data.data.map((room: any) => ({
          id: room.id,
          name: room.roomNumber || room.name,
          capacity: room.capacity || 0,
        }));
      }
      return [];
    },
    staleTime: 1000 * 60 * 10,
  });
}

export function useSections() {
  return useQuery({
    queryKey: ["sections"],
    queryFn: async () => {
      const { data } = await api.get("/sections?size=100");
      // Handle paginated response
      if (data && data.data && Array.isArray(data.data.content)) {
        return data.data.content.map((section: any) => ({
          id: section.id,
          name: section.name,
          code: section.code,
        }));
      }
      // Handle direct array response
      if (data && Array.isArray(data.data)) {
        return data.data.map((section: any) => ({
          id: section.id,
          name: section.name,
          code: section.code,
        }));
      }
      return [];
    },
    staleTime: 1000 * 60 * 10,
  });
}