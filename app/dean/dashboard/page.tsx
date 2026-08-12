"use client";

import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/store/auth-store";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { GraduationCap, LogOut, AlertCircle, Users2, Calendar } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useActiveEffectivityYears } from "@/app/dashboard/settings/effectivity-years/hooks/use-effectivity-years";
import { ProgramAdminSelector } from "./components/program-admin-selector";
import { FacultyTable } from "./components/faculty-table";
import { SectionsTable } from "./components/sections-table";
import { SectionScheduleViewer } from "./components/section-schedule-viewer";
import { FacultyScheduleViewer } from "./components/faculty-schedule-viewer";
import { ALL_SEMESTERS } from "@/components/schedule/semester-filter";
import {
  useProgramAdministrators,
  useSectionsByProgramAdmin,
  useSectionById,
  useProgramAdminById,
  useFacultyByInstitute,
  useFacultyById,
} from "./hooks/use-dean-data";
import { useDebounce } from "@/hooks/use-debounce";
import { PaginationParams } from "@/lib/types/pagination";

export default function DeanDashboard() {
  const router = useRouter();
  const { user, logout } = useAuthStore();

  const [activeTab, setActiveTab] = useState<string>("program-admins");
  const [selectedProgramAdminId, setSelectedProgramAdminId] = useState<string>("none");
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(null);
  const [selectedFacultyId, setSelectedFacultyId] = useState<string>("none");
  const [selectedAcademicYear, setSelectedAcademicYear] = useState<string>("");
  const [selectedSemester, setSelectedSemester] = useState<string>(ALL_SEMESTERS);
  const scheduleViewerRef = useRef<HTMLDivElement>(null);
  const facultyScheduleViewerRef = useRef<HTMLDivElement>(null);

  // Pagination and filter state for sections (following finance pattern)
  const [paginationParams, setPaginationParams] = useState<PaginationParams>({
    page: 0,
    size: 10,
    sortBy: "createdAt",
    sortDirection: "DESC",
  });

  const [filters, setFilters] = useState<Record<string, string[]>>({});
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Pagination and filter state for faculty
  const [facultyPaginationParams, setFacultyPaginationParams] = useState<PaginationParams>({
    page: 0,
    size: 10,
    sortBy: "name",
    sortDirection: "ASC",
  });

  const [facultyFilters, setFacultyFilters] = useState<Record<string, string[]>>({});
  const [facultySearchQuery, setFacultySearchQuery] = useState<string>("");

  // Debounce search to prevent excessive API calls
  const debouncedSearchQuery = useDebounce(searchQuery, 500);
  const debouncedFacultySearchQuery = useDebounce(facultySearchQuery, 500);

  // Memoize query params to prevent infinite loops
  const queryParams = useMemo(
    () => ({
      ...paginationParams,
      filters: {
        ...filters,
        ...(debouncedSearchQuery && { search: debouncedSearchQuery }),
      },
      createdById: selectedProgramAdminId !== "none" ? selectedProgramAdminId : undefined,
    }),
    [paginationParams, filters, debouncedSearchQuery, selectedProgramAdminId]
  );

  // Memoize faculty query params
  const facultyQueryParams = useMemo(
    () => ({
      ...facultyPaginationParams,
      filters: {
        ...facultyFilters,
        ...(debouncedFacultySearchQuery && { search: debouncedFacultySearchQuery }),
      },
    }),
    [facultyPaginationParams, facultyFilters, debouncedFacultySearchQuery]
  );

  // Fetch data - filter by dean's institute
  const deanInstituteId = user?.instituteId;
  const { data: programAdmins = [], isLoading: programAdminsLoading } = useProgramAdministrators(deanInstituteId);
  const { data: paginatedData, isLoading: sectionsLoading } = useSectionsByProgramAdmin(
    selectedProgramAdminId !== "none" ? queryParams : undefined
  );
  const { data: selectedSection, isLoading: selectedSectionLoading } = useSectionById(
    selectedSectionId || undefined
  );
  const { data: selectedProgramAdmin } = useProgramAdminById(
    selectedProgramAdminId !== "none" ? selectedProgramAdminId : undefined
  );

  // Fetch faculty data with pagination
  const { data: facultyData, isLoading: facultyLoading } = useFacultyByInstitute(
    deanInstituteId,
    facultyQueryParams
  );
  const { data: selectedFaculty, isLoading: selectedFacultyLoading } = useFacultyById(
    selectedFacultyId !== "none" ? selectedFacultyId : undefined
  );
  const { data: effectivityYears = [], isLoading: yearsLoading } = useActiveEffectivityYears();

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

  const handleSelectSection = useCallback((id: string) => {
    setSelectedSectionId(id);
    // Scroll to schedule viewer after a short delay to ensure it's rendered
    setTimeout(() => {
      scheduleViewerRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    }, 100);
  }, []);

  const handleSelectFaculty = useCallback((id: string) => {
    setSelectedFacultyId(id);
    // Scroll to faculty schedule viewer after a short delay to ensure it's rendered
    if (id !== "none") {
      setTimeout(() => {
        facultyScheduleViewerRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });
      }, 100);
    }
  }, []);

  // Faculty handlers with useCallback to prevent re-renders
  const handleFacultyPageChange = useCallback((page: number) => {
    setFacultyPaginationParams((prev) => ({ ...prev, page }));
  }, []);

  const handleFacultyPageSizeChange = useCallback((size: number) => {
    setFacultyPaginationParams((prev) => ({ ...prev, size, page: 0 }));
  }, []);

  const handleFacultySortChange = useCallback((sortBy: string, sortDirection: "ASC" | "DESC") => {
    setFacultyPaginationParams((prev) => ({ ...prev, sortBy, sortDirection }));
  }, []);

  const handleFacultyFilterChange = useCallback((newFilters: Record<string, string[]>) => {
    setFacultyFilters(newFilters);
    setFacultyPaginationParams((prev) => ({ ...prev, page: 0 })); // Reset to page 0
  }, []);

  const handleFacultySearchChange = useCallback((query: string) => {
    setFacultySearchQuery(query);
    setFacultyPaginationParams((prev) => ({ ...prev, page: 0 })); // Reset to page 0
  }, []);

  // Redirect if not logged in or not DEAN role
  useEffect(() => {
    if (!user) {
      router.push("/");
      return;
    }
    if (user.role !== "DEAN") {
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

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  // Reset selected section, filters, search, and pagination when program admin changes
  useEffect(() => {
    setSelectedSectionId(null);
    setFilters({});
    setSearchQuery("");
    setPaginationParams((prev) => ({ ...prev, page: 0 }));
  }, [selectedProgramAdminId]);

  // Show loading state
  if (!user || programAdminsLoading) {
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
                <GraduationCap className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h1 className="text-xl font-semibold">Dean Portal</h1>
                <p className="text-sm text-muted-foreground">
                  View program administrators, sections, and schedules
                </p>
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
      <div className="max-w-7xl mx-auto p-6 space-y-4">
        {/* Welcome Card */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">
              Welcome, {user.firstName} {user.lastName}
            </CardTitle>
            <CardDescription className="text-sm">
              View program administrators, faculty, and their schedules
              {user.instituteName && (
                <span className="block mt-1 font-medium text-primary">
                  Institute: {user.instituteName}
                </span>
              )}
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="text-xs text-muted-foreground">
              You are viewing data for your institute only. All data shown below is from your institute.
            </div>
          </CardContent>
        </Card>

        {/* Tabs for Program Admins and Faculty */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="program-admins" className="flex items-center gap-2">
              <GraduationCap className="h-4 w-4" />
              Program Administrators
            </TabsTrigger>
            <TabsTrigger value="faculty" className="flex items-center gap-2">
              <Users2 className="h-4 w-4" />
              Faculty
            </TabsTrigger>
          </TabsList>

          {/* Program Administrators Tab */}
          <TabsContent value="program-admins" className="space-y-4 mt-4">
            {/* Program Admin Selector Card */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Program Administrator</CardTitle>
                <CardDescription className="text-sm">
                  Choose a program administrator to view their sections
                  {!programAdminsLoading && programAdmins.length > 0 && (
                    <span className="block mt-1">
                      ({programAdmins.length} available)
                    </span>
                  )}
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-0 space-y-3">
                {programAdmins.length === 0 && !programAdminsLoading ? (
                  <div className="p-4 bg-muted rounded-lg text-center text-muted-foreground text-sm">
                    No program administrators found for your institute.
                  </div>
                ) : (
                  <ProgramAdminSelector
                    programAdmins={programAdmins}
                    value={selectedProgramAdminId}
                    onChange={setSelectedProgramAdminId}
                    isLoading={programAdminsLoading}
                  />
                )}
              </CardContent>
            </Card>

        {/* Sections Table */}
        {selectedProgramAdminId !== "none" && (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">
                Sections {selectedProgramAdmin && `- ${selectedProgramAdmin.firstName} ${selectedProgramAdmin.lastName}`}
              </CardTitle>
              <CardDescription className="text-sm">
                Search and filter sections created by this program administrator
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <SectionsTable
                data={{
                  content: paginatedData?.content || [],
                  totalElements: paginatedData?.totalElements || 0,
                  totalPages: paginatedData?.totalPages || 0,
                  number: paginatedData?.number || 0,
                  size: paginatedData?.size || 10,
                }}
                isLoading={sectionsLoading}
                onPageChange={handlePageChange}
                onPageSizeChange={handlePageSizeChange}
                onSortChange={handleSortChange}
                onSelect={handleSelectSection}
                selectedId={selectedSectionId}
                filters={filters}
                onFilterChange={handleFilterChange}
                searchQuery={searchQuery}
                onSearchChange={handleSearchChange}
                isSearching={sectionsLoading}
              />
            </CardContent>
          </Card>
        )}

            {/* Schedule Viewer */}
            {selectedSectionId && (
              <div ref={scheduleViewerRef}>
                <h2 className="text-lg font-semibold mb-3">
                  Schedule for {selectedSection?.name || "Selected Section"}
                </h2>
                <SectionScheduleViewer
                  section={selectedSection}
                  isLoading={selectedSectionLoading}
                  academicYearFilter={selectedAcademicYear}
                  effectivityYears={effectivityYears}
                  onAcademicYearChange={setSelectedAcademicYear}
                  yearsLoading={yearsLoading}
                  semesterFilter={selectedSemester}
                  onSemesterChange={setSelectedSemester}
                />
              </div>
            )}

            {/* Empty state when no program admin selected */}
            {selectedProgramAdminId === "none" && (
              <Card>
                <CardContent className="py-12">
                  <div className="text-center text-muted-foreground">
                    <AlertCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>Select a Program Administrator above to view their sections</p>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Empty state when program admin selected but no section selected */}
            {selectedProgramAdminId !== "none" && !selectedSectionId && (paginatedData?.content?.length || 0) > 0 && (
              <Card>
                <CardContent className="py-12">
                  <div className="text-center text-muted-foreground">
                    <AlertCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>Select a section from the table above to view its schedule</p>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Faculty Tab */}
          <TabsContent value="faculty" className="space-y-4 mt-4">
            {/* Faculty Table */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Faculty Members</CardTitle>
                <CardDescription className="text-sm">
                  Search and filter faculty members in your institute
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-0">
                <FacultyTable
                  data={{
                    content: facultyData?.content || [],
                    totalElements: facultyData?.totalElements || 0,
                    totalPages: facultyData?.totalPages || 0,
                    number: facultyData?.number || 0,
                    size: facultyData?.size || 10,
                  }}
                  isLoading={facultyLoading}
                  onPageChange={handleFacultyPageChange}
                  onPageSizeChange={handleFacultyPageSizeChange}
                  onSortChange={handleFacultySortChange}
                  onSelect={handleSelectFaculty}
                  selectedId={selectedFacultyId}
                  filters={facultyFilters}
                  onFilterChange={handleFacultyFilterChange}
                  searchQuery={facultySearchQuery}
                  onSearchChange={handleFacultySearchChange}
                  isSearching={facultyLoading}
                />
              </CardContent>
            </Card>

            {/* Faculty Schedule Viewer */}
            {selectedFacultyId !== "none" && (
              <div ref={facultyScheduleViewerRef}>
                <FacultyScheduleViewer
                  faculty={selectedFaculty || null}
                  isLoading={selectedFacultyLoading}
                  academicYear={selectedAcademicYear}
                  effectivityYears={effectivityYears}
                  onAcademicYearChange={setSelectedAcademicYear}
                  yearsLoading={yearsLoading}
                  semester={selectedSemester}
                  onSemesterChange={setSelectedSemester}
                />
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
