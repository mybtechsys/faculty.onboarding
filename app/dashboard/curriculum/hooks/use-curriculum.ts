"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { usePaginatedQuery } from "@/hooks/use-paginated-query";
import { PaginationParams } from "@/lib/types/pagination";
import type { CurriculumData, CurriculumFormData } from "../data/schema";

const BASE_URL = "/api/curriculum"; // Points to Next.js API route
const QUERY_KEY = ["curriculum"];

export function useCurriculum() {
  return useQuery<CurriculumData[]>({
    queryKey: QUERY_KEY,
    queryFn: async () => {
      const response = await fetch(BASE_URL);
      if (!response.ok) throw new Error("Failed to fetch curriculum");
      const data = await response.json();

      // Handle Spring Boot paginated response structure
      if (data && data.data && Array.isArray(data.data.content)) {
        return data.data.content.map((curriculum: any) => ({
          ...curriculum,
          status: curriculum.status?.toLowerCase() || "inactive",
        }));
      }

      // Handle direct array response
      if (Array.isArray(data)) {
        return data.map((curriculum: any) => ({
          ...curriculum,
          status: curriculum.status?.toLowerCase() || "inactive",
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
      const response = await fetch(BASE_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...curriculumData,
          program: { id: curriculumData.programId },
        }),
      });
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || "Failed to create curriculum");
      }
      const result = await response.json();
      return result.data || result;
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
      const response = await fetch(`${BASE_URL}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          program: { id: data.programId },
        }),
      });
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || "Failed to update curriculum");
      }
      const result = await response.json();
      return result.data || result;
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
      const response = await fetch(`${BASE_URL}/${id}`, { method: "DELETE" });
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || "Failed to delete curriculum");
      }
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
      const response = await fetch(`${BASE_URL}/${id}/toggle-status`, {
        method: "PATCH",
      });
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.message || "Failed to toggle curriculum status"
        );
      }
      const result = await response.json();
      return result.data || result;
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
  });
}
