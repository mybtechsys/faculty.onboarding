"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { toast } from "sonner";

const BASE_URL = "/forwarded-schedules";
const QUERY_KEY = ["forwarded-schedules"];

// Get inbox of forwarded schedules
export function useForwardedSchedulesInbox(page = 0, size = 10) {
  return useQuery({
    queryKey: [...QUERY_KEY, "inbox", { page, size }],
    queryFn: async () => {
      const response = await api.get(
        `${BASE_URL}?page=${page}&size=${size}`
      );
      return response.data?.data || response.data;
    },
  });
}

// Get sent forwards
export function useSentForwards(page = 0, size = 10) {
  return useQuery({
    queryKey: [...QUERY_KEY, "sent", { page, size }],
    queryFn: async () => {
      const response = await api.get(
        `${BASE_URL}?type=sent&page=${page}&size=${size}`
      );
      return response.data?.data || response.data;
    },
  });
}

// Get pending count for badge
export function usePendingForwardsCount() {
  return useQuery({
    queryKey: [...QUERY_KEY, "pending-count"],
    queryFn: async () => {
      const response = await api.get(`${BASE_URL}/pending-count`);
      return response.data?.data || 0;
    },
    refetchInterval: 30000, // Refresh every 30 seconds
  });
}

// Forward a schedule
export function useForwardSchedule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      originalScheduleId: string;
      targetInstituteId: string;
      assignedToId: string;
      notes?: string;
    }) => {
      const response = await api.post(BASE_URL, data);
      return response.data?.data || response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["schedules"] });
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
      toast.success("Schedule forwarded successfully");
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || "Failed to forward schedule";
      toast.error(message);
    },
  });
}

// Create schedule from forwarded template
export function useCreateFromForwarded() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      forwardId,
      data,
    }: {
      forwardId: string;
      data: any;
    }) => {
      const response = await api.post(
        `${BASE_URL}/${forwardId}/schedule`,
        data
      );
      return response.data?.data || response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ["schedules"] });
      toast.success("Schedule created successfully");
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || "Failed to create schedule";
      toast.error(message);
    },
  });
}

// Reject a forwarded schedule
export function useRejectForward() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      forwardId,
      reason,
    }: {
      forwardId: string;
      reason?: string;
    }) => {
      const response = await api.patch(
        `${BASE_URL}/${forwardId}/reject`,
        { reason }
      );
      return response.data?.data || response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
      toast.success("Forward rejected");
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || "Failed to reject forward";
      toast.error(message);
    },
  });
}