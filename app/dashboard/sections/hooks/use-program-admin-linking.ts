"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { toast } from "sonner";

const BASE_URL = "/sections";

export function useAvailableProgramAdmins(sectionId?: string) {
  return useQuery({
    queryKey: ["program-admins", "available", sectionId],
    queryFn: async () => {
      if (!sectionId) return [];
      const response = await api.get(`${BASE_URL}/${sectionId}/available-program-admins`);
      return response.data?.data || response.data;
    },
    enabled: !!sectionId,
  });
}

export function useLinkedProgramAdmins(sectionId?: string) {
  return useQuery({
    queryKey: ["sections", sectionId, "program-admins"],
    queryFn: async () => {
      const response = await api.get(`${BASE_URL}/${sectionId}/program-admins`);
      return response.data?.data || response.data;
    },
    enabled: !!sectionId,
  });
}

export function useLinkProgramAdmins() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ sectionId, adminIds }: { sectionId: string; adminIds: string[] }) => {
      const response = await api.post(`${BASE_URL}/${sectionId}/program-admins`, adminIds);
      return response.data?.data || response.data;
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["sections"] });
      queryClient.invalidateQueries({ queryKey: ["sections", variables.sectionId, "program-admins"] });
      toast.success("Program administrator linked successfully");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Failed to link program administrator");
    },
  });
}

export function useUnlinkProgramAdmin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ sectionId, adminId }: { sectionId: string; adminId: string }) => {
      const response = await api.delete(`${BASE_URL}/${sectionId}/program-admins/${adminId}`);
      return response.data?.data || response.data;
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["sections"] });
      queryClient.invalidateQueries({ queryKey: ["sections", variables.sectionId, "program-admins"] });
      toast.success("Program administrator unlinked successfully");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Failed to unlink program administrator");
    },
  });
}