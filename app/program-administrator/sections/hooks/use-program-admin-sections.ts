"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { usePaginatedQuery } from "@/hooks/use-paginated-query";
import { PaginationParams } from "@/lib/types/pagination";
import api from "@/lib/api";
import { toast } from "sonner";
import type { Section, CreateSectionInput, UpdateSectionInput } from "@/app/dashboard/sections/data/schema";

const BASE_URL = "/program-administrator/sections";
const QUERY_KEY = ["program-admin-sections"];

// Use the standardized usePaginatedQuery hook like curriculum and institutes
export function useProgramAdminSections(params?: PaginationParams) {
  return usePaginatedQuery({
    endpoint: BASE_URL,
    queryKey: QUERY_KEY,
    params,
  });
}

// Keep this for backwards compatibility with fetching all sections for filter options
export function useProgramAdminSectionsAll(
  page = 0,
  size = 10,
  filters?: Record<string, string[]>,
  searchQuery?: string
) {
  return useQuery({
    queryKey: [...QUERY_KEY, "all", { page, size, filters, searchQuery }],
    queryFn: async () => {
      const params = new URLSearchParams();
      params.append('page', page.toString());
      params.append('size', size.toString());

      // Add filters to params
      if (filters) {
        Object.entries(filters).forEach(([key, values]) => {
          if (values && values.length > 0) {
            values.forEach(value => params.append(key, value));
          }
        });
      }

      // Add search query if present
      if (searchQuery) {
        params.append('search', searchQuery);
      }

      const response = await api.get(`${BASE_URL}?${params.toString()}`);
      return response.data?.data || response.data;
    },
  });
}

export function useProgramAdminSection(id?: string) {
  return useQuery({
    queryKey: [...QUERY_KEY, id],
    queryFn: async () => {
      const response = await api.get(`${BASE_URL}/${id}`);
      return response.data?.data || response.data;
    },
    enabled: !!id,
  });
}

export function useCreateProgramAdminSection() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: CreateSectionInput) => {
      const response = await api.post(BASE_URL, input);
      return response.data?.data || response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
      toast.success("Section created successfully");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || error.message || "Failed to create section");
    },
  });
}

export function useUpdateProgramAdminSection() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: UpdateSectionInput }) => {
      const response = await api.put(`${BASE_URL}/${id}`, data);
      return response.data?.data || response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
      toast.success("Section updated successfully");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || error.message || "Failed to update section");
    },
  });
}

export function useDeleteProgramAdminSection() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`${BASE_URL}/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
      toast.success("Section deleted successfully");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || error.message || "Failed to delete section");
    },
  });
}

export function useToggleProgramAdminSectionStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.patch(`${BASE_URL}/${id}/toggle-status`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
      toast.success("Section status updated successfully");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || error.message || "Failed to update section status");
    },
  });
}

export function useDuplicateProgramAdminSection() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, academicYear }: { id: string; academicYear: string }) => {
      const response = await api.post(`${BASE_URL}/${id}/duplicate`, { academicYear });
      return response.data?.data || response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
      toast.success("Section duplicated successfully");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || error.message || "Failed to duplicate section");
    },
  });
}

export function useBulkImportProgramAdminSections() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: { sections: Array<{
      curriculum: string;
      sectionName: string;
      academicYear?: string;
      semester: string;
      yearLevel: string;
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