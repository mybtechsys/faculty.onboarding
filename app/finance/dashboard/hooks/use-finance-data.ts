"use client";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import { PaginationParams } from "@/lib/types/pagination";

// Fetch all institutes for filter dropdown
export function useInstitutes() {
  return useQuery({
    queryKey: ["institutes-all"],
    queryFn: async () => {
      const response = await api.get("/institutes?size=1000");
      return response.data?.data?.content || response.data?.content || [];
    },
  });
}

// Fetch all faculty (with optional institute filter)
export function useFacultyList(instituteId?: string) {
  return useQuery({
    queryKey: ["faculty-list", instituteId],
    queryFn: async () => {
      const params = new URLSearchParams();
      params.append("size", "1000");
      if (instituteId) {
        params.append("instituteId", instituteId);
      }

      const response = await api.get(`/faculty?${params.toString()}`);
      return response.data?.data?.content || response.data?.content || [];
    },
  });
}

// Fetch faculty by email (for getting faculty details)
export function useFacultyByEmail(email: string) {
  return useQuery({
    queryKey: ["faculty-by-email", email],
    queryFn: async () => {
      const response = await api.get(`/faculty/email/${email}`);
      return response.data?.data || response.data;
    },
    enabled: !!email,
  });
}

// Fetch faculty by ID
export function useFacultyById(id?: string) {
  return useQuery({
    queryKey: ["faculty-by-id", id],
    queryFn: async () => {
      const response = await api.get(`/faculty/${id}`);
      return response.data?.data || response.data;
    },
    enabled: !!id,
  });
}

// Fetch faculty with pagination and filters
export function useFacultyPaginated(params: PaginationParams & { filters?: Record<string, string | string[]>; enabled?: boolean }) {
  const { page = 0, size = 10, sortBy = "name", sortDirection = "ASC", filters = {}, enabled = true } = params;

  return useQuery({
    queryKey: ["faculty-paginated", page, size, sortBy, sortDirection, filters],
    queryFn: async () => {
      const queryParams = new URLSearchParams();
      queryParams.append("page", page.toString());
      queryParams.append("size", size.toString());
      queryParams.append("sortBy", sortBy);
      queryParams.append("sortDirection", sortDirection);

      // Filter by FACULTY role only
      queryParams.append("userRole", "FACULTY");

      // Add filters
      Object.entries(filters).forEach(([key, values]) => {
        if (!values) return;

        // Handle both string and array values
        if (Array.isArray(values)) {
          if (values.length > 0) {
            values.forEach((value) => {
              queryParams.append(key, value);
            });
          }
        } else if (typeof values === 'string' && values.trim()) {
          // Handle single string values (like search)
          queryParams.append(key, values);
        }
      });

      const response = await api.get(`/faculty?${queryParams.toString()}`);
      return response.data?.data || response.data;
    },
    enabled: enabled,
  });
}
