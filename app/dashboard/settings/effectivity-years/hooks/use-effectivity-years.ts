"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import type { EffectivityYear, CreateEffectivityYearInput, UpdateEffectivityYearInput } from "../types";

const BASE_URL = "/effectivity-years";
const QUERY_KEY = ["effectivity-years"];

// Get all effectivity years
export function useEffectivityYears() {
  return useQuery<EffectivityYear[]>({
    queryKey: QUERY_KEY,
    queryFn: async () => {
      const response = await api.get(`${BASE_URL}?size=100&sortBy=displayOrder&sortDirection=ASC`);
      const data = response.data?.data || response.data;
      
      // Handle paginated response
      if (data?.content) {
        return data.content;
      }
      
      return Array.isArray(data) ? data : [];
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

// Get active effectivity years
export function useActiveEffectivityYears() {
  return useQuery<EffectivityYear[]>({
    queryKey: [...QUERY_KEY, "active"],
    queryFn: async () => {
      const response = await api.get(`${BASE_URL}/active`);
      return response.data?.data || [];
    },
    staleTime: 1000 * 60 * 5,
  });
}

// Get current effectivity year
export function useCurrentEffectivityYear() {
  return useQuery<EffectivityYear | null>({
    queryKey: [...QUERY_KEY, "current"],
    queryFn: async () => {
      const response = await api.get(`${BASE_URL}/current`);
      return response.data?.data || null;
    },
    staleTime: 1000 * 60 * 5,
  });
}

// Create effectivity year
export function useCreateEffectivityYear() {
  const queryClient = useQueryClient();

  return useMutation<EffectivityYear, Error, Partial<CreateEffectivityYearInput>>({
    mutationFn: async (data) => {
      // Auto-generate year range from start and end years
      if (data.startYear && data.endYear) {
        data.yearRange = `${data.startYear}-${data.endYear}`;
      }

      // Ensure required fields have default values
      const payload = {
        ...data,
        isCurrent: data.isCurrent ?? false,
        status: data.status || "ACTIVE",
        displayOrder: data.displayOrder ?? 0,
      };

      const response = await api.post(BASE_URL, payload);
      return response.data?.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
  });
}

// Update effectivity year
export function useUpdateEffectivityYear() {
  const queryClient = useQueryClient();

  return useMutation<EffectivityYear, Error, { id: string; data: UpdateEffectivityYearInput }>({
    mutationFn: async ({ id, data }) => {
      // Auto-generate year range from start and end years
      if (data.startYear && data.endYear) {
        data.yearRange = `${data.startYear}-${data.endYear}`;
      }

      // Ensure optional fields maintain their defaults if not provided
      const payload = {
        ...data,
        isCurrent: data.isCurrent ?? false,
        status: data.status || "ACTIVE",
        displayOrder: data.displayOrder ?? 0,
      };

      const response = await api.put(`${BASE_URL}/${id}`, payload);
      return response.data?.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
  });
}

// Delete effectivity year
export function useDeleteEffectivityYear() {
  const queryClient = useQueryClient();
  
  return useMutation<void, Error, string>({
    mutationFn: async (id) => {
      await api.delete(`${BASE_URL}/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
  });
}

// Toggle status
export function useToggleEffectivityYearStatus() {
  const queryClient = useQueryClient();
  
  return useMutation<EffectivityYear, Error, string>({
    mutationFn: async (id) => {
      const response = await api.patch(`${BASE_URL}/${id}/toggle-status`);
      return response.data?.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
  });
}

// Set as current year
export function useSetCurrentYear() {
  const queryClient = useQueryClient();
  
  return useMutation<EffectivityYear, Error, string>({
    mutationFn: async (id) => {
      const response = await api.patch(`${BASE_URL}/${id}/set-current`);
      return response.data?.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
  });
}