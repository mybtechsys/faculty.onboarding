"use client";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import { PaginationParams } from "@/lib/types/pagination";

// Fetch program administrators filtered by dean's institute
export function useProgramAdministrators(instituteId?: string) {
  return useQuery({
    queryKey: ["program-administrators-by-institute", instituteId],
    queryFn: async () => {
      // Use secure backend endpoint that filters by institute
      const response = await api.get(`/users/program-admins/${instituteId}`);
      return response.data?.data || response.data || [];
    },
    enabled: !!instituteId, // Only fetch if instituteId is provided
  });
}

// Fetch faculty filtered by dean's institute
export function useFacultyByInstitute(
  instituteId?: string,
  params?: PaginationParams
) {
  return useQuery({
    queryKey: ["faculty-by-institute", instituteId, params],
    queryFn: async () => {
      if (!instituteId) return null;

      // Build query string with all params
      const queryParams = new URLSearchParams();
      queryParams.append("page", String(params?.page || 0));
      queryParams.append("size", String(params?.size || 10));
      queryParams.append("sortBy", params?.sortBy || "name");
      queryParams.append("sortDirection", params?.sortDirection || "ASC");

      // Backend expects institute as array parameter - add institute filter
      queryParams.append("institute", instituteId);

      // Add filters from params
      if (params?.filters) {
        // Handle search
        if (params.filters.search) {
          queryParams.append("search", params.filters.search);
        }
        // Handle status filter
        if (params.filters.status && Array.isArray(params.filters.status)) {
          params.filters.status.forEach((s) => queryParams.append("status", s));
        }
        // Handle type filter
        if (params.filters.type && Array.isArray(params.filters.type)) {
          params.filters.type.forEach((t) => queryParams.append("type", t));
        }
        // Handle designation filter
        if (params.filters.designation && Array.isArray(params.filters.designation)) {
          params.filters.designation.forEach((d) => queryParams.append("designation", d));
        }
      }

      const response = await api.get(`/faculty?${queryParams.toString()}`);
      return response.data?.data || response.data;
    },
    enabled: !!instituteId,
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

// Fetch faculty schedule
export function useFacultySchedule(facultyId?: string, semester?: string) {
  return useQuery({
    queryKey: ["faculty-schedule", facultyId, semester],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (semester) params.append("semester", semester);
      const response = await api.get(`/faculty/${facultyId}/schedule?${params.toString()}`);
      return response.data?.data || response.data;
    },
    enabled: !!facultyId,
  });
}

// Fetch sections by program admin with pagination and filters
export function useSectionsByProgramAdmin(
  params?: PaginationParams & { createdById?: string }
) {
  return useQuery({
    queryKey: ["sections-by-program-admin", params],
    queryFn: async () => {
      if (!params?.createdById) return null;

      // Build query string with all params
      const queryParams = new URLSearchParams();
      queryParams.append("page", String(params.page || 0));
      queryParams.append("size", String(params.size || 10));
      queryParams.append("sortBy", params.sortBy || "createdAt");
      queryParams.append("sortDirection", params.sortDirection || "DESC");
      queryParams.append("createdById", params.createdById);

      // Add filters
      if (params.filters) {
        // Handle search
        if (params.filters.search) {
          queryParams.append("search", params.filters.search);
        }
        // Handle status filter
        if (params.filters.status && Array.isArray(params.filters.status)) {
          params.filters.status.forEach((s) => queryParams.append("status", s));
        }
        // Handle academicYear filter
        if (params.filters.academicYear && Array.isArray(params.filters.academicYear)) {
          params.filters.academicYear.forEach((y) => queryParams.append("academicYear", y));
        }
        // Handle semester filter
        if (params.filters.semester && Array.isArray(params.filters.semester)) {
          params.filters.semester.forEach((s) => queryParams.append("semester", s));
        }
        // Handle yearLevel filter
        if (params.filters.yearLevel && Array.isArray(params.filters.yearLevel)) {
          params.filters.yearLevel.forEach((y) => queryParams.append("yearLevel", y));
        }
      }

      const sectionsResponse = await api.get(`/sections?${queryParams.toString()}`);
      return sectionsResponse.data?.data || sectionsResponse.data;
    },
    enabled: !!params?.createdById,
  });
}

// Fetch section by ID
export function useSectionById(id?: string) {
  return useQuery({
    queryKey: ["section-by-id", id],
    queryFn: async () => {
      const response = await api.get(`/sections/${id}`);
      return response.data?.data || response.data;
    },
    enabled: !!id,
  });
}

// Fetch program admin by ID
export function useProgramAdminById(id?: string) {
  return useQuery({
    queryKey: ["program-admin-by-id", id],
    queryFn: async () => {
      const response = await api.get(`/users/${id}`);
      return response.data?.data || response.data;
    },
    enabled: !!id,
  });
}
