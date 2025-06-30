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
    queryKey: [...queryKey, JSON.stringify(params)],
    queryFn: async () => {
      const queryParams = new URLSearchParams({
        page: params?.page?.toString() || '0',
        size: params?.size?.toString() || '10',
        ...(params?.sortBy && { sortBy: params.sortBy }),
        ...(params?.sortDirection && { sortDirection: params.sortDirection }),
      });

      // Add filter parameters
      if (params?.filters) {
        console.log('Adding filters to query:', params.filters);
        Object.entries(params.filters).forEach(([key, value]) => {
          if (Array.isArray(value) && value.length > 0) {
            value.forEach(v => {
              queryParams.append(`filter.${key}`, v);
              console.log(`Added filter: filter.${key}=${v}`);
            });
          } else if (value && !Array.isArray(value)) {
            queryParams.append(`filter.${key}`, value);
            console.log(`Added filter: filter.${key}=${value}`);
          }
        });
      }
      
      console.log('Final query URL:', `${endpoint}?${queryParams}`);

      const response = await api.get<ApiPaginatedResponse<T>>(`${endpoint}?${queryParams}`);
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
    staleTime: 0, // Always fetch fresh data for immediate filter updates
    retry: 1,
    refetchOnWindowFocus: false,
  });
}