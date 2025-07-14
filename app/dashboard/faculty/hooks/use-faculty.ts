"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiClient } from "@/lib/api";
import { usePaginatedQuery } from "@/hooks/use-paginated-query";
import { PaginationParams } from "@/lib/types/pagination";
import type {
  FacultyData,
  CreateFacultyRequest,
  UpdateFacultyRequest,
  FacultyListResponse,
  FacultyResponse,
} from "../data/schema";

const FACULTY_ENDPOINT = "faculty";

// Get all faculty
export function useFaculty() {
  return useQuery({
    queryKey: [FACULTY_ENDPOINT],
    queryFn: () => apiClient.get<FacultyData[]>(`/${FACULTY_ENDPOINT}`),
    staleTime: 5 * 60 * 1000,
  });
}

// Get single faculty
export function useFacultyById(id: string) {
  return useQuery({
    queryKey: [FACULTY_ENDPOINT, id],
    queryFn: () => apiClient.get<FacultyData>(`/${FACULTY_ENDPOINT}/${id}`),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
  });
}

// Create faculty
export function useCreateFaculty() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateFacultyRequest) =>
      apiClient.post<FacultyData>(`/${FACULTY_ENDPOINT}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [FACULTY_ENDPOINT] });
      toast.success("Faculty created successfully");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to create faculty");
    },
  });
}

// Update faculty
export function useUpdateFaculty() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<FacultyData> }) =>
      apiClient.put<FacultyData>(`/${FACULTY_ENDPOINT}/${id}`, data),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: [FACULTY_ENDPOINT] });
      queryClient.invalidateQueries({
        queryKey: [FACULTY_ENDPOINT, variables.id],
      });
      toast.success("Faculty updated successfully");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to update faculty");
    },
  });
}

// Delete faculty
export function useDeleteFaculty() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => apiClient.delete(`/${FACULTY_ENDPOINT}/${id}`),
    onSuccess: (data, id) => {
      queryClient.invalidateQueries({ queryKey: [FACULTY_ENDPOINT] });
      queryClient.removeQueries({ queryKey: [FACULTY_ENDPOINT, id] });
      toast.success("Faculty deleted successfully");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to delete faculty");
    },
  });
}

// Toggle faculty status
export function useToggleFacultyStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) =>
      apiClient.patch(`/${FACULTY_ENDPOINT}/${id}/toggle-status`),
    onSuccess: (data, id) => {
      queryClient.invalidateQueries({ queryKey: [FACULTY_ENDPOINT] });
      queryClient.invalidateQueries({ queryKey: [FACULTY_ENDPOINT, id] });
      toast.success("Faculty status updated successfully");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to update faculty status");
    },
  });
}

// Get paginated faculty
export function useFacultiesPaginated(params?: PaginationParams) {
  return usePaginatedQuery<FacultyData>({
    endpoint: FACULTY_ENDPOINT,
    queryKey: [FACULTY_ENDPOINT],
    params,
    transformData: (faculty: any) => ({
      ...faculty,
      status: faculty.status?.toUpperCase() || "INACTIVE",
      type: mapBackendTypeToFrontend(faculty.type),
      enroll: faculty.enroll === "Y" ? "Yes" : "No",
    }),
  });
}

// Helper function to map backend type to frontend type
function mapBackendTypeToFrontend(backendType: string): string {
  const typeMap: Record<string, string> = {
    FULL_TIME: "Full-time",
    PART_TIME: "Part-time",
    GUEST_LECTURER: "Guest Lecturer",
    PERMANENT: "Permanent",
    CASUAL: "Casual",
  };
  return typeMap[backendType] || backendType;
}

// Helper function to map frontend type to backend type
function mapFrontendTypeToBackend(frontendType: string): string {
  const typeMap: Record<string, string> = {
    FULL_TIME: "Full-time",
    PART_TIME: "Part-time",
    GUEST_LECTURER: "Guest Lecturer",
    PERMANENT: "Permanent",
    CASUAL: "Casual",
  };
  return typeMap[frontendType] || frontendType;
}

// Get program directors
export function useProgramDirectors() {
  return useQuery({
    queryKey: [FACULTY_ENDPOINT, "program-directors"],
    queryFn: async () => {
      const response = await apiClient.get<{ success: boolean; data: FacultyData[]; message: string }>(`/${FACULTY_ENDPOINT}/program-directors`);
      return response.data;
    },
    staleTime: 5 * 60 * 1000,
  });
}

// Export useFaculties as an alias for useFaculty to match component expectations
export const useFaculties = useFaculty;
