"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { toast } from "sonner";

const BASE_URL = "/forwarded-subjects";
const QUERY_KEY = ["forwarded-subjects"];

export function useForwardedSubjectsInbox(page = 0, size = 10) {
  return useQuery({
    queryKey: [...QUERY_KEY, "inbox", { page, size }],
    queryFn: async () => {
      const response = await api.get(`${BASE_URL}/inbox?page=${page}&size=${size}`);
      return response.data?.data || response.data;
    },
  });
}

export function useForwardedSubjectsSent(page = 0, size = 10) {
  return useQuery({
    queryKey: [...QUERY_KEY, "sent", { page, size }],
    queryFn: async () => {
      const response = await api.get(`${BASE_URL}/sent?page=${page}&size=${size}`);
      return response.data?.data || response.data;
    },
  });
}

export function useAllForwardedSubjects(page = 0, size = 10) {
  return useQuery({
    queryKey: [...QUERY_KEY, "all", { page, size }],
    queryFn: async () => {
      const response = await api.get(`${BASE_URL}/all?page=${page}&size=${size}`);
      return response.data?.data || response.data;
    },
  });
}

export function usePendingForwardsCount() {
  return useQuery({
    queryKey: [...QUERY_KEY, "pending-count"],
    queryFn: async () => {
      const response = await api.get(`${BASE_URL}/pending-count`);
      return response.data?.data || 0;
    },
    refetchInterval: 30000, // Refetch every 30 seconds
  });
}

export function useUpdateForwardStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ forwardId, status }: { forwardId: string; status: 'SCHEDULED' | 'REJECTED' }) => {
      const response = await api.patch(
        `${BASE_URL}/${forwardId}/status?status=${status}`
      );
      return response.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
      toast.success(
        variables.status === 'SCHEDULED'
          ? "Subject scheduled successfully"
          : "Subject forward rejected"
      );
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Failed to update status");
    },
  });
}

export function useRejectForward() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ forwardId, reason }: { forwardId: string; reason?: string }) => {
      const response = await api.patch(
        `${BASE_URL}/${forwardId}/status?status=REJECTED`,
        { rejectionReason: reason }
      );
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
      toast.success("Forward rejected");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Failed to reject forward");
    },
  });
}

// Get schedules for a specific section
export function useSectionSchedules(sectionId?: string) {
  return useQuery({
    queryKey: ["schedules", "section", sectionId],
    queryFn: async () => {
      if (!sectionId) return [];
      const response = await api.get(`/schedules/section/${sectionId}`);
      return response.data?.data || response.data || [];
    },
    enabled: !!sectionId,
  });
}

// Get ONLY SCHEDULED forwarded subjects - for Completed Assignments section
export function useCompletedForwardedSubjects(
  page = 0,
  size = 10,
  filters?: {
    search?: string;
  }
) {
  const queryParams = new URLSearchParams({
    page: page.toString(),
    size: size.toString(),
  });

  // Add search filter if provided
  if (filters?.search) {
    queryParams.append("search", filters.search);
  }

  return useQuery({
    queryKey: [...QUERY_KEY, "scheduled-only", { page, size, filters }],
    queryFn: async () => {
      // Use the dedicated scheduled-only endpoint that NEVER returns PENDING items
      console.log(`Making API call: ${BASE_URL}/scheduled-only?${queryParams.toString()}`);
      const response = await api.get(`${BASE_URL}/scheduled-only?${queryParams.toString()}`);
      console.log("API Response (scheduled only):", response.data);

      // The response is structured as { success, message, data: { content, totalElements, etc. } }
      const result = response.data?.data || response.data;
      console.log("Processed result:", result);

      return result;
    },
  });
}