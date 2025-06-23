"use client";

import api from "@/lib/api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { usePaginatedQuery } from "@/hooks/use-paginated-query";
import { PaginationParams } from "@/lib/types/pagination";
import type {
  CreateSubjectRequest,
  SubjectData,
  SubjectResponse,
  UpdateSubjectRequest,
} from "../data/schema";

const BASE_URL = "/subjects"; // Points to Next.js API route
const QUERY_KEY = ["subjects"];

// Get all subjects
export function useSubjects() {
  return useQuery<SubjectData[]>({
    queryKey: QUERY_KEY,
    queryFn: async () => {
      try {
        const response = await api.get(BASE_URL);
        const data = response.data;

        // Handle wrapped response with data.content property (Spring Boot Page)
        if (data && data.data && Array.isArray(data.data.content)) {
          return data.data.content.map((subject: any) => ({
            ...subject,
            status: subject.status?.toLowerCase() || "inactive",
          }));
        }
        // Handle direct array response
        if (Array.isArray(data)) {
          return data;
        }
        // Handle wrapped response with data property
        if (data && Array.isArray(data.data)) {
          return data.data;
        }
        // Handle wrapped response with content property
        if (data && Array.isArray(data.content)) {
          return data.content;
        }

        console.warn("Unexpected subjects data format:", data);
        return [];
      } catch (error) {
        console.error("Error fetching subjects:", error);
        throw error;
      }
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
    retry: 1,
    refetchOnWindowFocus: false,
  });
}

// Get single subject
export function useSubject(id: string) {
  return useQuery<SubjectData>({
    queryKey: [...QUERY_KEY, id],
    queryFn: async () => {
      const { data } = await api.get<SubjectResponse>(`${BASE_URL}/${id}`);
      if (!data.data) {
        throw new Error("Subject not found");
      }
      return data.data;
    },
    enabled: !!id,
    staleTime: 1000 * 60 * 5,
    retry: 1,
    refetchOnWindowFocus: false,
  });
}

// Create subject
export function useCreateSubject() {
  const queryClient = useQueryClient();

  return useMutation<SubjectData, Error, CreateSubjectRequest>({
    mutationFn: async (newSubject) => {
      const { data } = await api.post<SubjectResponse>(BASE_URL, newSubject);
      if (!data.data) {
        throw new Error(data.message || "Failed to create subject");
      }
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
    onError: (error) => {
      console.error("Failed to create subject:", error);
    },
  });
}

// Update subject
export function useUpdateSubject() {
  const queryClient = useQueryClient();

  return useMutation<
    SubjectData,
    Error,
    { id: string; data: UpdateSubjectRequest }
  >({
    mutationFn: async ({ id, data }) => {
      const response = await api.put<SubjectResponse>(
        `${BASE_URL}/${id}`,
        data
      );
      if (!response.data.data) {
        throw new Error(response.data.message || "Failed to update subject");
      }
      return response.data.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: [...QUERY_KEY, variables.id] });
    },
    onError: (error) => {
      console.error("Failed to update subject:", error);
    },
  });
}

// Delete subject
export function useDeleteSubject() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: async (id) => {
      await api.delete(`${BASE_URL}/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
    onError: (error) => {
      console.error("Failed to delete subject:", error);
    },
  });
}

// Toggle subject status
export function useToggleSubjectStatus() {
  const queryClient = useQueryClient();

  return useMutation<SubjectData, Error, string>({
    mutationFn: async (id) => {
      const { data } = await api.patch<SubjectResponse>(
        `${BASE_URL}/${id}/toggle-status`
      );
      if (!data.data) {
        throw new Error(data.message || "Failed to toggle subject status");
      }
      return data.data;
    },
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: [...QUERY_KEY, id] });
    },
    onError: (error) => {
      console.error("Failed to toggle subject status:", error);
    },
  });
}

// Get paginated subjects
export function useSubjectsPaginated(params?: PaginationParams) {
  return usePaginatedQuery({
    endpoint: BASE_URL,
    queryKey: QUERY_KEY,
    params,
  });
}
