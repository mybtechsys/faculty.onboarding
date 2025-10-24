"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { toast } from "sonner";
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
    onError: (error: any) => {
      console.error("Failed to create section:", error);
      // Extract error message from response
      const errorMessage = 
        error.response?.data?.message || 
        error.message || 
        "Failed to create section";
      throw new Error(errorMessage);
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
    onError: (error: any) => {
      console.error("Failed to update section:", error);
      // Extract error message from response
      const errorMessage = 
        error.response?.data?.message || 
        error.message || 
        "Failed to update section";
      throw new Error(errorMessage);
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
    onError: (error: any) => {
      console.error("Failed to delete section:", error);
      // Extract error message from response
      const errorMessage = 
        error.response?.data?.message || 
        error.message || 
        "Failed to delete section";
      throw new Error(errorMessage);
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
    onError: (error: any) => {
      console.error("Failed to toggle section status:", error);
      // Extract error message from response
      const errorMessage = 
        error.response?.data?.message || 
        error.message || 
        "Failed to toggle section status";
      throw new Error(errorMessage);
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

// Get section by ID
export function useSection(id: string) {
  return useQuery<SectionData>({
    queryKey: [...QUERY_KEY, id],
    queryFn: async () => {
      const response = await api.get(`${BASE_URL}/${id}`);
      return response.data?.data || response.data;
    },
    enabled: !!id,
    staleTime: 1000 * 60 * 5,
    retry: 1,
  });
}

// Bulk import sections
export function useBulkImportSections() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: { sections: Array<{
      curriculum: string;
      sectionName: string;
      academicYear: string;
      semester: string;
      yearLevel: string;
      programAdmin: string;
      status?: string;
    }> }) => {
      const response = await api.post(`${BASE_URL}/bulk`, data);
      return response.data?.data || [];
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
    onError: (error: any) => {
      console.error("Failed to bulk import sections:", error);
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Failed to bulk import sections";
      throw new Error(errorMessage);
    },
  });
}

// Export sections data
export function useExportSections() {
  return {
    exportCurrentPage: (params: any) => {
      try {
        // Build query string from params
        const queryParams = new URLSearchParams();
        queryParams.append("all", "false");
        queryParams.append("page", params.page?.toString() || "0");
        queryParams.append("size", params.size?.toString() || "10");
        queryParams.append("sortBy", params.sortBy || "createdAt");
        queryParams.append("sortDirection", params.sortDirection || "DESC");

        // Add filters if present
        if (params.filters) {
          Object.entries(params.filters).forEach(([key, value]) => {
            if (Array.isArray(value)) {
              value.forEach((v: string) => queryParams.append(key, v));
            } else if (value) {
              queryParams.append(key, value as string);
            }
          });
        }

        // Add search if present
        if (params.search) {
          queryParams.append("search", params.search);
        }

        // Add curriculum filter if present
        if (params.curriculumId) {
          queryParams.append("curriculumId", params.curriculumId);
        }

        // Generate filename with timestamp
        const timestamp = new Date().toISOString().split('T')[0];
        const filename = `sections_export_page_${params.page + 1}_${timestamp}.csv`;

        // Create download URL and trigger download
        const url = `/api/sections/export?${queryParams.toString()}`;

        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        link.style.display = 'none';
        document.body.appendChild(link);
        link.click();

        // Clean up after a short delay
        setTimeout(() => {
          document.body.removeChild(link);
        }, 100);

        toast.success("Export started - file will download shortly");
      } catch (error: any) {
        console.error('Export current page error:', error);
        toast.error("Failed to export sections data");
      }
    },

    exportAll: (params: any) => {
      try {
        // Build query string from params
        const queryParams = new URLSearchParams();
        queryParams.append("all", "true");

        // Add filters if present
        if (params.filters) {
          Object.entries(params.filters).forEach(([key, value]) => {
            if (Array.isArray(value)) {
              value.forEach((v: string) => queryParams.append(key, v));
            } else if (value) {
              queryParams.append(key, value as string);
            }
          });
        }

        // Add search if present
        if (params.search) {
          queryParams.append("search", params.search);
        }

        // Add curriculum filter if present
        if (params.curriculumId) {
          queryParams.append("curriculumId", params.curriculumId);
        }

        // Generate filename with timestamp
        const timestamp = new Date().toISOString().split('T')[0];
        const filename = `sections_export_all_${timestamp}.csv`;

        // Create download URL and trigger download
        const url = `/api/sections/export?${queryParams.toString()}`;

        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        link.style.display = 'none';
        document.body.appendChild(link);
        link.click();

        // Clean up after a short delay
        setTimeout(() => {
          document.body.removeChild(link);
        }, 100);

        toast.success("Export started - file will download shortly");
      } catch (error: any) {
        console.error('Export all error:', error);
        toast.error("Failed to export all sections data");
      }
    },
  };
}
