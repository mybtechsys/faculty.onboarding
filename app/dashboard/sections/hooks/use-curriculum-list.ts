"use client";

import { useQuery } from "@tanstack/react-query";
import type { CurriculumData } from "@/lib/types/api";

const BASE_URL = "/api/curriculum";
const QUERY_KEY = ["curriculum-list"];

interface UseCurriculumListOptions {
  enabled?: boolean;
}

export function useCurriculumList(options?: UseCurriculumListOptions) {
  const { enabled = true } = options || {};
  
  return useQuery<CurriculumData[]>({
    queryKey: QUERY_KEY,
    enabled,
    queryFn: async () => {
      // Add size parameter to get more results and filter by ACTIVE status
      const response = await fetch(`${BASE_URL}?size=100&status=ACTIVE&sortBy=effectivity&sortDirection=DESC`);
      if (!response.ok) throw new Error("Failed to fetch curriculum list");
      const data = await response.json();

      // Handle Spring Boot paginated response structure
      if (data && data.data && Array.isArray(data.data.content)) {
        return data.data.content;
      }

      // Handle direct array response
      if (Array.isArray(data)) {
        return data;
      }

      // Handle wrapped array response
      if (data && Array.isArray(data.data)) {
        return data.data;
      }

      return [];
    },
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
    retry: 1,
  });
}