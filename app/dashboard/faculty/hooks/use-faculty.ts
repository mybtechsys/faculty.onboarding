"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { usePaginatedQuery } from "@/hooks/use-paginated-query";
import { PaginationParams } from "@/lib/types/pagination";
import type { 
  FacultyData, 
  CreateFacultyRequest, 
  UpdateFacultyRequest,
  FacultyListResponse,
  FacultyResponse 
} from "../data/schema";

const BASE_URL = "/faculty"; // Points to Next.js API route
const QUERY_KEY = ["faculty"];

// Get all faculty
export function useFaculties() {
  return useQuery<FacultyData[]>({
    queryKey: QUERY_KEY,
    queryFn: async () => {
      const response = await api.get(BASE_URL);
      const data = response.data;
      
      let facultyArray: any[] = [];
      
      // Handle wrapped response with data.content property (Spring Boot Page)
      if (data && data.data && Array.isArray(data.data.content)) {
        facultyArray = data.data.content;
      }
      // Handle direct array response
      else if (Array.isArray(data)) {
        facultyArray = data;
      }
      // Handle wrapped response with data property
      else if (data && Array.isArray(data.data)) {
        facultyArray = data.data;
      }
      // Handle wrapped response with content property (Spring Boot Page)
      else if (data && Array.isArray(data.content)) {
        facultyArray = data.content;
      }
      
      // Transform the data to match our frontend schema
      return facultyArray.map((faculty: any) => ({
        ...faculty,
        status: faculty.status?.toLowerCase() || 'inactive',
        type: mapBackendTypeToFrontend(faculty.type),
        enroll: faculty.enroll === 'Y' ? 'Yes' : 'No'
      }));
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
    retry: 1,
    refetchOnWindowFocus: false,
  });
}

// Helper function to map backend type to frontend type
function mapBackendTypeToFrontend(backendType: string): string {
  const typeMap: Record<string, string> = {
    'Regular': 'Full-time',
    'Part-time': 'Part-time',
    'Adjunct': 'Adjunct',
    'Visiting': 'Visiting'
  };
  return typeMap[backendType] || backendType;
}

// Helper function to map frontend type to backend type
function mapFrontendTypeToBackend(frontendType: string): string {
  const typeMap: Record<string, string> = {
    'Full-time': 'Regular',
    'Part-time': 'Part-time',
    'Adjunct': 'Adjunct',
    'Visiting': 'Visiting'
  };
  return typeMap[frontendType] || frontendType;
}

// Get single faculty
export function useFaculty(id: string) {
  return useQuery<FacultyData>({
    queryKey: [...QUERY_KEY, id],
    queryFn: async () => {
      const { data } = await api.get<FacultyResponse>(`${BASE_URL}/${id}`);
      if (!data.data) {
        throw new Error("Faculty not found");
      }
      return data.data;
    },
    enabled: !!id,
    staleTime: 1000 * 60 * 5,
    retry: 1,
    refetchOnWindowFocus: false,
  });
}

// Create faculty
export function useCreateFaculty() {
  const queryClient = useQueryClient();

  return useMutation<FacultyData, Error, CreateFacultyRequest>({
    mutationFn: async (newFaculty) => {
      // Transform data to match backend expectations
      const backendData = {
        ...newFaculty,
        status: newFaculty.status?.toUpperCase() || 'ACTIVE',
        type: mapFrontendTypeToBackend(newFaculty.type),
        enroll: newFaculty.enroll === 'Yes' ? 'Y' : 'N'
      };
      
      const { data } = await api.post<FacultyResponse>(BASE_URL, backendData);
      if (!data.data) {
        throw new Error(data.message || "Failed to create faculty");
      }
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
    onError: (error) => {
      console.error("Failed to create faculty:", error);
    },
  });
}

// Update faculty
export function useUpdateFaculty() {
  const queryClient = useQueryClient();

  return useMutation<FacultyData, Error, { id: string; data: UpdateFacultyRequest }>({
    mutationFn: async ({ id, data }) => {
      // Transform data to match backend expectations
      const backendData = {
        ...data,
        status: data.status?.toUpperCase() || 'ACTIVE',
        type: mapFrontendTypeToBackend(data.type),
        enroll: data.enroll === 'Yes' ? 'Y' : 'N'
      };
      
      const response = await api.put<FacultyResponse>(`${BASE_URL}/${id}`, backendData);
      if (!response.data.data) {
        throw new Error(response.data.message || "Failed to update faculty");
      }
      return response.data.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: [...QUERY_KEY, variables.id] });
    },
    onError: (error) => {
      console.error("Failed to update faculty:", error);
    },
  });
}

// Delete faculty
export function useDeleteFaculty() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: async (id) => {
      await api.delete(`${BASE_URL}/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
    onError: (error) => {
      console.error("Failed to delete faculty:", error);
    },
  });
}

// Toggle faculty status
export function useToggleFacultyStatus() {
  const queryClient = useQueryClient();

  return useMutation<FacultyData, Error, string>({
    mutationFn: async (id) => {
      const { data } = await api.patch<FacultyResponse>(`${BASE_URL}/${id}/toggle-status`);
      if (!data.data) {
        throw new Error(data.message || "Failed to toggle faculty status");
      }
      return data.data;
    },
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: [...QUERY_KEY, id] });
    },
    onError: (error) => {
      console.error("Failed to toggle faculty status:", error);
    },
  });
}

// Get paginated faculty
export function useFacultiesPaginated(params?: PaginationParams) {
  return usePaginatedQuery<FacultyData>({
    endpoint: BASE_URL,
    queryKey: QUERY_KEY,
    params,
    transformData: (faculty: any) => ({
      ...faculty,
      status: faculty.status?.toLowerCase() || 'inactive',
      type: mapBackendTypeToFrontend(faculty.type),
      enroll: faculty.enroll === 'Y' ? 'Yes' : 'No'
    })
  });
}