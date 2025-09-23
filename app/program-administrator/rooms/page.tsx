"use client";

import { useState, useCallback } from "react";
import { useProgramAdminRooms } from "./hooks/use-program-admin-rooms";
import { ProgramAdminRoomTable } from "./components/program-admin-room-table";

export default function ProgramAdministratorRoomsPage() {
  // Pagination state - following sections pattern
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortDirection, setSortDirection] = useState<"ASC" | "DESC">("DESC");
  const [filters, setFilters] = useState<Record<string, string[]>>({});
  const [searchQuery, setSearchQuery] = useState("");

  // React Query hooks
  const { data: roomsData, isLoading } = useProgramAdminRooms({
    page,
    size: pageSize,
    sortBy,
    sortDirection,
    filters: {
      ...filters,
      ...(searchQuery && { search: searchQuery }),
    },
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
          <h1 className="text-3xl font-bold tracking-tight">Rooms</h1>
          <p className="text-muted-foreground">
            View rooms and facilities in your institute
          </p>
        </div>
      </div>

      <ProgramAdminRoomTable
        paginatedData={roomsData?.data}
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