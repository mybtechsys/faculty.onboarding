"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { toast } from "sonner";
import { PaginationParams } from "@/lib/types/pagination";
import type { 
  SubjectData, 
  CreateSubjectRequest, 
  UpdateSubjectRequest,
  SubjectListResponse,
  SubjectResponse 
} from "../data/schema";

const BASE_URL = "/subjects"; // Points to Next.js API route
const QUERY_KEY = ["subjects"];

interface UseSubjectsOptions {
  enabled?: boolean;
}

// Get all subjects
export function useSubjects(options?: UseSubjectsOptions) {
  const { enabled = true } = options || {};
  
  return useQuery<SubjectData[]>({
    queryKey: QUERY_KEY,
    enabled,
    queryFn: async () => {
      const response = await api.get(BASE_URL);
      const data = response.data;
      
      let subjectArray: any[] = [];
      
      // Handle wrapped response with data.content property (Spring Boot Page)
      if (data && data.data && Array.isArray(data.data.content)) {
        subjectArray = data.data.content;
      }
      // Handle direct array response
      else if (Array.isArray(data)) {
        subjectArray = data;
      }
      // Handle wrapped response with data property
      else if (data && Array.isArray(data.data)) {
        subjectArray = data.data;
      }
      // Handle wrapped response with content property (Spring Boot Page)
      else if (data && Array.isArray(data.content)) {
        subjectArray = data.content;
      }
      
      return subjectArray;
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
    onError: (error: any) => {
      console.error("Failed to create subject:", error);
      // Extract error message from response
      const errorMessage = 
        error.response?.data?.message || 
        error.message || 
        "Failed to create subject";
      throw new Error(errorMessage);
    },
  });
}

// Update subject
export function useUpdateSubject() {
  const queryClient = useQueryClient();

  return useMutation<SubjectData, Error, { id: string; data: UpdateSubjectRequest }>({
    mutationFn: async ({ id, data }) => {
      const response = await api.put<SubjectResponse>(`${BASE_URL}/${id}`, data);
      if (!response.data.data) {
        throw new Error(response.data.message || "Failed to update subject");
      }
      return response.data.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: [...QUERY_KEY, variables.id] });
    },
    onError: (error: any) => {
      console.error("Failed to update subject:", error);
      // Extract error message from response
      const errorMessage = 
        error.response?.data?.message || 
        error.message || 
        "Failed to update subject";
      throw new Error(errorMessage);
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
    onError: (error: any) => {
      console.error("Failed to delete subject:", error);
      // Extract error message from response
      const errorMessage = 
        error.response?.data?.message || 
        error.message || 
        "Failed to delete subject";
      throw new Error(errorMessage);
    },
  });
}

// Toggle subject status
export function useToggleSubjectStatus() {
  const queryClient = useQueryClient();

  return useMutation<SubjectData, Error, string>({
    mutationFn: async (id) => {
      const { data } = await api.patch<SubjectResponse>(`${BASE_URL}/${id}/toggle-status`);
      if (!data.data) {
        throw new Error(data.message || "Failed to toggle subject status");
      }
      return data.data;
    },
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: [...QUERY_KEY, id] });
    },
    onError: (error: any) => {
      console.error("Failed to toggle subject status:", error);
      // Extract error message from response
      const errorMessage = 
        error.response?.data?.message || 
        error.message || 
        "Failed to toggle subject status";
      throw new Error(errorMessage);
    },
  });
}

// Get subjects by curriculum
export function useSubjectsByCurriculum(curriculumId?: string | null, options?: UseSubjectsOptions) {
  const { enabled = true } = options || {};
  
  return useQuery<SubjectData[]>({
    queryKey: [...QUERY_KEY, "by-curriculum", curriculumId],
    queryFn: async () => {
      if (!curriculumId) return [];
      
      const { data } = await api.get(`${BASE_URL}/by-curriculum/${curriculumId}`);
      
      // Handle various response formats
      let subjectArray: any[] = [];
      
      // Handle wrapped response with data.content property (Spring Boot Page)
      if (data && data.data && Array.isArray(data.data.content)) {
        subjectArray = data.data.content;
      }
      // Handle direct array response
      else if (Array.isArray(data)) {
        subjectArray = data;
      }
      // Handle wrapped response with data property
      else if (data && Array.isArray(data.data)) {
        subjectArray = data.data;
      }
      // Handle wrapped response with content property (Spring Boot Page)
      else if (data && Array.isArray(data.content)) {
        subjectArray = data.content;
      }
      
      return subjectArray;
    },
    enabled: enabled && !!curriculumId,
    staleTime: 1000 * 60 * 5,
    retry: 1,
    refetchOnWindowFocus: false,
  });
}

// Get paginated subjects with filters
export function useSubjectsPaginated(params?: PaginationParams & {
  status?: string[];
  yearLevel?: string[];
  semester?: string[];
  units?: string[];
  lec?: string[];
  lab?: string[];
  prep?: string[];
  search?: string;
  curriculumId?: string | null;
}) {
  // Build query parameters including curriculum filter
  const queryParams = new URLSearchParams();
  if (params) {
    if (params.page !== undefined) queryParams.append('page', params.page.toString());
    if (params.size !== undefined) queryParams.append('size', params.size.toString());
    if (params.sortBy) queryParams.append('sortBy', params.sortBy);
    if (params.sortDirection) queryParams.append('sortDirection', params.sortDirection);
    if (params.status && params.status.length > 0) {
      params.status.forEach(s => queryParams.append('status', s));
    }
    if (params.yearLevel && params.yearLevel.length > 0) {
      params.yearLevel.forEach(y => queryParams.append('yearLevel', y));
    }
    if (params.semester && params.semester.length > 0) {
      params.semester.forEach(s => queryParams.append('semester', s));
    }
    if (params.units && params.units.length > 0) {
      params.units.forEach(u => queryParams.append('units', u));
    }
    if (params.lec && params.lec.length > 0) {
      params.lec.forEach(l => queryParams.append('lec', l));
    }
    if (params.lab && params.lab.length > 0) {
      params.lab.forEach(l => queryParams.append('lab', l));
    }
    if (params.prep && params.prep.length > 0) {
      params.prep.forEach(p => queryParams.append('prep', p));
    }
    if (params.search) queryParams.append('search', params.search);
    // Add curriculum as a filter parameter
    if (params.curriculumId) {
      queryParams.append('curriculumId', params.curriculumId);
    }
  }

  return useQuery({
    queryKey: [...QUERY_KEY, "paginated", queryParams.toString()],
    queryFn: async () => {
      const { data } = await api.get(`${BASE_URL}?${queryParams.toString()}`);
      return data?.data || data;
    },
    staleTime: 1000 * 60 * 5,
  });
}

// Check for duplicate subject codes
export function useCheckSubjectCodes() {
  return useMutation<string[], Error, { curriculumId: string; codes: string[] }>({
    mutationFn: async ({ curriculumId, codes }) => {
      const { data } = await api.post(`${BASE_URL}/check-codes`, {
        curriculumId,
        codes,
      });
      // Return array of duplicate codes
      return data?.data || [];
    },
  });
}

// Bulk import subjects
export function useBulkImportSubjects() {
  const queryClient = useQueryClient();

  return useMutation<SubjectData[], Error, {
    curriculumId: string;
    subjects: Array<{
      code: string;
      name: string;
      description?: string;
      yearLevel: string;
      semester: string;
      units: number;
      lec: number;
      lab: number;
      prep: number;
      status?: 'ACTIVE' | 'INACTIVE';
    }>;
  }>({
    mutationFn: async ({ curriculumId, subjects }) => {
      const { data } = await api.post(`${BASE_URL}/bulk-import`, {
        curriculumId,
        subjects,
      });
      return data?.data || [];
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
    onError: (error: any) => {
      console.error("Failed to bulk import subjects:", error);
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Failed to import subjects";
      throw new Error(errorMessage);
    },
  });
}

// Bulk delete subjects
export function useBulkDeleteSubjects() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, string[]>({
    mutationFn: async (ids: string[]) => {
      // Delete subjects one by one (or create a bulk delete endpoint in backend)
      const deletePromises = ids.map(id =>
        api.delete(`${BASE_URL}/${id}`)
      );
      await Promise.all(deletePromises);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
      toast.success('Subjects deleted successfully');
    },
    onError: (error: any) => {
      console.error('Failed to delete subjects:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Failed to delete subjects';
      toast.error(errorMessage);
    },
  });
}

// Export subjects data
export function useExportSubjects() {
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

        // Add curriculum filter if present
        if (params.curriculumId) {
          queryParams.append("curriculumId", params.curriculumId);
        }

        // Generate filename with timestamp
        const timestamp = new Date().toISOString().split('T')[0];
        const filename = `subjects_export_page_${params.page + 1}_${timestamp}.csv`;

        // Create download URL and trigger download
        const url = `/api/subjects/export?${queryParams.toString()}`;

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
        toast.error("Failed to export subjects data");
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

        // Add curriculum filter if present
        if (params.curriculumId) {
          queryParams.append("curriculumId", params.curriculumId);
        }

        // Generate filename with timestamp
        const timestamp = new Date().toISOString().split('T')[0];
        const filename = `subjects_export_all_${timestamp}.csv`;

        // Create download URL and trigger download
        const url = `/api/subjects/export?${queryParams.toString()}`;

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
        toast.error("Failed to export all subjects data");
      }
    },
  };
}