"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import client from "@/lib/utils/axiosUtil";

export interface User {
  id: string;
  code: string;
  name: string;
  position: string;
  institute: string;
  status: "active" | "inactive";
}

const BASE_URL = "/api/users";
const QUERY_KEY = ["users"];

export function useUsers() {
  return useQuery<User[]>({
    queryKey: QUERY_KEY,
    queryFn: async () => {
      const { data } = await client.get(BASE_URL);
      return data;
    },
    staleTime: 1000 * 60 * 5,
    retry: 1,
  });
}

export function useAddUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (newUser: Omit<User, "id">) => {
      const { data } = await client.post<User>(BASE_URL, newUser);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
  });
}

export function useDeleteUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await client.delete(`/api/users?id=${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
  });
} 