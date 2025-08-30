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
      try {
        // Get program directors from the dedicated endpoint
        const response = await apiClient.get<FacultyData[]>(`/${FACULTY_ENDPOINT}/program-directors`);
        // The API returns the data array directly, not wrapped
        return response.data || [];
      } catch (error) {
        // If that fails, get all faculty and filter by designation
        console.log('Failed to fetch program directors, fetching all faculty and filtering...');
        const response = await apiClient.get<any>(
          `/${FACULTY_ENDPOINT}?size=100&sortBy=name&sortDirection=ASC`
        );
        
        // Handle paginated response
        const allFaculty = response.data?.content || [];
        const programDirectors = allFaculty.filter((f: any) => 
          f.designation === 'PROGRAM_DIRECTOR' && f.status === 'ACTIVE'
        );
        
        return programDirectors;
      }
    },
    staleTime: 5 * 60 * 1000,
  });
}

// Get all faculty for Reports To dropdown
export function useFacultyForReportsTo() {
  return useQuery({
    queryKey: [FACULTY_ENDPOINT, "reports-to-list"],
    queryFn: async () => {
      const response = await apiClient.get<any>(
        `/${FACULTY_ENDPOINT}?size=500&sortBy=name&sortDirection=ASC`
      );
      
      // Handle paginated response
      if (response.data?.content) {
        // Paginated response structure
        const allFaculty = response.data.content || [];
        const activeFaculty = allFaculty.filter((f: any) => f.status === 'ACTIVE');
        return activeFaculty;
      } else if (response.data) {
        // Direct array response
        const allFaculty = Array.isArray(response.data) ? response.data : [];
        const activeFaculty = allFaculty.filter((f: any) => f.status === 'ACTIVE');
        return activeFaculty;
      }
      
      return [];
    },
    staleTime: 5 * 60 * 1000,
  });
}

// Get faculty by email
export function useFacultyByEmail(email: string) {
  return useQuery({
    queryKey: [FACULTY_ENDPOINT, "by-email", email],
    queryFn: async () => {
      if (!email) return null;
      
      // First try to get all faculty and find by email
      const response = await apiClient.get<any>(
        `/${FACULTY_ENDPOINT}?size=500&sortBy=name&sortDirection=ASC`
      );
      
      // Handle paginated response
      const allFaculty = response.data?.content || [];
      const faculty = allFaculty.find((f: any) => f.email === email);
      
      if (!faculty) {
        throw new Error("Faculty not found");
      }
      
      return faculty;
    },
    enabled: !!email,
    staleTime: 5 * 60 * 1000,
  });
}

// Export useFaculties as an alias for useFaculty to match component expectations
export const useFaculties = useFaculty;
