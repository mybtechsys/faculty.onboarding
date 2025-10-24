"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { toast } from "sonner";
import { usePaginatedQuery } from "@/hooks/use-paginated-query";
import { PaginationParams } from "@/lib/types/pagination";
import type {
  ProgramData,
  CreateProgramRequest,
  UpdateProgramRequest,
  ProgramListResponse,
  ProgramResponse,
} from "../data/schema";

const BASE_URL = "/programs"; // Points to Next.js API route
const QUERY_KEY = ["programs"];

// Get all programs
export function usePrograms() {
  return useQuery<ProgramData[]>({
    queryKey: QUERY_KEY,
    queryFn: async () => {
      try {
        // Use query params to get all programs
        const response = await api.get(`${BASE_URL}?size=100&sortBy=name&sortDirection=ASC`);
        const data = response.data;

        // Handle wrapped response with data.content property (Spring Boot Page)
        if (data && data.data && Array.isArray(data.data.content)) {
          return data.data.content;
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

        console.warn("Unexpected programs data format:", data);
        return [];
      } catch (error) {
        console.error("Error fetching programs:", error);
        throw error;
      }
    },
    refetchOnWindowFocus: true,
    refetchOnMount: true,
    staleTime: 1000 * 30, // 30 seconds - shorter for better updates
    retry: 1,
  });
}

// Get single program
export function useProgram(id: string) {
  return useQuery<ProgramData>({
    queryKey: [...QUERY_KEY, id],
    queryFn: async () => {
      const { data } = await api.get<ProgramResponse>(`${BASE_URL}/${id}`);
      if (!data.data) {
        throw new Error("Program not found");
      }
      return data.data;
    },
    enabled: !!id,
    staleTime: 1000 * 60 * 5,
    retry: 1,
    refetchOnWindowFocus: false,
  });
}

// Create program
export function useCreateProgram() {
  const queryClient = useQueryClient();

  return useMutation<ProgramData, Error, CreateProgramRequest>({
    mutationFn: async (newProgram) => {
      const { data } = await api.post<ProgramResponse>(BASE_URL, newProgram);
      if (!data.data) {
        throw new Error(data.message || "Failed to create program");
      }
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
    onError: (error: any) => {
      console.error("Failed to create program:", error);
      // Extract error message from response
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Failed to create program";
      throw new Error(errorMessage);
    },
  });
}

// Update program
export function useUpdateProgram() {
  const queryClient = useQueryClient();

  return useMutation<
    ProgramData,
    Error,
    { id: string; data: UpdateProgramRequest }
  >({
    mutationFn: async ({ id, data }) => {
      const response = await api.put(`${BASE_URL}/${id}`, data);
      
      // Handle different response structures
      // The backend API might return data directly or wrapped in a data property
      const programData = response.data?.data || response.data;
      
      if (!programData) {
        throw new Error("Invalid response from server");
      }
      
      return programData;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: [...QUERY_KEY, variables.id] });
    },
    onError: (error: any) => {
      console.error("Failed to update program:", error);
      // Extract error message from response
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Failed to update program";
      throw new Error(errorMessage);
    },
  });
}

// Delete program
export function useDeleteProgram() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: async (id) => {
      await api.delete(`${BASE_URL}/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
    onError: (error: any) => {
      console.error("Failed to delete program:", error);
      // Extract error message from response
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Failed to delete program";
      throw new Error(errorMessage);
    },
  });
}

// Toggle program status
export function useToggleProgramStatus() {
  const queryClient = useQueryClient();

  return useMutation<ProgramData, Error, string, { previousPrograms?: ProgramData[] }>({
    mutationFn: async (id) => {
      const { data } = await api.patch<ProgramResponse>(
        `${BASE_URL}/${id}/toggle-status`
      );
      if (!data.data) {
        throw new Error(data.message || "Failed to toggle program status");
      }
      return data.data;
    },
    onMutate: async (id) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: QUERY_KEY });

      // Snapshot the previous value
      const previousPrograms =
        queryClient.getQueryData<ProgramData[]>(QUERY_KEY);

      // Optimistically update the cache
      if (previousPrograms) {
        queryClient.setQueryData<ProgramData[]>(
          QUERY_KEY,
          previousPrograms.map((program) =>
            program.id === id
              ? {
                  ...program,
                  status:
                    program.status?.toLowerCase() === "active"
                      ? "inactive"
                      : "active",
                }
              : program
          )
        );
      }

      // Return a context object with the snapshot value
      return { previousPrograms };
    },
    onSuccess: (data, id) => {
      // Log the response to debug
      console.log("Toggle status response:", data);

      // Update the cache with the actual response
      const programs = queryClient.getQueryData<ProgramData[]>(QUERY_KEY);
      if (programs) {
        queryClient.setQueryData<ProgramData[]>(
          QUERY_KEY,
          programs.map((program) => (program.id === id ? data : program))
        );
      }

      // Also invalidate to ensure consistency
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: [...QUERY_KEY, id] });
    },
    onError: (error: any, id, context) => {
      console.error("Failed to toggle program status:", error);
      // If the mutation fails, use the context returned from onMutate to roll back
      if (context?.previousPrograms) {
        queryClient.setQueryData<ProgramData[]>(
          QUERY_KEY,
          context.previousPrograms
        );
      }
      // Extract error message from response
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Failed to toggle program status";
      throw new Error(errorMessage);
    },
  });
}

// Get paginated programs
export function useProgramsPaginated(params?: PaginationParams) {
  return usePaginatedQuery({
    endpoint: BASE_URL,
    queryKey: QUERY_KEY,
    params,
  });
}

// Bulk import programs
export function useBulkImportPrograms() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: { programs: Array<{
      institute: string;
      shortName: string;
      name: string;
      programDirector?: string;
      status?: string;
    }> }) => {
      const response = await api.post(`${BASE_URL}/bulk`, data);
      return response.data?.data || [];
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
    onError: (error: any) => {
      console.error("Failed to bulk import programs:", error);
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Failed to bulk import programs";
      throw new Error(errorMessage);
    },
  });
}

// Export programs data
export function useExportPrograms() {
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

        // Generate filename with timestamp
        const timestamp = new Date().toISOString().split('T')[0];
        const filename = `programs_export_page_${params.page + 1}_${timestamp}.csv`;

        // Create download URL and trigger download
        const url = `/api/programs/export?${queryParams.toString()}`;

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
        toast.error("Failed to export programs data");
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

        // Generate filename with timestamp
        const timestamp = new Date().toISOString().split('T')[0];
        const filename = `programs_export_all_${timestamp}.csv`;

        // Create download URL and trigger download
        const url = `/api/programs/export?${queryParams.toString()}`;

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
        toast.error("Failed to export all programs data");
      }
    },
  };
}
