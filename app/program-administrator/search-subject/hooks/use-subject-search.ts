"use client";

import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import type { Subject, Schedule } from "@/lib/types/entities";

const SUBJECT_BASE_URL = "/subjects";
const SCHEDULE_BASE_URL = "/schedule";

// Hook to search subjects by code or name with type filter
export function useSearchSubjects(searchTerm: string, searchType: "both" | "code" | "name" = "both", enabled = true) {
  return useQuery<Subject[]>({
    queryKey: ["subjects-search", searchTerm, searchType],
    queryFn: async () => {
      if (!searchTerm || searchTerm.trim() === "") return [];

      try {
        console.log(`Searching for subjects with term: ${searchTerm}, type: ${searchType}`);

        let response;

        if (searchType === "code") {
          // Use the dedicated search endpoint for exact code search
          response = await api.get(`${SUBJECT_BASE_URL}/search/by-code`, {
            params: { code: searchTerm }
          });
        } else if (searchType === "name") {
          // Use the dedicated name search endpoint - no client-side filtering needed
          response = await api.get(`${SUBJECT_BASE_URL}/search/by-name`, {
            params: { search: searchTerm }
          });
        } else {
          // For "both", use the general search endpoint
          const params: any = { search: searchTerm };
          response = await api.get(`${SUBJECT_BASE_URL}/all`, { params });
        }

        const data = response.data;

        if (data?.success && data.data) {
          console.log("Found subjects:", data.data);
          // Handle both array and single object responses
          return Array.isArray(data.data) ? data.data : [data.data];
        }

        console.log("No subjects found with search term:", searchTerm);
        return [];
      } catch (error: any) {
        if (error.response?.status === 404) {
          console.log("Subjects not found:", searchTerm);
          return [];
        }
        console.error("Error searching subjects:", error);
        throw error;
      }
    },
    enabled: enabled && !!searchTerm && searchTerm.trim() !== "",
    retry: 1,
    staleTime: 1000 * 60 * 5,
  });
}

// Hook to find subjects by code (returns a list)
export function useSubjectsByCode(code: string, enabled = true) {
  return useQuery<Subject[]>({
    queryKey: ["subjects", code],
    queryFn: async () => {
      if (!code || code.trim() === "") return [];

      try {
        console.log("Searching for subjects with code:", code);

        // Use the dedicated endpoint for finding subjects by code
        const response = await api.get(`${SUBJECT_BASE_URL}/by-code/${encodeURIComponent(code)}`);
        const data = response.data;

        if (data?.success && data.data) {
          console.log("Found subjects:", data.data);
          // Ensure it's always an array
          return Array.isArray(data.data) ? data.data : [data.data];
        }

        console.log("No subjects found with code:", code);
        return [];
      } catch (error: any) {
        if (error.response?.status === 404) {
          console.log("Subjects not found:", code);
          return [];
        }
        console.error("Error fetching subjects:", error);
        throw error;
      }
    },
    enabled: enabled && !!code && code.trim() !== "",
    retry: 1,
    staleTime: 1000 * 60 * 5,
  });
}

// Hook to fetch schedules by subject ID
export function useSchedulesBySubjectId(subjectId: string | undefined, enabled = true) {
  return useQuery<Schedule[]>({
    queryKey: ["schedules", subjectId],
    queryFn: async () => {
      if (!subjectId) return [];

      try {
        console.log("Fetching schedules for subject ID:", subjectId);

        // Fetch all schedules then filter by subject ID
        const response = await api.get(`${SCHEDULE_BASE_URL}?size=500`);
        const data = response.data;

        let allSchedules: Schedule[] = [];

        // Handle paginated response
        if (data?.data?.content && Array.isArray(data.data.content)) {
          allSchedules = data.data.content;
        }
        // Handle direct array response
        else if (Array.isArray(data?.data)) {
          allSchedules = data.data;
        }
        // Handle array response at root
        else if (Array.isArray(data)) {
          allSchedules = data;
        }

        // Filter by subject ID
        const filteredSchedules = allSchedules.filter((schedule: Schedule) => {
          return schedule.subjectId === subjectId;
        });

        console.log(`Found ${filteredSchedules.length} schedules for subject ID ${subjectId}`);
        return filteredSchedules;
      } catch (error) {
        console.error("Error fetching schedules:", error);
        throw error;
      }
    },
    enabled: enabled && !!subjectId,
    retry: 1,
    staleTime: 1000 * 60 * 5,
  });
}

// Hook to fetch schedules for multiple subjects
export function useSchedulesForMultipleSubjects(subjectIds: string[], enabled = true) {
  return useQuery<{ [subjectId: string]: Schedule[] }>({
    queryKey: ["schedules-multiple", subjectIds],
    queryFn: async () => {
      if (!subjectIds || subjectIds.length === 0) return {};

      try {
        console.log("Fetching schedules for subject IDs:", subjectIds);

        // Fetch all schedules once
        const response = await api.get(`${SCHEDULE_BASE_URL}?size=1000`);
        const data = response.data;

        let allSchedules: Schedule[] = [];

        // Handle paginated response
        if (data?.data?.content && Array.isArray(data.data.content)) {
          allSchedules = data.data.content;
        }
        // Handle direct array response
        else if (Array.isArray(data?.data)) {
          allSchedules = data.data;
        }
        // Handle array response at root
        else if (Array.isArray(data)) {
          allSchedules = data;
        }

        // Group schedules by subject ID
        const schedulesBySubject: { [subjectId: string]: Schedule[] } = {};

        subjectIds.forEach(subjectId => {
          schedulesBySubject[subjectId] = allSchedules.filter((schedule: Schedule) => {
            return schedule.subjectId === subjectId;
          });
        });

        console.log("Schedules grouped by subject:", schedulesBySubject);
        return schedulesBySubject;
      } catch (error) {
        console.error("Error fetching schedules:", error);
        throw error;
      }
    },
    enabled: enabled && subjectIds.length > 0,
    retry: 1,
    staleTime: 1000 * 60 * 5,
  });
}

// Combined hook for searching by code or name
export function useSubjectSearchWithSchedules(searchTerm: string, searchType: "both" | "code" | "name" = "both", enabled = true) {
  const subjectsQuery = useSearchSubjects(searchTerm, searchType, enabled);

  // Get all subject IDs
  const subjectIds = subjectsQuery.data?.map(s => s.id) || [];

  // Fetch schedules for all subjects
  const schedulesQuery = useSchedulesForMultipleSubjects(
    subjectIds,
    enabled && subjectIds.length > 0
  );

  return {
    data: {
      subjects: subjectsQuery.data || [],
      schedulesBySubject: schedulesQuery.data || {},
      // Backward compatibility
      subject: subjectsQuery.data?.[0] || null,
      schedules: schedulesQuery.data?.[subjectIds[0]] || []
    },
    isLoading: subjectsQuery.isLoading || schedulesQuery.isLoading,
    error: subjectsQuery.error || schedulesQuery.error,
    refetch: () => {
      subjectsQuery.refetch();
      schedulesQuery.refetch();
    }
  };
}

// Combined hook (legacy - only searches by code)
export function useSubjectWithSchedules(code: string, enabled = true) {
  const subjectsQuery = useSubjectsByCode(code, enabled);

  // Get all subject IDs
  const subjectIds = subjectsQuery.data?.map(s => s.id) || [];

  // Fetch schedules for all subjects
  const schedulesQuery = useSchedulesForMultipleSubjects(
    subjectIds,
    enabled && subjectIds.length > 0
  );

  return {
    data: {
      subjects: subjectsQuery.data || [],
      schedulesBySubject: schedulesQuery.data || {},
      // Backward compatibility
      subject: subjectsQuery.data?.[0] || null,
      schedules: schedulesQuery.data?.[subjectIds[0]] || []
    },
    isLoading: subjectsQuery.isLoading || schedulesQuery.isLoading,
    error: subjectsQuery.error || schedulesQuery.error,
    refetch: () => {
      subjectsQuery.refetch();
      schedulesQuery.refetch();
    }
  };
}

