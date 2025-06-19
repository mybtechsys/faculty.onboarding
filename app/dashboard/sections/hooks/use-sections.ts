"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { Section } from "../page";

const BASE_URL = "/api/sections";
const QUERY_KEY = ["sections"];

export function useSections() {
  return useQuery<Section[]>({
    queryKey: QUERY_KEY,
    queryFn: async () => {
      const response = await fetch(BASE_URL);
      if (!response.ok) throw new Error("Failed to fetch sections");
      return response.json();
    },
    staleTime: 1000 * 60 * 5,
    retry: 1,
  });
}

export function useCreateSection() {
  const queryClient = useQueryClient();
  return useMutation<Section, Error, Omit<Section, "id">>({
    mutationFn: async (sectionData) => {
      const response = await fetch(BASE_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(sectionData),
      });
      if (!response.ok) throw new Error("Failed to create section");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
  });
}

export function useUpdateSection() {
  const queryClient = useQueryClient();
  return useMutation<Section, Error, Section>({
    mutationFn: async (sectionData) => {
      const response = await fetch(`${BASE_URL}/${sectionData.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(sectionData),
      });
      if (!response.ok) throw new Error("Failed to update section");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
  });
}

export function useDeleteSection() {
  const queryClient = useQueryClient();
  return useMutation<void, Error, string>({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/sections?id=${id}`, { method: "DELETE" });
      if (!response.ok) throw new Error("Failed to delete section");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
  });
} 