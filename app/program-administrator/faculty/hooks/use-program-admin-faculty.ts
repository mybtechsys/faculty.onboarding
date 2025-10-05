"use client";

import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import { PaginationParams } from "@/lib/types/pagination";
import { ApiResponse, PaginatedResponse } from "@/lib/types/api";
import { Faculty } from "@/lib/types/entities";

const BASE_URL = "/program-administrator/faculty";
const QUERY_KEY = ["program-admin-faculty"];

interface FacultyFilters extends PaginationParams {
  search?: string;
  status?: string[];
  designation?: string[];
  type?: string[];
  degreeLevel?: string[];
  loadStatus?: string[];
}

export function useProgramAdminFaculty(params?: FacultyFilters) {
  return useQuery<ApiResponse<PaginatedResponse<Faculty>>>({
    queryKey: [...QUERY_KEY, params],
    queryFn: async () => {
      const queryParams = new URLSearchParams();

      if (params?.search) queryParams.append("search", params.search);
      if (params?.page !== undefined) queryParams.append("page", params.page.toString());
      if (params?.size) queryParams.append("size", params.size.toString());
      if (params?.sortBy) queryParams.append("sort", `${params.sortBy},${params.sortDirection || "DESC"}`);

      // Add array filters
      if (params?.status?.length) {
        params.status.forEach(s => queryParams.append("status", s));
      }
      if (params?.designation?.length) {
        params.designation.forEach(d => queryParams.append("designation", d));
      }
      if (params?.type?.length) {
        params.type.forEach(t => queryParams.append("type", t));
      }
      if (params?.degreeLevel?.length) {
        params.degreeLevel.forEach(d => queryParams.append("degreeLevel", d));
      }
      if (params?.loadStatus?.length) {
        params.loadStatus.forEach(l => queryParams.append("loadStatus", l));
      }

      const response = await api.get(`${BASE_URL}?${queryParams.toString()}`);
      return response.data;
    },
  });
}

export function useProgramAdminSecondaryFaculty(params?: FacultyFilters) {
  return useQuery<ApiResponse<PaginatedResponse<Faculty>>>({
    queryKey: [...QUERY_KEY, "secondary", params],
    queryFn: async () => {
      const queryParams = new URLSearchParams();

      if (params?.search) queryParams.append("search", params.search);
      if (params?.page !== undefined) queryParams.append("page", params.page.toString());
      if (params?.size) queryParams.append("size", params.size.toString());
      if (params?.sortBy) queryParams.append("sort", `${params.sortBy},${params.sortDirection || "DESC"}`);

      // Add array filters
      if (params?.status?.length) {
        params.status.forEach(s => queryParams.append("status", s));
      }
      if (params?.designation?.length) {
        params.designation.forEach(d => queryParams.append("designation", d));
      }
      if (params?.type?.length) {
        params.type.forEach(t => queryParams.append("type", t));
      }
      if (params?.degreeLevel?.length) {
        params.degreeLevel.forEach(d => queryParams.append("degreeLevel", d));
      }
      if (params?.loadStatus?.length) {
        params.loadStatus.forEach(l => queryParams.append("loadStatus", l));
      }

      const response = await api.get(`${BASE_URL}/secondary?${queryParams.toString()}`);
      return response.data;
    },
  });
}

export function useProgramAdminFacultyById(id: string) {
  return useQuery<ApiResponse<Faculty>>({
    queryKey: [...QUERY_KEY, "single", id],
    queryFn: async () => {
      const response = await api.get(`/faculty/${id}`);
      return response.data;
    },
    enabled: !!id,
  });
}