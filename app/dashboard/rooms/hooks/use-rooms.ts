"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { usePaginatedQuery } from "@/hooks/use-paginated-query";
import { PaginationParams } from "@/lib/types/pagination";
import { toast } from "sonner";
import type {
  RoomData,
  CreateRoomRequest,
  UpdateRoomRequest,
  RoomListResponse,
  RoomResponse
} from "../data/schema";

const BASE_URL = "/rooms"; // Points to Next.js API route
const QUERY_KEY = ["rooms"];

// Get all rooms
export function useRooms() {
  return useQuery<RoomData[]>({
    queryKey: QUERY_KEY,
    queryFn: async () => {
      try {
        const response = await api.get(BASE_URL);
        const data = response.data;
        
        // Handle wrapped response with data.content property (Spring Boot Page)
        if (data && data.data && Array.isArray(data.data.content)) {
          return data.data.content.map((room: any) => ({
            ...room,
            status: room.status || 'INACTIVE',
            lecture: room.lecture || false,
            lab: room.lab || false
          }));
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
        
        console.warn("Unexpected rooms data format:", data);
        return [];
      } catch (error) {
        console.error("Error fetching rooms:", error);
        throw error;
      }
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
    retry: 1,
    refetchOnWindowFocus: false,
  });
}

// Get single room
export function useRoom(id: string) {
  return useQuery<RoomData>({
    queryKey: [...QUERY_KEY, id],
    queryFn: async () => {
      const { data } = await api.get<RoomResponse>(`${BASE_URL}/${id}`);
      if (!data.data) {
        throw new Error("Room not found");
      }
      return data.data;
    },
    enabled: !!id,
    staleTime: 1000 * 60 * 5,
    retry: 1,
    refetchOnWindowFocus: false,
  });
}

// Create room
export function useCreateRoom() {
  const queryClient = useQueryClient();

  return useMutation<RoomData, Error, CreateRoomRequest>({
    mutationFn: async (newRoom) => {
      const { data } = await api.post<RoomResponse>(BASE_URL, newRoom);
      if (!data.data) {
        throw new Error(data.message || "Failed to create room");
      }
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
    onError: (error: any) => {
      console.error("Failed to create room:", error);
      // Extract error message from response
      const errorMessage = 
        error.response?.data?.message || 
        error.message || 
        "Failed to create room";
      throw new Error(errorMessage);
    },
  });
}

// Update room
export function useUpdateRoom() {
  const queryClient = useQueryClient();

  return useMutation<RoomData, Error, { id: string; data: UpdateRoomRequest }>({
    mutationFn: async ({ id, data }) => {
      const response = await api.put<RoomResponse>(`${BASE_URL}/${id}`, data);
      if (!response.data.data) {
        throw new Error(response.data.message || "Failed to update room");
      }
      return response.data.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: [...QUERY_KEY, variables.id] });
    },
    onError: (error: any) => {
      console.error("Failed to update room:", error);
      // Extract error message from response
      const errorMessage = 
        error.response?.data?.message || 
        error.message || 
        "Failed to update room";
      throw new Error(errorMessage);
    },
  });
}

// Delete room
export function useDeleteRoom() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: async (id) => {
      await api.delete(`${BASE_URL}/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
    onError: (error: any) => {
      console.error("Failed to delete room:", error);
      // Extract error message from response
      const errorMessage = 
        error.response?.data?.message || 
        error.message || 
        "Failed to delete room";
      throw new Error(errorMessage);
    },
  });
}

// Toggle room status
export function useToggleRoomStatus() {
  const queryClient = useQueryClient();

  return useMutation<RoomData, Error, string>({
    mutationFn: async (id) => {
      const { data } = await api.patch<RoomResponse>(`${BASE_URL}/${id}/toggle-status`);
      if (!data.data) {
        throw new Error(data.message || "Failed to toggle room status");
      }
      return data.data;
    },
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: [...QUERY_KEY, id] });
    },
    onError: (error: any) => {
      console.error("Failed to toggle room status:", error);
      // Extract error message from response
      const errorMessage = 
        error.response?.data?.message || 
        error.message || 
        "Failed to toggle room status";
      throw new Error(errorMessage);
    },
  });
}

// Get paginated rooms with filters
export function useRoomsPaginated(params?: PaginationParams) {
  return usePaginatedQuery<RoomData>({
    endpoint: BASE_URL,
    queryKey: QUERY_KEY,
    params,
  });
}

// Bulk import rooms
export function useBulkImportRooms() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: { rooms: Array<{
      roomNumber: string;
      roomType: string;
      location?: string;
      primaryInstitute: string;
      secondaryInstitute?: string;
      status?: string;
    }> }) => {
      const response = await api.post(`${BASE_URL}/bulk`, data);
      return response.data?.data || [];
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
    onError: (error: any) => {
      console.error("Failed to bulk import rooms:", error);
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Failed to bulk import rooms";
      throw new Error(errorMessage);
    },
  });
}

// Export rooms data
export function useExportRooms() {
  return {
    exportCurrentPage: (params: {
      page: number;
      size: number;
      sortBy: string;
      sortDirection: string;
      filters?: Record<string, any>;
    }) => {
      const queryParams = new URLSearchParams();
      queryParams.append("all", "false");
      queryParams.append("page", params.page.toString());
      queryParams.append("size", params.size.toString());
      queryParams.append("sortBy", params.sortBy);
      queryParams.append("sortDirection", params.sortDirection);

      // Add filters
      if (params.filters) {
        Object.entries(params.filters).forEach(([key, value]) => {
          if (Array.isArray(value)) {
            value.forEach((v) => queryParams.append(key, v));
          } else if (value) {
            queryParams.append(key, value.toString());
          }
        });
      }

      const url = `/api/rooms/export?${queryParams.toString()}`;
      const timestamp = new Date().toISOString().split("T")[0];
      const filename = `rooms_export_${timestamp}.csv`;

      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast.success("Export started - file will download shortly");
    },
    exportAll: (params: { filters?: Record<string, any> }) => {
      const queryParams = new URLSearchParams();
      queryParams.append("all", "true");

      // Add filters
      if (params.filters) {
        Object.entries(params.filters).forEach(([key, value]) => {
          if (Array.isArray(value)) {
            value.forEach((v) => queryParams.append(key, v));
          } else if (value) {
            queryParams.append(key, value.toString());
          }
        });
      }

      const url = `/api/rooms/export?${queryParams.toString()}`;
      const timestamp = new Date().toISOString().split("T")[0];
      const filename = `rooms_export_all_${timestamp}.csv`;

      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast.success("Export started - file will download shortly");
    },
  };
}