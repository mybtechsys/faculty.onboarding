"use client";

import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import { PaginationParams } from "@/lib/types/pagination";
import { ApiResponse, PaginatedResponse } from "@/lib/types/api";
import { Room } from "@/lib/types/entities";

const BASE_URL = "/program-administrator/rooms";
const QUERY_KEY = ["program-admin-rooms"];

interface RoomFilters extends PaginationParams {
  filters?: Record<string, any>;
}

export function useProgramAdminRooms(params?: RoomFilters) {
  return useQuery<ApiResponse<PaginatedResponse<Room>>>({
    queryKey: [...QUERY_KEY, params],
    queryFn: async () => {
      const queryParams = new URLSearchParams();

      if (params?.page !== undefined) queryParams.append("page", params.page.toString());
      if (params?.size) queryParams.append("size", params.size.toString());
      if (params?.sortBy) queryParams.append("sort", `${params.sortBy},${params.sortDirection || "DESC"}`);

      // Handle filters
      if (params?.filters) {
        // Handle search
        if (params.filters.search) {
          queryParams.append("search", params.filters.search);
        }

        // Handle array filters
        Object.entries(params.filters).forEach(([key, values]) => {
          if (key !== "search" && Array.isArray(values)) {
            values.forEach(value => queryParams.append(key, value));
          }
        });
      }

      const response = await api.get(`${BASE_URL}?${queryParams.toString()}`);
      return response.data;
    },
  });
}

export function useProgramAdminRoom(id: string) {
  return useQuery<ApiResponse<Room>>({
    queryKey: [...QUERY_KEY, "single", id],
    queryFn: async () => {
      const response = await api.get(`${BASE_URL}/${id}`);
      return response.data;
    },
    enabled: !!id,
  });
}