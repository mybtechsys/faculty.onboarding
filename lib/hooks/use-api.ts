import {
  useQuery,
  useMutation,
  useQueryClient,
  UseQueryOptions,
  UseMutationOptions,
} from "@tanstack/react-query";
import { useUIStore } from "../store";
import { toast } from "sonner";
import { apiClient } from "@/lib/api";

// Base hooks
export function useGetList<T>(
  endpoint: string,
  options?: Omit<UseQueryOptions<T[]>, "queryKey" | "queryFn">
) {
  const { setLoading, setError } = useUIStore();

  return useQuery<T[]>({
    queryKey: [endpoint],
    queryFn: async () => {
      setLoading(true);
      try {
        const data = await apiClient.get<T[]>(`/${endpoint}`);
        setError(null);
        return data;
      } catch (error: unknown) {
        const errorMessage =
          error instanceof Error ? error.message : "An error occurred";
        setError(errorMessage);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    staleTime: 5 * 60 * 1000,
    ...options,
  });
}

export function useGetById<T>(
  endpoint: string,
  id: string,
  options?: Omit<UseQueryOptions<T>, "queryKey" | "queryFn">
) {
  const { setLoading, setError } = useUIStore();

  return useQuery<T>({
    queryKey: [endpoint, id],
    queryFn: async () => {
      setLoading(true);
      try {
        const data = await apiClient.get<T>(`/${endpoint}/${id}`);
        setError(null);
        return data;
      } catch (error: unknown) {
        const errorMessage =
          error instanceof Error ? error.message : "An error occurred";
        setError(errorMessage);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
    ...options,
  });
}

export function useCreate<T, K = T>(
  endpoint: string,
  options?: UseMutationOptions<T, Error, K>
) {
  const queryClient = useQueryClient();
  const { setLoading, setError } = useUIStore();

  return useMutation<T, Error, K>({
    mutationFn: async (data: K) => {
      setLoading(true);
      try {
        const response = await apiClient.post<T>(`/${endpoint}`, data);
        setError(null);
        return response;
      } catch (error: unknown) {
        const errorMessage =
          error instanceof Error ? error.message : "An error occurred";
        setError(errorMessage);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [endpoint] });
      toast.success("Item created successfully");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to create item");
    },
    ...options,
  });
}

export function useUpdate<T, K = T>(
  endpoint: string,
  options?: UseMutationOptions<T, Error, { id: string; data: K }>
) {
  const queryClient = useQueryClient();
  const { setLoading, setError } = useUIStore();

  return useMutation<T, Error, { id: string; data: K }>({
    mutationFn: async ({ id, data }) => {
      setLoading(true);
      try {
        const response = await apiClient.put<T>(`/${endpoint}/${id}`, data);
        setError(null);
        return response;
      } catch (error: unknown) {
        const errorMessage =
          error instanceof Error ? error.message : "An error occurred";
        setError(errorMessage);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: [endpoint] });
      queryClient.invalidateQueries({ queryKey: [endpoint, variables.id] });
      toast.success("Item updated successfully");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to update item");
    },
    ...options,
  });
}

export function useDelete<T = void>(
  endpoint: string,
  options?: UseMutationOptions<T, Error, string>
) {
  const queryClient = useQueryClient();
  const { setLoading, setError } = useUIStore();

  return useMutation<T, Error, string>({
    mutationFn: async (id: string) => {
      setLoading(true);
      try {
        const data = await apiClient.delete<T>(`/${endpoint}/${id}`);
        setError(null);
        return data;
      } catch (error: unknown) {
        const errorMessage =
          error instanceof Error ? error.message : "An error occurred";
        setError(errorMessage);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    onSuccess: (data, id) => {
      queryClient.invalidateQueries({ queryKey: [endpoint] });
      queryClient.removeQueries({ queryKey: [endpoint, id] });
      toast.success("Item deleted successfully");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to delete item");
    },
    ...options,
  });
}

export function useToggleStatus<T>(
  endpoint: string,
  options?: UseMutationOptions<T, Error, string>
) {
  const queryClient = useQueryClient();
  const { setLoading, setError } = useUIStore();

  return useMutation<T, Error, string>({
    mutationFn: async (id: string) => {
      setLoading(true);
      try {
        const data = await apiClient.patch<T>(
          `/${endpoint}/${id}/toggle-status`
        );
        setError(null);
        return data;
      } catch (error: unknown) {
        const errorMessage =
          error instanceof Error ? error.message : "An error occurred";
        setError(errorMessage);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    onSuccess: (data, id) => {
      queryClient.invalidateQueries({ queryKey: [endpoint] });
      queryClient.invalidateQueries({ queryKey: [endpoint, id] });
      toast.success("Status updated successfully");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to update status");
    },
    ...options,
  });
}
