"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { usePaginatedQuery } from "@/hooks/use-paginated-query";
import { PaginationParams } from "@/lib/types/pagination";
import type { SectionData } from "../data/schema";

const BASE_URL = "/sections"; // Points to Next.js API route
const QUERY_KEY = ["sections"];

export function useSections() {
  return useQuery<SectionData[]>({
    queryKey: QUERY_KEY,
    queryFn: async () => {
      const response = await fetch(BASE_URL);
      if (!response.ok) throw new Error("Failed to fetch sections");
      const data = await response.json();
      
      // Handle Spring Boot paginated response structure
      if (data && data.data && Array.isArray(data.data.content)) {
        return data.data.content.map((section: any) => ({
          ...section,
          status: section.status?.toLowerCase() || 'inactive'
        }));
      }
      
      // Handle direct array response
      if (Array.isArray(data)) {
        return data.map((section: any) => ({
          ...section,
          status: section.status?.toLowerCase() || 'inactive'
        }));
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
      const response = await fetch(BASE_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(sectionData),
      });
      if (!response.ok) throw new Error("Failed to create section");
      const result = await response.json();
      return result.data || result;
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
      const response = await fetch(`${BASE_URL}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to update section");
      const result = await response.json();
      return result.data || result;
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
      const response = await fetch(`${BASE_URL}/${id}`, { method: "DELETE" });
      if (!response.ok) throw new Error("Failed to delete section");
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
      const response = await fetch(`${BASE_URL}/${id}/toggle-status`, {
        method: "PATCH",
      });
      if (!response.ok) throw new Error("Failed to toggle section status");
      const result = await response.json();
      return result.data || result;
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