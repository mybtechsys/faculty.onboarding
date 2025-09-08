import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { InstituteData } from "@/app/dashboard/institutes/data/schema";

interface InstitutesResponse {
  success: boolean;
  data: {
    content: InstituteData[];
    totalElements: number;
    totalPages: number;
    size: number;
    number: number;
  };
}

export function useInstitutes() {
  return useQuery<InstituteData[]>({
    queryKey: ["institutes", "options"],
    queryFn: async () => {
      const response = await axios.get<InstitutesResponse>("/api/institutes", {
        params: { size: 100, sortBy: "name", status: "ACTIVE" }, // Get up to 100 ACTIVE institutes
      });
      return response.data.data.content;
    },
  });
}