"use client";

import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import type { SectionData } from "../data/schema";

const BASE_URL = "/sections";

export function useSectionsSearch(query: string, enabled: boolean = true) {
  return useQuery<SectionData[]>({
    queryKey: ["sections", "search", query],
    queryFn: async () => {
      if (!query) {
        // If no query, return empty array
        return [];
      }
      const response = await api.get(`${BASE_URL}/search?query=${encodeURIComponent(query)}`);
      const data = response.data;
      
      // Handle API response wrapper
      if (data && data.data) {
        return data.data;
      }
      
      return data || [];
    },
    enabled: enabled && !!query,
    staleTime: 1000 * 60 * 5,
    retry: 1,
  });
}