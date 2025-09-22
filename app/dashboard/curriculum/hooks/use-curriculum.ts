"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { usePaginatedQuery } from "@/hooks/use-paginated-query";
import { PaginationParams } from "@/lib/types/pagination";
import type { CurriculumData, CurriculumFormData } from "../data/schema";
import type { CourseData } from "../../courses/data/schema";
import api from "@/lib/api";

const BASE_URL = "/curriculum"; // Points to Next.js API route
const QUERY_KEY = ["curriculum"];

export function useCurriculum() {
  return useQuery<CurriculumData[]>({
    queryKey: QUERY_KEY,
    queryFn: async () => {
      // Fetch all curriculums with a large page size
      const response = await api.get(`${BASE_URL}?size=500`);
      const data = response.data;

      // Handle Spring Boot paginated response structure
      if (data && data.data && Array.isArray(data.data.content)) {
        return data.data.content.map((curriculum: any) => ({
          ...curriculum,
          status: curriculum.status?.toUpperCase() || "INACTIVE",
        }));
      }

      // Handle direct array response
      if (Array.isArray(data)) {
        return data.map((curriculum: any) => ({
          ...curriculum,
          status: curriculum.status?.toUpperCase() || "INACTIVE",
        }));
      }

      return [];
    },
    staleTime: 1000 * 60 * 5,
    retry: 1,
  });
}

export function useCreateCurriculum() {
  const queryClient = useQueryClient();
  return useMutation<CurriculumData, Error, CurriculumFormData>({
    mutationFn: async (curriculumData) => {
      const response = await api.post(BASE_URL, {
        ...curriculumData,
        program: { id: curriculumData.programId },
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
    onError: (error: any) => {
      console.error("Failed to create curriculum:", error);
      // Extract error message from response
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Failed to create curriculum";
      throw new Error(errorMessage);
    },
  });
}

export function useUpdateCurriculum() {
  const queryClient = useQueryClient();
  return useMutation<
    CurriculumData,
    Error,
    { id: string; data: CurriculumFormData }
  >({
    mutationFn: async ({ id, data }) => {
      const response = await api.put(`${BASE_URL}/${id}`, {
        ...data,
        program: { id: data.programId },
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
    onError: (error: any) => {
      console.error("Failed to update curriculum:", error);
      // Extract error message from response
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Failed to update curriculum";
      throw new Error(errorMessage);
    },
  });
}

export function useDeleteCurriculum() {
  const queryClient = useQueryClient();
  return useMutation<void, Error, string>({
    mutationFn: async (id: string) => {
      await api.delete(`${BASE_URL}/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
    onError: (error: any) => {
      console.error("Failed to delete curriculum:", error);
      // Extract error message from response
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Failed to delete curriculum";
      throw new Error(errorMessage);
    },
  });
}

export function useToggleCurriculumStatus() {
  const queryClient = useQueryClient();
  return useMutation<CurriculumData, Error, string>({
    mutationFn: async (id: string) => {
      const response = await api.patch(`${BASE_URL}/${id}/toggle-status`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
    onError: (error: any) => {
      console.error("Failed to toggle curriculum status:", error);
      // Extract error message from response
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Failed to toggle curriculum status";
      throw new Error(errorMessage);
    },
  });
}

// Get paginated curriculum
export function useCurriculumPaginated(params?: PaginationParams) {
  return usePaginatedQuery({
    endpoint: BASE_URL,
    queryKey: QUERY_KEY,
    params,
    transformData: (curriculum: any) => ({
      ...curriculum,
      status: curriculum.status?.toUpperCase() || "INACTIVE",
    }),
  });
}

// Get courses for a specific curriculum
export function useCurriculumCourses(curriculumId: string) {
  return useQuery<CourseData[]>({
    queryKey: [...QUERY_KEY, curriculumId, "courses"],
    queryFn: async () => {
      if (!curriculumId) return [];
      
      const response = await api.get(`${BASE_URL}/${curriculumId}/courses`);
      const data = response.data;
      
      // Handle the response structure
      if (data && data.data) {
        return data.data;
      }
      
      return data || [];
    },
    enabled: !!curriculumId,
    staleTime: 1000 * 60 * 5,
    retry: 1,
  });
}
