"use client";

import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import api from "@/lib/api";
import { PaginationParams, ApiPaginatedResponse, PaginatedResponse } from "@/lib/types/pagination";

interface UsePaginatedQueryOptions<T> {
  endpoint: string;
  queryKey: (string | number | Record<string, any>)[];
  params?: PaginationParams;
  transformData?: (data: any) => T;
  enabled?: boolean;
  staleTime?: number;
}

export function usePaginatedQuery<T>({
  endpoint,
  queryKey,
  params,
  transformData,
  enabled = true,
  staleTime = 1000 * 60 * 5, // 5 minutes
}: UsePaginatedQueryOptions<T>) {
  
  return useQuery<PaginatedResponse<T>>({
    queryKey: [...queryKey, params],
    queryFn: async () => {
      const queryParams = new URLSearchParams({
        page: params?.page?.toString() || '0',
        size: params?.size?.toString() || '10',
        ...(params?.sortBy && { sortBy: params.sortBy }),
        ...(params?.sortDirection && { sortDirection: params.sortDirection }),
      });


      // Add search parameter
      if (params?.search && params.search.trim()) {
        queryParams.append('search', params.search.trim());
      }

      // Add any additional direct parameters (like curriculumId)
      const knownParams = ['page', 'size', 'sortBy', 'sortDirection', 'search', 'filters'];
      if (params) {
        Object.entries(params).forEach(([key, value]) => {
          if (!knownParams.includes(key) && value !== null && value !== undefined) {
            queryParams.append(key, String(value));
          }
        });
      }

      // Add filter parameters
      if (params?.filters) {
        Object.entries(params.filters).forEach(([key, value]) => {
          if (Array.isArray(value) && value.length > 0) {
            // Backend now supports multiple values for filters
            value.forEach(v => {
              queryParams.append(key, v);
            });
          } else if (value && !Array.isArray(value)) {
            queryParams.append(key, value);
          }
        });
      }

      const fullUrl = `${endpoint}?${queryParams}`;
      const response = await api.get<ApiPaginatedResponse<T>>(fullUrl);
      const data = response.data;
      

      if (data?.success && data?.data) {
        // Transform each item if transformer is provided
        if (transformData && Array.isArray(data.data.content)) {
          return {
            ...data.data,
            content: data.data.content.map(transformData)
          };
        }
        return data.data;
      }

      // Fallback for unexpected response format
      console.warn("Unexpected paginated response format:", data);
      return {
        content: [],
        totalElements: 0,
        totalPages: 0,
        number: 0,
        size: params?.size || 10,
        first: true,
        last: true,
        numberOfElements: 0,
        empty: true
      };
    },
    enabled,
    staleTime, // Use the provided staleTime (default 5 minutes)
    retry: 1,
    refetchOnWindowFocus: false,
  });
}