"use client";

import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import api from "@/lib/api";

interface SubjectScheduleData {
  subject: {
    id: string;
    code: string;
    name: string;
    description?: string;
    yearLevel?: string;
    semester?: string;
    units?: number;
    lec?: number;
    lab?: number;
    prep?: number;
    status: string;
    curriculumName?: string;
  };
  schedules: Array<{
    id: string;
    day?: string;
    startTime?: string;
    endTime?: string;
    status: string;
    isLecture?: boolean;
    isLaboratory?: boolean;
    section?: {
      id: string;
      name: string;
    };
    room?: {
      id: string;
      roomNumber: string;
      location?: string;
    };
    faculty?: {
      id: string;
      name: string;
      firstName?: string;
      lastName?: string;
    };
  }>;
}

// Hook to search for subject and get its schedules
export function useSearchSubjectSchedules(
  subjectCode: string | null
) {
  const isEnabled = Boolean(subjectCode);

  return useQuery<SubjectScheduleData | null, Error>({
    queryKey: ["subject-schedules", subjectCode],
    queryFn: async () => {
      if (!subjectCode) {
        return null;
      }

      try {
        console.log('[Hook] Searching for subject:', subjectCode);

        // Use the new program-admin subject search endpoint
        const response = await api.get(`/program-administrator/subject-search?code=${subjectCode}`);

        console.log('[Hook] API Response:', response.data);

        const data = response.data?.data || response.data;

        // Return the data even if subject is minimal
        if (data) {
          return {
            subject: data.subject || { code: subjectCode, name: "Unknown" },
            schedules: data.schedules || []
          };
        }

        return null;
      } catch (error) {
        console.error("Error fetching subject schedules:", error);
        throw error;
      }
    },
    enabled: isEnabled,
    staleTime: 1000 * 60 * 5,
    retry: 1,
    refetchOnWindowFocus: false,
  });
}

// Hook to search subjects by code (for autocomplete)
export function useSearchSubjectsByCode(searchQuery: string) {
  return useQuery<Array<{
    id: string;
    code: string;
    name: string;
    curriculumId: string;
    curriculumName?: string;
  }>, Error>({
    queryKey: ["subjects-search", searchQuery],
    queryFn: async () => {
      if (!searchQuery || searchQuery.length < 2) {
        return [];
      }

      const response = await api.get("/subjects", {
        params: {
          search: searchQuery,
          size: 20,
        },
      });

      return response.data?.data?.content || [];
    },
    enabled: !!searchQuery && searchQuery.length >= 2,
    staleTime: 1000 * 60 * 5,
    retry: 1,
  });
}