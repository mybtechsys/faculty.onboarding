"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { toast } from "sonner";

const BASE_URL = "/faculty";

export function useAvailableSections(facultyId?: string) {
  return useQuery({
    queryKey: ["faculty", facultyId, "available-sections"],
    queryFn: async () => {
      if (!facultyId) return [];
      const response = await api.get(`${BASE_URL}/${facultyId}/available-sections`);
      return response.data?.data || response.data;
    },
    enabled: !!facultyId,
  });
}

export function useLinkedSections(facultyId?: string) {
  return useQuery({
    queryKey: ["faculty", facultyId, "sections"],
    queryFn: async () => {
      const response = await api.get(`${BASE_URL}/${facultyId}/sections`);
      return response.data?.data || response.data;
    },
    enabled: !!facultyId,
  });
}

export function useCreatedSections(facultyId?: string) {
  return useQuery({
    queryKey: ["faculty", facultyId, "created-sections"],
    queryFn: async () => {
      const response = await api.get(`${BASE_URL}/${facultyId}/created-sections`);
      return response.data?.data || response.data;
    },
    enabled: !!facultyId,
  });
}

export function useLinkSections() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ facultyId, sectionIds }: { facultyId: string; sectionIds: string[] }) => {
      const response = await api.post(`${BASE_URL}/${facultyId}/sections`, sectionIds);
      return response.data?.data || response.data;
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["faculty"] });
      queryClient.invalidateQueries({ queryKey: ["faculty", variables.facultyId, "sections"] });
      toast.success("Sections linked successfully");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Failed to link sections");
    },
  });
}

export function useUnlinkSection() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ facultyId, sectionId }: { facultyId: string; sectionId: string }) => {
      const response = await api.delete(`${BASE_URL}/${facultyId}/sections/${sectionId}`);
      return response.data?.data || response.data;
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["faculty"] });
      queryClient.invalidateQueries({ queryKey: ["faculty", variables.facultyId, "sections"] });
      toast.success("Section unlinked successfully");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Failed to unlink section");
    },
  });
}