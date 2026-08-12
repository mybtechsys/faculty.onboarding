"use client";

import { useState, useMemo, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/store/auth-store";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { DollarSign, LogOut, AlertCircle, Calendar } from "lucide-react";
import { FacultyTable } from "./components/faculty-table";
import { ScheduleViewer } from "./components/schedule-viewer";
import { ALL_SEMESTERS } from "@/components/schedule/semester-filter";
import { InstituteFilter } from "./components/institute-filter";
import { useInstitutes, useFacultyPaginated, useFacultyById } from "./hooks/use-finance-data";
import { useDebounce } from "@/hooks/use-debounce";
import { PaginationParams } from "@/lib/types/pagination";
import { useActiveEffectivityYears } from "@/app/dashboard/settings/effectivity-years/hooks/use-effectivity-years";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function FinanceDashboard() {
  const router = useRouter();
  const { user, logout } = useAuthStore();

  const [selectedFacultyId, setSelectedFacultyId] = useState<string | null>(null);
  const [selectedInstituteId, setSelectedInstituteId] = useState<string>("");
  const [selectedAcademicYear, setSelectedAcademicYear] = useState<string>("");
  const [selectedSemester, setSelectedSemester] = useState<string>(ALL_SEMESTERS);
  const scheduleViewerRef = useRef<HTMLDivElement>(null);

  // Pagination and filter state
  const [paginationParams, setPaginationParams] = useState<PaginationParams>({
    page: 0,
    size: 10,
    sortBy: "name",
    sortDirection: "ASC",
  });

  const [filters, setFilters] = useState<Record<string, string[]>>({});
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Debounce search to prevent excessive API calls
  const debouncedSearchQuery = useDebounce(searchQuery, 500);

  // Memoize query params to prevent infinite loops
  const queryParams = useMemo(
    () => ({
      ...paginationParams,
      filters: {
        ...filters,
        ...(selectedInstituteId && { institute: [selectedInstituteId] }),
        ...(debouncedSearchQuery && { search: debouncedSearchQuery }),
      },
    }),
    [paginationParams, filters, selectedInstituteId, debouncedSearchQuery]
  );

  // Fetch data
  const { data: institutes = [], isLoading: institutesLoading } = useInstitutes();
  const { data: paginatedData, isLoading: facultyLoading } = useFacultyPaginated(
    selectedInstituteId ? queryParams : { ...queryParams, enabled: false }
  );
  const { data: selectedFaculty, isLoading: selectedFacultyLoading } = useFacultyById(selectedFacultyId || undefined);
  const { data: effectivityYears = [], isLoading: yearsLoading } = useActiveEffectivityYears();

  // Redirect if not logged in or not FINANCE role
  useEffect(() => {
    if (!user) {
      router.push("/");
      return;
    }
    if (user.role !== "FINANCE") {
      router.push("/");
      return;
    }
  }, [user, router]);

  // Auto-select current academic year
  useEffect(() => {
    if (!selectedAcademicYear && effectivityYears.length > 0) {
      const currentYear = effectivityYears.find((year) => year.isCurrent);
      if (currentYear) {
        setSelectedAcademicYear(currentYear.yearRange);
      }
    }
  }, [effectivityYears, selectedAcademicYear]);

  // Handlers with useCallback to prevent re-renders
  const handlePageChange = useCallback((page: number) => {
    setPaginationParams((prev) => ({ ...prev, page }));
  }, []);

  const handlePageSizeChange = useCallback((size: number) => {
    setPaginationParams((prev) => ({ ...prev, size, page: 0 }));
  }, []);

  const handleSortChange = useCallback((sortBy: string, sortDirection: "ASC" | "DESC") => {
    setPaginationParams((prev) => ({ ...prev, sortBy, sortDirection }));
  }, []);

  const handleFilterChange = useCallback((newFilters: Record<string, string[]>) => {
    setFilters(newFilters);
    setPaginationParams((prev) => ({ ...prev, page: 0 })); // Reset to page 0
  }, []);

  const handleSearchChange = useCallback((query: string) => {
    setSearchQuery(query);
    setPaginationParams((prev) => ({ ...prev, page: 0 })); // Reset to page 0
  }, []);

  const handleSelectFaculty = useCallback((id: string) => {
    setSelectedFacultyId(id);
    // Scroll to schedule viewer after a short delay to ensure it's rendered
    setTimeout(() => {
      scheduleViewerRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    }, 100);
  }, []);

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  // Show loading state
  if (!user || institutesLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-96 w-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-4">
              <div className="p-2 bg-primary/10 rounded-lg">
                <DollarSign className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h1 className="text-xl font-semibold">Finance Portal</h1>
                <p className="text-sm text-muted-foreground">View faculty schedules and load information</p>
              </div>
            </div>
            <Button onClick={handleLogout} variant="outline" size="sm">
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        {/* Faculty Table */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <CardTitle>Faculty List</CardTitle>
                <CardDescription>
                  Use the filters and search to find faculty members and view their teaching schedules
                </CardDescription>
              </div>
              <div className="w-64">
                <InstituteFilter
                  institutes={institutes}
                  value={selectedInstituteId}
                  onChange={setSelectedInstituteId}
                  isLoading={institutesLoading}
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {selectedInstituteId ? (
              <FacultyTable
                data={{
                  content: paginatedData?.content || [],
                  totalElements: paginatedData?.totalElements || 0,
                  totalPages: paginatedData?.totalPages || 0,
                  number: paginatedData?.number || 0,
                  size: paginatedData?.size || 10,
                }}
                isLoading={facultyLoading}
                onPageChange={handlePageChange}
                onPageSizeChange={handlePageSizeChange}
                onSortChange={handleSortChange}
                onSelect={handleSelectFaculty}
                selectedId={selectedFacultyId}
                filters={filters}
                onFilterChange={handleFilterChange}
                searchQuery={searchQuery}
                onSearchChange={handleSearchChange}
                isSearching={facultyLoading}
                institutes={institutes}
              />
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <AlertCircle className="h-10 w-10 mx-auto mb-3 opacity-50" />
                <p>Please select an institute above to view faculty members</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Academic Year Selector */}
        {selectedFacultyId && (
          <Card>
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Academic Year Filter
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Select
                value={selectedAcademicYear}
                onValueChange={setSelectedAcademicYear}
                disabled={yearsLoading || effectivityYears.length === 0}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select academic year..." />
                </SelectTrigger>
                <SelectContent>
                  {effectivityYears.map((year) => (
                    <SelectItem key={year.id} value={year.yearRange}>
                      {year.yearRange}
                      {year.isCurrent && " (Current)"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {effectivityYears.length === 0 && !yearsLoading && (
                <p className="text-sm text-muted-foreground mt-2">
                  No academic years available. Contact your administrator.
                </p>
              )}
            </CardContent>
          </Card>
        )}

        {/* Schedule Viewer */}
        {selectedFacultyId && (
          <div ref={scheduleViewerRef}>
            <h2 className="text-lg font-semibold mb-2">
              Schedule for {selectedFaculty?.name || "Selected Faculty"}
            </h2>
            <ScheduleViewer
              faculty={selectedFaculty}
              isLoading={selectedFacultyLoading}
              academicYear={selectedAcademicYear}
              semester={selectedSemester}
              onSemesterChange={setSelectedSemester}
            />
          </div>
        )}

        {/* Empty state when no faculty selected */}
        {!selectedFacultyId && (
          <Card>
            <CardContent className="py-12">
              <div className="text-center text-muted-foreground">
                <AlertCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Select a faculty member from the table above to view their schedule</p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
