"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { toast } from "sonner";

const BASE_URL = "/designations";
const QUERY_KEY = ["designations"];

export interface Designation {
  id: string;
  label: string;
  value: string;
  status: "ACTIVE" | "INACTIVE";
  isSystem: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateDesignationInput {
  label: string;
  value: string;
}

export interface UpdateDesignationInput {
  label?: string;
  value?: string;
  status?: "ACTIVE" | "INACTIVE";
}

// Get all designations (paginated)
export function useDesignations(page = 0, size = 10) {
  return useQuery({
    queryKey: [...QUERY_KEY, { page, size }],
    queryFn: async () => {
      const response = await api.get(`${BASE_URL}?page=${page}&size=${size}&sort=label,ASC`);
      return response.data?.data || response.data;
    },
  });
}

// Get all active designations (for dropdowns)
export function useActiveDesignations() {
  return useQuery({
    queryKey: [...QUERY_KEY, "active"],
    queryFn: async () => {
      const response = await api.get(`${BASE_URL}/active`);
      return response.data?.data || response.data;
    },
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
  });
}

// Get single designation
export function useDesignation(id?: string) {
  return useQuery({
    queryKey: [...QUERY_KEY, id],
    queryFn: async () => {
      const response = await api.get(`${BASE_URL}/${id}`);
      return response.data?.data || response.data;
    },
    enabled: !!id,
  });
}

// Create designation
export function useCreateDesignation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: CreateDesignationInput) => {
      const response = await api.post(BASE_URL, input);
      return response.data?.data || response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
      toast.success("Designation created successfully");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to create designation");
    },
  });
}

// Update designation
export function useUpdateDesignation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: UpdateDesignationInput }) => {
      const response = await api.put(`${BASE_URL}/${id}`, data);
      return response.data?.data || response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
      toast.success("Designation updated successfully");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to update designation");
    },
  });
}

// Delete designation
export function useDeleteDesignation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`${BASE_URL}/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
      toast.success("Designation deleted successfully");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to delete designation");
    },
  });
}

// Toggle designation status
export function useToggleDesignationStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.patch(`${BASE_URL}/${id}/toggle-status`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
      toast.success("Status updated successfully");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to update status");
    },
  });
}