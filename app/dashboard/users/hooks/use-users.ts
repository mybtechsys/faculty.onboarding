"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import type { UserData, CreateUserRequest, UpdateUserRequest, UserListResponse } from "../data/schema";

const BASE_URL = "/api/users";
const QUERY_KEY = ["users"];

// Transform backend status to frontend format
const transformStatus = (status: string): UserData["status"] => {
  return status.toLowerCase() as UserData["status"];
};

// Transform backend role to frontend format
const transformRole = (role: string): UserData["role"] => {
  return role.toLowerCase() as UserData["role"];
};

// Transform user data from backend to frontend format
const transformUserData = (user: any): UserData => {
  return {
    ...user,
    id: user.id?.toString() || "",
    status: transformStatus(user.status || "active"),
    role: transformRole(user.role || "user"),
  };
};

export function useUsers() {
  return useQuery<UserData[]>({
    queryKey: QUERY_KEY,
    queryFn: async () => {
      const response = await api.get<UserListResponse>(BASE_URL);
      console.log("Users API response:", response);
      
      // Handle different response formats
      let usersData: any[] = [];
      
      if (response.data) {
        if (Array.isArray(response.data)) {
          usersData = response.data;
        } else if (response.data.data) {
          if (Array.isArray(response.data.data)) {
            usersData = response.data.data;
          } else if (response.data.data.content && Array.isArray(response.data.data.content)) {
            usersData = response.data.data.content;
          }
        } else if (response.data.content && Array.isArray(response.data.content)) {
          usersData = response.data.content;
        }
      }
      
      return usersData.map(transformUserData);
    },
    staleTime: 1000 * 60 * 5,
    retry: 1,
  });
}

export function useUser(id: string) {
  return useQuery<UserData>({
    queryKey: [...QUERY_KEY, id],
    queryFn: async () => {
      const { data } = await api.get(`${BASE_URL}/${id}`);
      return transformUserData(data.data || data);
    },
    enabled: !!id,
  });
}

export function useCreateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (newUser: CreateUserRequest) => {
      const payload = {
        ...newUser,
        status: newUser.status.toUpperCase(),
        role: newUser.role.toUpperCase(),
      };
      const { data } = await api.post(BASE_URL, payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
  });
}

export function useUpdateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: UpdateUserRequest }) => {
      const payload = {
        ...data,
        status: data.status?.toUpperCase(),
        role: data.role?.toUpperCase(),
      };
      const response = await api.put(`${BASE_URL}/${id}`, payload);
      return response.data;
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
      await api.delete(`${BASE_URL}/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
  });
}

export function useToggleUserStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const response = await api.patch(`${BASE_URL}/${id}/toggle-status`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
  });
}
