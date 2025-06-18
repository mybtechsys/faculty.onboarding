"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type {
  FacultyData,
  CreateFacultyRequest,
  UpdateFacultyRequest,
} from "../data/schema";

const BASE_URL = "/api/faculty";
const QUERY_KEY = ["faculty"];

// Custom axios client for frontend API calls
const apiClient = {
  get: async (url: string) => {
    const response = await fetch(url);
    if (!response.ok) throw new Error("Failed to fetch");
    return response.json();
  },
  post: async (url: string, data: unknown) => {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error("Failed to create");
    return response.json();
  },
  put: async (url: string, data: unknown) => {
    const response = await fetch(url, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error("Failed to update");
    return response.json();
  },
  delete: async (url: string) => {
    const response = await fetch(url, { method: "DELETE" });
    if (!response.ok) throw new Error("Failed to delete");
    return response.json();
  },
  patch: async (url: string) => {
    const response = await fetch(url, { method: "PATCH" });
    if (!response.ok) throw new Error("Failed to update status");
    return response.json();
  },
};

export function useFaculty() {
  return useQuery<FacultyData[]>({
    queryKey: QUERY_KEY,
    queryFn: async () => {
      const data = await apiClient.get(BASE_URL);
      return data;
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
    retry: 1,
  });
}

export function useFacultyById(id: string) {
  return useQuery<FacultyData>({
    queryKey: [...QUERY_KEY, id],
    queryFn: async () => {
      const data = await apiClient.get(`${BASE_URL}/${id}`);
      return data;
    },
    staleTime: 1000 * 60 * 5,
    retry: 1,
    enabled: !!id,
  });
}

export function useCreateFaculty() {
  const queryClient = useQueryClient();

  return useMutation<FacultyData, Error, CreateFacultyRequest>({
    mutationFn: async (facultyData: CreateFacultyRequest) => {
      const data = await apiClient.post(BASE_URL, facultyData);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
      toast.success("Faculty member created successfully");
    },
    onError: (error: Error) => {
      toast.error(`Failed to create faculty: ${error.message}`);
    },
  });
}

export function useUpdateFaculty() {
  const queryClient = useQueryClient();

  return useMutation<FacultyData, Error, UpdateFacultyRequest>({
    mutationFn: async (facultyData: UpdateFacultyRequest) => {
      const data = await apiClient.put(
        `${BASE_URL}/${facultyData.id}`,
        facultyData
      );
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
      toast.success("Faculty member updated successfully");
    },
    onError: (error: Error) => {
      toast.error(`Failed to update faculty: ${error.message}`);
    },
  });
}

export function useDeleteFaculty() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: async (id: string) => {
      await apiClient.delete(`${BASE_URL}/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
      toast.success("Faculty member deleted successfully");
    },
    onError: (error: Error) => {
      toast.error(`Failed to delete faculty: ${error.message}`);
    },
  });
}

export function useToggleFacultyStatus() {
  const queryClient = useQueryClient();

  return useMutation<FacultyData, Error, string>({
    mutationFn: async (id: string) => {
      const data = await apiClient.patch(`${BASE_URL}/${id}/toggle-status`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
      toast.success("Faculty status updated successfully");
    },
    onError: (error: Error) => {
      toast.error(`Failed to update status: ${error.message}`);
    },
  });
}
