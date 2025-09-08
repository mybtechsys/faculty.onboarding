"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { usePaginatedQuery } from "@/hooks/use-paginated-query";
import { PaginationParams } from "@/lib/types/pagination";
import { toast } from "sonner";
import type { 
  CourseData, 
  CreateCourseRequest, 
  UpdateCourseRequest,
  CourseListResponse,
  CourseResponse 
} from "../data/schema";

const BASE_URL = "/courses"; // Points to Next.js API route
const QUERY_KEY = ["courses"];

// Get all courses
export function useCourses() {
  return useQuery<CourseData[]>({
    queryKey: QUERY_KEY,
    queryFn: async () => {
      try {
        const response = await api.get(BASE_URL);
        const data = response.data;
        
        // Handle wrapped response with data.content property (Spring Boot Page)
        if (data && data.data && Array.isArray(data.data.content)) {
          return data.data.content.map((course: any) => ({
            ...course,
            status: course.status || 'INACTIVE'
          }));
        }
        // Handle direct array response
        if (Array.isArray(data)) {
          return data;
        }
        // Handle wrapped response with data property
        if (data && Array.isArray(data.data)) {
          return data.data;
        }
        // Handle wrapped response with content property
        if (data && Array.isArray(data.content)) {
          return data.content;
        }
        
        console.warn("Unexpected courses data format:", data);
        return [];
      } catch (error) {
        console.error("Error fetching courses:", error);
        throw error;
      }
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
    retry: 1,
    refetchOnWindowFocus: false,
  });
}

// Get single course
export function useCourse(id: string) {
  return useQuery<CourseData>({
    queryKey: [...QUERY_KEY, id],
    queryFn: async () => {
      const { data } = await api.get<CourseResponse>(`${BASE_URL}/${id}`);
      if (!data.data) {
        throw new Error("Course not found");
      }
      return data.data;
    },
    enabled: !!id,
    staleTime: 1000 * 60 * 5,
    retry: 1,
    refetchOnWindowFocus: false,
  });
}

// Create course
export function useCreateCourse() {
  const queryClient = useQueryClient();

  return useMutation<CourseData, Error, CreateCourseRequest>({
    mutationFn: async (newCourse) => {
      const { data } = await api.post<CourseResponse>(BASE_URL, newCourse);
      if (!data.data) {
        throw new Error(data.message || "Failed to create course");
      }
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
    onError: (error: any) => {
      console.error("Failed to create course:", error);
      // Extract error message from response
      const errorMessage = 
        error.response?.data?.message || 
        error.message || 
        "Failed to create course";
      throw new Error(errorMessage);
    },
  });
}

// Update course
export function useUpdateCourse() {
  const queryClient = useQueryClient();

  return useMutation<CourseData, Error, { id: string; data: UpdateCourseRequest }>({
    mutationFn: async ({ id, data }) => {
      const response = await api.put<CourseResponse>(`${BASE_URL}/${id}`, data);
      if (!response.data.data) {
        throw new Error(response.data.message || "Failed to update course");
      }
      return response.data.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: [...QUERY_KEY, variables.id] });
    },
    onError: (error: any) => {
      console.error("Failed to update course:", error);
      // Extract error message from response
      const errorMessage = 
        error.response?.data?.message || 
        error.message || 
        "Failed to update course";
      throw new Error(errorMessage);
    },
  });
}

// Delete course
export function useDeleteCourse() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: async (id) => {
      await api.delete(`${BASE_URL}/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
    onError: (error: any) => {
      console.error("Failed to delete course:", error);
      // Extract error message from response
      const errorMessage = 
        error.response?.data?.message || 
        error.message || 
        "Failed to delete course";
      throw new Error(errorMessage);
    },
  });
}

// Toggle course status
export function useToggleCourseStatus() {
  const queryClient = useQueryClient();

  return useMutation<CourseData, Error, string>({
    mutationFn: async (id) => {
      const { data } = await api.patch<CourseResponse>(`${BASE_URL}/${id}/toggle-status`);
      if (!data.data) {
        throw new Error(data.message || "Failed to toggle course status");
      }
      return data.data;
    },
    onSuccess: (data, id) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: [...QUERY_KEY, id] });
      toast.success("Course status updated successfully");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to update course status");
    },
  });
}

// Get paginated courses
export function useCoursesPaginated(params?: PaginationParams & { curriculumId?: string | null }) {
  // Build query params with curriculum filter
  const queryParams = {
    ...params,
    ...(params?.curriculumId && { curriculumId: params.curriculumId })
  };
  
  return usePaginatedQuery({
    endpoint: BASE_URL,
    queryKey: QUERY_KEY,
    params: queryParams,
  });
}