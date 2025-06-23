"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { usePaginatedQuery } from "@/hooks/use-paginated-query";
import { PaginationParams } from "@/lib/types/pagination";
import type { SectionData } from "../data/schema";

const BASE_URL = "/sections"; // Points to Next.js API route
const QUERY_KEY = ["sections"];

export function useSections() {
  return useQuery<SectionData[]>({
    queryKey: QUERY_KEY,
    queryFn: async () => {
      const response = await api.get(BASE_URL);
      const data = response.data;
      
      // Handle Spring Boot paginated response structure
      if (data && data.data && Array.isArray(data.data.content)) {
        return data.data.content;
      }
      
      // Handle direct array response
      if (Array.isArray(data)) {
        return data;
      }
      
      return [];
    },
    staleTime: 1000 * 60 * 5,
    retry: 1,
  });
}

export function useCreateSection() {
  const queryClient = useQueryClient();
  return useMutation<SectionData, Error, Omit<SectionData, "id" | "createdAt" | "updatedAt">>({
    mutationFn: async (sectionData) => {
      const response = await api.post(BASE_URL, sectionData);
      return response.data?.data || response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
  });
}

export function useUpdateSection() {
  const queryClient = useQueryClient();
  return useMutation<SectionData, Error, { id: string; data: Omit<SectionData, "id" | "createdAt" | "updatedAt"> }>({
    mutationFn: async ({ id, data }) => {
      const response = await api.put(`${BASE_URL}/${id}`, data);
      return response.data?.data || response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
  });
}

export function useDeleteSection() {
  const queryClient = useQueryClient();
  return useMutation<void, Error, string>({
    mutationFn: async (id: string) => {
      await api.delete(`${BASE_URL}/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
  });
}

export function useToggleSectionStatus() {
  const queryClient = useQueryClient();
  return useMutation<SectionData, Error, string>({
    mutationFn: async (id: string) => {
      const response = await api.patch(`${BASE_URL}/${id}/toggle-status`);
      return response.data?.data || response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
  });
}

// Get paginated sections
export function useSectionsPaginated(params?: PaginationParams) {
  return usePaginatedQuery({
    endpoint: BASE_URL,
    queryKey: QUERY_KEY,
    params,
  });
} 