"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { Users } from "lucide-react";
import {
  useProgramAdminFaculty,
} from "./hooks/use-program-admin-faculty";
import { ProgramAdminFacultyTable } from "./components/program-admin-faculty-table";
import type { Faculty } from "@/lib/types/entities";

export default function ProgramAdministratorFacultyPage() {
  // Pagination state - following sections pattern
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortDirection, setSortDirection] = useState<"ASC" | "DESC">("DESC");
  const [filters, setFilters] = useState<Record<string, string[]>>({});
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState("");
  const searchTimerRef = useRef<NodeJS.Timeout>();

  // Debounce search query
  useEffect(() => {
    if (searchTimerRef.current) {
      clearTimeout(searchTimerRef.current);
    }

    searchTimerRef.current = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
    }, 500);

    return () => {
      if (searchTimerRef.current) {
        clearTimeout(searchTimerRef.current);
      }
    };
  }, [searchQuery]);

  // React Query hooks
  const { data: facultyData, isLoading } = useProgramAdminFaculty({
    page,
    size: pageSize,
    sortBy,
    sortDirection,
    search: debouncedSearchQuery || undefined,
    status: filters.status,
    designation: filters.designation,
    type: filters.type,
    degreeLevel: filters.degreeLevel,
    loadStatus: filters.loadStatus,
  });

  // Handlers
  const handlePageChange = useCallback((newPage: number) => {
    setPage(newPage);
  }, []);

  const handlePageSizeChange = useCallback((size: number) => {
    setPageSize(size);
    setPage(0);
  }, []);

  const handleFilterChange = useCallback((newFilters: Record<string, string[]>) => {
    setFilters(newFilters);
    setPage(0);
  }, []);

  const handleSearchChange = useCallback((query: string) => {
    setSearchQuery(query);
    setPage(0);
  }, []);

  const handleSortChange = useCallback((sortBy: string, sortDirection: "ASC" | "DESC") => {
    setSortBy(sortBy);
    setSortDirection(sortDirection);
    setPage(0);
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Faculty Members</h1>
          <p className="text-muted-foreground">
            View faculty members in your institute
          </p>
        </div>
      </div>

      <ProgramAdminFacultyTable
        paginatedData={facultyData?.data}
        isLoading={isLoading}
        onPageChange={handlePageChange}
        onPageSizeChange={handlePageSizeChange}
        onSortChange={handleSortChange}
        onFilterChange={handleFilterChange}
        onSearchChange={handleSearchChange}
        filters={filters}
        searchQuery={searchQuery}
      />
    </div>
  );
}