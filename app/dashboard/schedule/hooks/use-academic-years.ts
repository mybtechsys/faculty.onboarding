import { useQuery } from "@tanstack/react-query";

async function fetchAcademicYears(): Promise<string[]> {
  const response = await fetch("/api/sections/academic-years");
  
  if (!response.ok) {
    throw new Error("Failed to fetch academic years");
  }
  
  const result = await response.json();
  return result.data || [];
}

export function useAcademicYears() {
  return useQuery({
    queryKey: ["academic-years"],
    queryFn: fetchAcademicYears,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}