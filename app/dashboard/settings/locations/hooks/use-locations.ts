"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { toast } from "sonner";
import type { Location, CreateLocationInput, UpdateLocationInput } from "../data/schema";

const BASE_URL = "/locations";
const QUERY_KEY = ["locations"];

export function useLocations(page = 0, size = 10) {
  return useQuery({
    queryKey: [...QUERY_KEY, { page, size }],
    queryFn: async () => {
      const response = await api.get(`${BASE_URL}?page=${page}&size=${size}`);
      return response.data?.data || response.data;
    },
  });
}

export function useActiveLocations() {
  return useQuery({
    queryKey: [...QUERY_KEY, "active"],
    queryFn: async () => {
      const response = await api.get(`${BASE_URL}/active`);
      return response.data?.data || response.data;
    },
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
  });
}

export function useLocation(id?: string) {
  return useQuery({
    queryKey: [...QUERY_KEY, id],
    queryFn: async () => {
      const response = await api.get(`${BASE_URL}/${id}`);
      return response.data?.data || response.data;
    },
    enabled: !!id,
  });
}

export function useCreateLocation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: CreateLocationInput) => {
      const response = await api.post(BASE_URL, input);
      return response.data?.data || response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
      toast.success("Location created successfully");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to create location");
    },
  });
}

export function useUpdateLocation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: UpdateLocationInput }) => {
      const response = await api.put(`${BASE_URL}/${id}`, data);
      return response.data?.data || response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
      toast.success("Location updated successfully");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to update location");
    },
  });
}

export function useDeleteLocation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`${BASE_URL}/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
      toast.success("Location deleted successfully");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to delete location");
    },
  });
}

export function useToggleLocationStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.patch(`${BASE_URL}/${id}/toggle-status`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
      toast.success("Location status toggled successfully");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to toggle location status");
    },
  });
}

export function useSetDefaultLocation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.patch(`${BASE_URL}/${id}/set-default`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
      toast.success("Location set as default successfully");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to set default location");
    },
  });
}
