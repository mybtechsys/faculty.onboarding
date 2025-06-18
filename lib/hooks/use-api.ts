import {
  useQuery,
  useMutation,
  useQueryClient,
  UseQueryOptions,
  UseMutationOptions,
} from "@tanstack/react-query";
import {
  axiosGet,
  axiosPost,
  axiosPut,
  axiosDelete,
  axiosPatch,
} from "../utils/axiosUtil";
import { useUIStore } from "../store";
import { toast } from "sonner";

// Generic CRUD hooks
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
        const { data } = await axiosGet<T[]>(`/${endpoint}`);
        setError(null);
        return data;
      } catch (error: any) {
        setError(error.response?.data?.message || "An error occurred");
        throw error;
      } finally {
        setLoading(false);
      }
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
    retry: 1,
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
        const { data } = await axiosGet<T>(`/${endpoint}/${id}`);
        setError(null);
        return data;
      } catch (error: any) {
        setError(error.response?.data?.message || "An error occurred");
        throw error;
      } finally {
        setLoading(false);
      }
    },
    enabled: !!id,
    staleTime: 1000 * 60 * 5,
    retry: 1,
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
        const { data: response } = await axiosPost<T>(`/${endpoint}`, data);
        setError(null);
        return response;
      } catch (error: any) {
        setError(error.response?.data?.message || "An error occurred");
        throw error;
      } finally {
        setLoading(false);
      }
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [endpoint] });
      toast.success("Item created successfully");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Failed to create item");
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
        const { data: response } = await axiosPut<T>(
          `/${endpoint}/${id}`,
          data
        );
        setError(null);
        return response;
      } catch (error: any) {
        setError(error.response?.data?.message || "An error occurred");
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
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Failed to update item");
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
        const { data } = await axiosDelete<T>(`/${endpoint}/${id}`);
        setError(null);
        return data;
      } catch (error: any) {
        setError(error.response?.data?.message || "An error occurred");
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
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Failed to delete item");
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
        const { data } = await axiosPatch<T>(
          `/${endpoint}/${id}/toggle-status`
        );
        setError(null);
        return data;
      } catch (error: any) {
        setError(error.response?.data?.message || "An error occurred");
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
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Failed to update status");
    },
    ...options,
  });
}

// Specific entity hooks
export const useFaculty = () => ({
  list: () => useGetList("faculty"),
  getById: (id: string) => useGetById("faculty", id),
  create: () => useCreate("faculty"),
  update: () => useUpdate("faculty"),
  delete: () => useDelete("faculty"),
  toggleStatus: () => useToggleStatus("faculty"),
});

export const useInstitutes = () => ({
  list: () => useGetList("institutes"),
  getById: (id: string) => useGetById("institutes", id),
  create: () => useCreate("institutes"),
  update: () => useUpdate("institutes"),
  delete: () => useDelete("institutes"),
  toggleStatus: () => useToggleStatus("institutes"),
});

export const useUsers = () => ({
  list: () => useGetList("users"),
  getById: (id: string) => useGetById("users", id),
  create: () => useCreate("users"),
  update: () => useUpdate("users"),
  delete: () => useDelete("users"),
});

export const usePrograms = () => ({
  list: () => useGetList("programs"),
  getById: (id: string) => useGetById("programs", id),
  create: () => useCreate("programs"),
  update: () => useUpdate("programs"),
  delete: () => useDelete("programs"),
});

export const useSubjects = () => ({
  list: () => useGetList("subjects"),
  getById: (id: string) => useGetById("subjects", id),
  create: () => useCreate("subjects"),
  update: () => useUpdate("subjects"),
  delete: () => useDelete("subjects"),
});

export const useRooms = () => ({
  list: () => useGetList("rooms"),
  getById: (id: string) => useGetById("rooms", id),
  create: () => useCreate("rooms"),
  update: () => useUpdate("rooms"),
  delete: () => useDelete("rooms"),
});

export const useSchedules = () => ({
  list: () => useGetList("schedule"),
  getById: (id: string) => useGetById("schedule", id),
  create: () => useCreate("schedule"),
  update: () => useUpdate("schedule"),
  delete: () => useDelete("schedule"),
});

export const useSections = () => ({
  list: () => useGetList("sections"),
  getById: (id: string) => useGetById("sections", id),
  create: () => useCreate("sections"),
  update: () => useUpdate("sections"),
  delete: () => useDelete("sections"),
});

export const useCurriculum = () => ({
  list: () => useGetList("curriculum"),
  getById: (id: string) => useGetById("curriculum", id),
  create: () => useCreate("curriculum"),
  update: () => useUpdate("curriculum"),
  delete: () => useDelete("curriculum"),
});

export const useCourses = () => ({
  list: () => useGetList("courses"),
  getById: (id: string) => useGetById("courses", id),
  create: () => useCreate("courses"),
  update: () => useUpdate("courses"),
  delete: () => useDelete("courses"),
});
