"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { Users } from "lucide-react";
import {
  useProgramAdminFaculty,
  useProgramAdminSecondaryFaculty,
} from "./hooks/use-program-admin-faculty";
import { ProgramAdminFacultyTable } from "./components/program-admin-faculty-table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Faculty } from "@/lib/types/entities";

export default function ProgramAdministratorFacultyPage() {
  // Tab state
  const [activeTab, setActiveTab] = useState("primary");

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

  // React Query hooks for primary faculty
  const { data: primaryFacultyData, isLoading: isLoadingPrimary } = useProgramAdminFaculty({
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

  // React Query hooks for secondary faculty
  const { data: secondaryFacultyData, isLoading: isLoadingSecondary } = useProgramAdminSecondaryFaculty({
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

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2 max-w-md">
          <TabsTrigger value="primary">
            Primary Faculty
          </TabsTrigger>
          <TabsTrigger value="secondary">
            Secondary Faculty
          </TabsTrigger>
        </TabsList>

        <TabsContent value="primary" className="mt-6">
          <ProgramAdminFacultyTable
            paginatedData={primaryFacultyData?.data}
            isLoading={isLoadingPrimary}
            onPageChange={handlePageChange}
            onPageSizeChange={handlePageSizeChange}
            onSortChange={handleSortChange}
            onFilterChange={handleFilterChange}
            onSearchChange={handleSearchChange}
            filters={filters}
            searchQuery={searchQuery}
          />
        </TabsContent>

        <TabsContent value="secondary" className="mt-6">
          <ProgramAdminFacultyTable
            paginatedData={secondaryFacultyData?.data}
            isLoading={isLoadingSecondary}
            onPageChange={handlePageChange}
            onPageSizeChange={handlePageSizeChange}
            onSortChange={handleSortChange}
            onFilterChange={handleFilterChange}
            onSearchChange={handleSearchChange}
            filters={filters}
            searchQuery={searchQuery}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}