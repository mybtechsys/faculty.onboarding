"use client";

import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";

export function useForwardedSubjectDetails(forwardId: string) {
  return useQuery({
    queryKey: ["forwarded-subject", forwardId],
    queryFn: async () => {
      const response = await api.get(`/forwarded-subjects/${forwardId}`);
      return response.data?.data || response.data;
    },
    enabled: !!forwardId,
  });
}