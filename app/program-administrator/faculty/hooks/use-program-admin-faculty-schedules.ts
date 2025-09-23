"use client";

import { PaginationParams } from "@/lib/types/pagination";
import { usePaginatedQuery } from "@/hooks/use-paginated-query";
import type { ScheduleData } from "@/app/dashboard/schedule/data/schema";

const BASE_URL = "/program-administrator/schedules";
const QUERY_KEY = ["program-admin-faculty-schedules"];

// Get paginated schedules for a specific faculty member
export function useProgramAdminFacultySchedulesPaginated(params?: PaginationParams & { facultyId?: string }) {
  return usePaginatedQuery<ScheduleData>({
    endpoint: BASE_URL,
    queryKey: [...QUERY_KEY, params?.facultyId],
    params,
  });
}