"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiClient } from "@/lib/api";
import { usePaginatedQuery } from "@/hooks/use-paginated-query";
import { PaginationParams } from "@/lib/types/pagination";
import { termSemesterLabel } from "@/app/dashboard/settings/effectivity-years/types";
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
    queryFn: async () => {
      const response = await apiClient.get<any>(`/${FACULTY_ENDPOINT}/${id}`);
      // The API returns wrapped in ApiResponse, extract the data
      return response.data || response;
    },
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
      // Keep the original backend type value (e.g., "FULL_TIME")
      type: faculty.type,
      enroll: faculty.enroll === "Y" ? "Yes" : "No",
    }),
  });
}


// Get program administrators (formerly program directors)
export function useProgramDirectors() {
  return useQuery({
    queryKey: [FACULTY_ENDPOINT, "program-administrators"],
    queryFn: async () => {
      try {
        // Get program administrators from the dedicated endpoint
        const response = await apiClient.get<FacultyData[]>(`/${FACULTY_ENDPOINT}/program-administrators`);
        // The API returns the data array directly, not wrapped
        return response.data || [];
      } catch (error) {
        // If that fails, get all faculty and filter by designation
        console.log('Failed to fetch program administrators, fetching all faculty and filtering...');
        const response = await apiClient.get<any>(
          `/${FACULTY_ENDPOINT}?size=100&sortBy=name&sortDirection=ASC`
        );

        // Handle paginated response
        const allFaculty = response.data?.content || [];
        const programAdministrators = allFaculty.filter((f: any) =>
          f.designation === 'PROGRAM_ADMINISTRATOR' && f.status === 'ACTIVE'
        );

        return programAdministrators;
      }
    },
    staleTime: 5 * 60 * 1000,
  });
}

// Get program administrators by institute
export function useProgramAdministratorsByInstitute(instituteId?: string) {
  return useQuery({
    queryKey: [FACULTY_ENDPOINT, "program-administrators-by-institute", instituteId],
    queryFn: async () => {
      if (!instituteId) return [];

      console.log('🔍 DEBUG useProgramAdministratorsByInstitute - instituteId:', instituteId);

      try {
        // First try to get faculty by institute and filter for program administrators
        const response = await apiClient.get<any>(
          `/${FACULTY_ENDPOINT}?size=500&sortBy=name&sortDirection=ASC`
        );

        console.log('🔍 DEBUG - Full API response:', response);
        console.log('🔍 DEBUG - Response data:', response.data);

        // Handle paginated response
        const allFaculty = response.data?.content || [];
        console.log('🔍 DEBUG - All faculty count:', allFaculty.length);
        console.log('🔍 DEBUG - First few faculty:', allFaculty.slice(0, 3));

        // Check the structure of the first faculty object
        if (allFaculty.length > 0) {
          console.log('🔍 DEBUG - Faculty object structure (first item):', {
            ...allFaculty[0],
            'All keys': Object.keys(allFaculty[0])
          });
        }

        // Check what program administrators exist
        const allProgramAdmins = allFaculty.filter((f: any) => f.designation === 'PROGRAM_ADMINISTRATOR');
        console.log('🔍 DEBUG - All PROGRAM_ADMINISTRATOR count:', allProgramAdmins.length);
        console.log('🔍 DEBUG - All PROGRAM_ADMINISTRATOR data:', allProgramAdmins);

        const programAdministrators = allFaculty.filter((f: any) => {
          const isProgAdmin = f.designation === 'PROGRAM_ADMINISTRATOR';
          const isActive = f.status === 'ACTIVE';
          // Check both possible field names for institute ID
          const facultyInstituteId = f.institutePrimaryId || f.institutePrimary?.id;
          const matchesInstitute = facultyInstituteId === instituteId;

          console.log(`🔍 DEBUG - Faculty ${f.name}:`, {
            designation: f.designation,
            isProgAdmin,
            status: f.status,
            isActive,
            institutePrimaryId: f.institutePrimaryId,
            'institutePrimary?.id': f.institutePrimary?.id,
            facultyInstituteId,
            instituteId,
            matchesInstitute,
            finalMatch: isProgAdmin && isActive && matchesInstitute
          });

          return isProgAdmin && isActive && matchesInstitute;
        });

        console.log('🔍 DEBUG - Final filtered program administrators:', programAdministrators);
        console.log('🔍 DEBUG - Final count:', programAdministrators.length);

        return programAdministrators;
      } catch (error) {
        console.error('Failed to fetch program administrators by institute:', error);
        return [];
      }
    },
    enabled: !!instituteId,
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

// Sync faculty units
export function useSyncFacultyUnits() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) =>
      apiClient.post(`/${FACULTY_ENDPOINT}/${id}/sync-units`),
    onSuccess: (data, id) => {
      queryClient.invalidateQueries({ queryKey: [FACULTY_ENDPOINT] });
      queryClient.invalidateQueries({ queryKey: [FACULTY_ENDPOINT, id] });
      toast.success("Faculty units synchronized successfully");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to sync faculty units");
    },
  });
}

type TermSyncResult = {
  academicYear: string;
  semester: string;
  totalFaculty: number;
  withLoadCount: number;
  zeroLoadCount: number;
};

// Sync teaching units for all faculty for the current term (year + semester from Settings >
// Academic Years). This used to sync the whole year, so first semester units never reset.
export function useSyncCurrentTermUnits() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const response = await apiClient.post<{ data?: TermSyncResult }>(
        `/${FACULTY_ENDPOINT}/sync-current-term-units`
      );
      if (!response?.data) {
        throw new Error("Sync finished but the server returned no result");
      }
      return response.data;
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: [FACULTY_ENDPOINT] });
      toast.success(
        `Synced teaching units for ${result.totalFaculty} faculty for ${result.academicYear} ${termSemesterLabel(result.semester)} (${result.zeroLoadCount} at 0 units)`
      );
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to sync teaching units");
    },
  });
}

// Export useFaculties as an alias for useFaculty to match component expectations
export const useFaculties = useFaculty;

// Export faculty data
export function useExportFaculty() {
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
        const filename = `faculty_export_page_${params.page + 1}_${timestamp}.csv`;

        // Create download URL and trigger download
        const url = `/api/faculty/export?${queryParams.toString()}`;

        // Simple download using window.open in a new tab (fallback) or hidden iframe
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
        toast.error("Failed to export faculty data");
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
        const filename = `faculty_export_all_${timestamp}.csv`;

        // Create download URL and trigger download
        const url = `/api/faculty/export?${queryParams.toString()}`;

        // Simple download using anchor tag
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
        toast.error("Failed to export all faculty data");
      }
    },
  };
}
