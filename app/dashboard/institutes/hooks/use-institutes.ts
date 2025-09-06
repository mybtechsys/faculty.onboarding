"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { usePaginatedQuery } from "@/hooks/use-paginated-query";
import { PaginationParams } from "@/lib/types/pagination";
import { InstituteData } from "../data/schema";
import api from "@/lib/api"; // Using the existing api client

const BASE_URL = "/institutes"; // Points to Next.js API route
const QUERY_KEY = ["institutes"];

// Get all institutes (for dropdowns - fetches all with larger page size)
export function useInstitutes(onlyActive: boolean = false) {
  return useQuery({
    queryKey: [...QUERY_KEY, { onlyActive }],
    queryFn: async () => {
      try {
        // Fetch with a large page size to get all institutes
        const response = await api.get(`${BASE_URL}?size=100&sort=name,ASC`);
        const data = response.data;
        
        let institutes: InstituteData[] = [];
        
        // Handle wrapped response with data.content property (Spring Boot Page)
        if (data && data.data && Array.isArray(data.data.content)) {
          institutes = data.data.content;
        }
        // Handle direct array response
        else if (Array.isArray(data)) {
          institutes = data;
        }
        // Handle wrapped response with data property
        else if (data && Array.isArray(data.data)) {
          institutes = data.data;
        }
        // Handle wrapped response with content property
        else if (data && Array.isArray(data.content)) {
          institutes = data.content;
        }
        
        // Filter only active institutes if requested
        if (onlyActive) {
          institutes = institutes.filter((institute: InstituteData) => institute.status === 'ACTIVE');
        }
        
        return institutes;
      } catch (error) {
        console.error("Error fetching institutes:", error);
        throw error;
      }
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
    retry: 1,
    refetchOnWindowFocus: false,
  });
}

// Get single institute
export function useInstitute(id: string) {
  return useQuery({
    queryKey: [...QUERY_KEY, id],
    queryFn: async () => {
      const { data } = await api.get(`${BASE_URL}/${id}`);
      return data;
    },
    enabled: !!id,
    staleTime: 1000 * 60 * 5,
    retry: 1,
    refetchOnWindowFocus: false,
  });
}

// Create institute
export function useCreateInstitute() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (newInstitute: any) => {
      const { data } = await api.post(BASE_URL, newInstitute);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
    onError: (error) => {
      console.error("Failed to create institute:", error);
    },
  });
}

// Update institute
export function useUpdateInstitute() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const response = await api.put(`${BASE_URL}/${id}`, data);
      return response.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: [...QUERY_KEY, variables.id] });
    },
    onError: (error) => {
      console.error("Failed to update institute:", error);
    },
  });
}

// Delete institute
export function useDeleteInstitute() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`${BASE_URL}/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
    onError: (error) => {
      console.error("Failed to delete institute:", error);
    },
  });
}

// Toggle institute status
export function useToggleInstituteStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.patch(`${BASE_URL}/${id}/toggle-status`);
      return data;
    },
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: [...QUERY_KEY, id] });
    },
    onError: (error) => {
      console.error("Failed to toggle institute status:", error);
    },
  });
}

// Get paginated institutes
export function useInstitutesPaginated(params?: PaginationParams) {
  return usePaginatedQuery<InstituteData>({
    endpoint: BASE_URL,
    queryKey: QUERY_KEY,
    params,
  });
}