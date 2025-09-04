"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { usePaginatedQuery } from "@/hooks/use-paginated-query";
import { PaginationParams } from "@/lib/types/pagination";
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
export function useRoomsPaginated(params?: PaginationParams & {
  status?: string[];
  isLecture?: boolean;
  isLaboratory?: boolean;
  instituteId?: string;
  search?: string;
}) {
  // Build query parameters
  const queryParams = new URLSearchParams();
  if (params) {
    if (params.page !== undefined) queryParams.append('page', params.page.toString());
    if (params.size !== undefined) queryParams.append('size', params.size.toString());
    if (params.sortBy) queryParams.append('sortBy', params.sortBy);
    if (params.sortDirection) queryParams.append('sortDirection', params.sortDirection);
    if (params.status && params.status.length > 0) {
      params.status.forEach(s => queryParams.append('status', s));
    }
    if (params.isLecture !== undefined) queryParams.append('isLecture', params.isLecture.toString());
    if (params.isLaboratory !== undefined) queryParams.append('isLaboratory', params.isLaboratory.toString());
    if (params.instituteId) queryParams.append('instituteId', params.instituteId);
    if (params.search) queryParams.append('search', params.search);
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