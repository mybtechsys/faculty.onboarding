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
      try {
        const response = await axios.get<ApiResponse<FacultyData[]>>("/api/faculty/program-directors");
        
        // Debug logging
        console.log("Program Directors API Response:", response.data);
        
        // Handle the response structure
        const directors = response.data?.data || response.data || [];
        
        // Ensure we return an array
        if (Array.isArray(directors)) {
          console.log("Program Directors loaded:", directors.length, "directors");
          return directors;
        }
        
        console.warn("Program Directors API returned non-array data:", directors);
        return [];
      } catch (error) {
        console.error("Error fetching program directors:", error);
        throw error;
      }
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
    retry: 1,
  });
}  