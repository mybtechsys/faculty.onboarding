import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { FacultyData } from "@/app/dashboard/faculty/data/schema";

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export function useProgramDirectors() {
  return useQuery<FacultyData[]>({
    queryKey: ["faculty", "program-directors"],
    queryFn: async () => {
      const response = await axios.get<ApiResponse<FacultyData[]>>("/api/faculty/program-directors");
      return response.data.data ?? [];
    },
  });
}  