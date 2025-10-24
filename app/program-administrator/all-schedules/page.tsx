"use client";

import { useState, useMemo, useCallback, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Calendar } from "lucide-react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useDebounce } from "@/hooks/use-debounce";
import { PaginationParams } from "@/lib/types/pagination";
import {
  useAllSchedulesPaginated,
  useScheduleMetadata,
} from "./hooks/use-all-schedules";
import { AllSchedulesTable } from "./components/all-schedules-table";

export default function AllSchedulesPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Invalidate queries EVERY time landing on this page
  useEffect(() => {
    // Invalidate all schedule-related queries to get fresh data
    queryClient.invalidateQueries({ queryKey: ["all-schedules"] });
    queryClient.invalidateQueries({ queryKey: ["paginated", "all-schedules"] });
    queryClient.invalidateQueries({ queryKey: ["program-admin-schedules"] });
    queryClient.invalidateQueries({ queryKey: ["paginated", "program-admin-schedules"] });
  }); // No dependency array - runs on every render/visit

  const [paginationParams, setPaginationParams] = useState<PaginationParams>({
    page: 0,
    size: 10,
    sortBy: "createdAt",
    sortDirection: "DESC",
  });

  // Filter state - using arrays for faceted filters
  const [filters, setFilters] = useState<Record<string, string[]>>({
    academicYear: [],
    section: [],
    room: [],
  });

  const debouncedSearchQuery = useDebounce(searchQuery, 500);

  const { data: paginatedData, isLoading } = useAllSchedulesPaginated({
    page: paginationParams.page,
    size: paginationParams.size,
    sortBy: paginationParams.sortBy,
    sortDirection: paginationParams.sortDirection,
    search: debouncedSearchQuery || undefined,
    academicYear: filters.academicYear,
    section: filters.section,
    room: filters.room,
  });
  const { data: metadata, isLoading: metadataLoading } = useScheduleMetadata();

  const handlePageChange = useCallback((page: number) => {
    setPaginationParams((prev) => ({ ...prev, page }));
  }, []);

  const handlePageSizeChange = useCallback((size: number) => {
    setPaginationParams((prev) => ({ ...prev, size, page: 0 }));
  }, []);

  const handleSearchChange = useCallback((query: string) => {
    setSearchQuery(query);
    setPaginationParams((prev) => ({ ...prev, page: 0 }));
  }, []);

  const handleFilterChange = useCallback((newFilters: Record<string, string[]>) => {
    setFilters(newFilters);
    setPaginationParams((prev) => ({ ...prev, page: 0 }));
  }, []);

  const handleSortChange = useCallback((sortBy: string, sortDirection: "ASC" | "DESC") => {
    setPaginationParams((prev) => ({
      ...prev,
      sortBy,
      sortDirection,
      page: 0,
    }));
  }, []);

  // Memoize pagination object to prevent infinite re-renders
  const paginationProps = useMemo(
    () => ({
      currentPage: paginationParams.page,
      totalPages: paginatedData?.totalPages || 0,
      totalElements: paginatedData?.totalElements || 0,
      pageSize: paginationParams.size,
      onPageChange: handlePageChange,
      onPageSizeChange: handlePageSizeChange,
    }),
    [
      paginationParams.page,
      paginationParams.size,
      paginatedData?.totalPages,
      paginatedData?.totalElements,
      handlePageChange,
      handlePageSizeChange,
    ]
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">All Subjects - My Created Schedules</h1>
          <p className="text-muted-foreground mt-1">
            View all subjects with schedules you have personally created across all semesters and programs
          </p>
          <p className="text-sm text-amber-600 mt-2">
            <span className="font-medium">⚠️ Important:</span> This page only shows subjects where you created the schedules.
            Subjects scheduled by other program administrators are not visible here.
          </p>
        </div>
      </div>

      <AllSchedulesTable
        schedules={paginatedData?.content || []}
        isLoading={isLoading}
        pagination={paginationProps}
        onSortChange={handleSortChange}
        filters={filters}
        onFilterChange={handleFilterChange}
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        isSearching={searchQuery !== debouncedSearchQuery}
        metadata={{
          academicYears: metadata?.academicYears || [],
          sections: metadata?.sections || [],
          rooms: metadata?.rooms || [],
        }}
      />
    </div>
  );
}
