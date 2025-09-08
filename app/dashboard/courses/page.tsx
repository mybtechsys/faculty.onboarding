"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { Plus } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { CourseTable } from "./components/course-table";
import { AddCourseDialog } from "./components/add-course-dialog";
import { EditCourseDialog } from "./components/edit-course-dialog";
import { CourseSummaryDialog } from "./components/course-summary-dialog";
import {
  useCoursesPaginated,
  useCreateCourse,
  useUpdateCourse,
  useDeleteCourse,
  useToggleCourseStatus,
} from "./hooks/use-courses";
import { useCurriculumList } from "@/app/dashboard/sections/hooks/use-curriculum-list";
import type { CourseData } from "./data/schema";

export default function CoursesPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<CourseData | null>(null);
  const [isSummaryDialogOpen, setIsSummaryDialogOpen] = useState(false);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [filters, setFilters] = useState<Record<string, string[]>>({});
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [sortBy, setSortBy] = useState<string>("createdAt");
  const [sortDirection, setSortDirection] = useState<"ASC" | "DESC">("DESC");
  const [selectedCurriculumId, setSelectedCurriculumId] = useState<string | null>(
    searchParams.get('curriculum') || null
  );

  // Fetch curriculum list for dropdown
  const { data: curriculums = [] } = useCurriculumList();
  
  // Function to update URL with curriculum parameter
  const updateURL = useCallback((curriculumId: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (curriculumId) {
      params.set('curriculum', curriculumId);
    } else {
      params.delete('curriculum');
    }
    const queryString = params.toString();
    const url = queryString ? `${pathname}?${queryString}` : pathname;
    router.replace(url, { scroll: false });
  }, [pathname, router, searchParams]);

  // Listen for URL parameter changes
  useEffect(() => {
    const curriculumFromUrl = searchParams.get('curriculum');
    if (curriculumFromUrl !== selectedCurriculumId) {
      setSelectedCurriculumId(curriculumFromUrl);
    }
  }, [searchParams, selectedCurriculumId]);

  // Memoize the query parameters to prevent infinite loops
  const queryParams = useMemo(
    () => ({
      page,
      size: pageSize,
      sortBy,
      sortDirection,
      curriculumId: selectedCurriculumId,
      filters: {
        ...filters,
        ...(searchQuery && { search: searchQuery }),
      },
    }),
    [page, pageSize, sortBy, sortDirection, filters, searchQuery, selectedCurriculumId]
  );

  // React Query hooks
  const { 
    data: paginatedData, 
    isLoading, 
    error,
    isFetching
  } = useCoursesPaginated(queryParams);
  
  const createCourseMutation = useCreateCourse();
  const updateCourseMutation = useUpdateCourse();
  const deleteCourseMutation = useDeleteCourse();
  const toggleStatusMutation = useToggleCourseStatus();

  // Pagination handlers - using useCallback to prevent recreating functions
  const handlePageChange = useCallback((newPage: number) => {
    setPage(newPage);
  }, []);

  const handlePageSizeChange = useCallback((size: number) => {
    setPageSize(size);
    setPage(0); // Reset to first page when changing page size
  }, []);

  const handleFilterChange = useCallback((newFilters: Record<string, string[]>) => {
    setFilters(newFilters);
    setPage(0); // Reset to first page when filtering
  }, []);

  const handleSearchChange = useCallback((query: string) => {
    setSearchQuery(query);
    setPage(0); // Reset to first page when searching
  }, []);

  // Handle error
  useEffect(() => {
    if (error) {
      toast.error("Failed to fetch courses");
      console.error("Error fetching courses:", error);
    }
  }, [error]);

  // Function to add a new course
  const handleAddCourse = async (course: {
    type: string;
    status: "ACTIVE" | "INACTIVE";
    curriculumId: string;
    subjectId: string;
    yearLevel?: string;
    semester?: string;
  }) => {
    try {
      await createCourseMutation.mutateAsync(course);
      setIsAddDialogOpen(false);
      toast.success("Course added successfully");
    } catch (error: any) {
      // Show specific error message from backend
      const errorMessage = error.message || "Failed to add course";
      toast.error(errorMessage);
      console.error("Error adding course:", error);
      // Don't close dialog on error so user can try again
    }
  };

  // Function to edit a course
  const handleEditCourse = async (updatedCourse: {
    id: string;
    type: string;
    status: "ACTIVE" | "INACTIVE";
    curriculumId: string;
    subjectId: string;
    yearLevel?: string;
    semester?: string;
  }) => {
    try {
      await updateCourseMutation.mutateAsync({
        id: updatedCourse.id,
        data: updatedCourse,
      });
      setIsEditDialogOpen(false);
      setSelectedCourse(null);
      toast.success("Course updated successfully");
    } catch (error: any) {
      // Show specific error message from backend
      const errorMessage = error.message || "Failed to update course";
      toast.error(errorMessage);
      console.error("Error updating course:", error);
    }
  };

  // Function to toggle course status
  const handleToggleStatus = (id: string) => {
    toggleStatusMutation.mutate(id);
  };

  // Function to open edit dialog
  const handleEdit = (course: CourseData) => {
    setSelectedCourse(course);
    setIsEditDialogOpen(true);
  };

  // Function to delete a course
  const handleDeleteCourse = async (id: string) => {
    try {
      await deleteCourseMutation.mutateAsync(id);
      toast.success("Course deleted successfully");
    } catch (error: any) {
      // Show specific error message from backend
      const errorMessage = error.message || "Failed to delete course";
      toast.error(errorMessage);
      console.error("Error deleting course:", error);
    }
  };

  // Function to handle sort change
  const handleSortChange = useCallback((sortBy: string, sortDirection: "ASC" | "DESC") => {
    setSortBy(sortBy);
    setSortDirection(sortDirection);
    setPage(0); // Reset to first page when sorting
  }, []);

  // Function to handle curriculum change
  const handleCurriculumChange = useCallback((curriculumId: string | null) => {
    setSelectedCurriculumId(curriculumId);
    setPage(0); // Reset to first page when curriculum changes
    updateURL(curriculumId);
  }, [updateURL]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Courses</h1>
          <p className="text-muted-foreground">
            Manage your academic courses and their details.
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => setIsAddDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Course
          </Button>
        </div>
      </div>

      <CourseTable
        data={paginatedData}
        loading={isLoading}
        onPageChange={handlePageChange}
        onPageSizeChange={handlePageSizeChange}
        onSortChange={handleSortChange}
        onFilterChange={handleFilterChange}
        onSearchChange={handleSearchChange}
        filters={filters}
        searchQuery={searchQuery}
        onEdit={handleEdit}
        onToggleStatus={handleToggleStatus}
        toggleStatusMutation={toggleStatusMutation}
        onDelete={handleDeleteCourse}
        onViewSummary={(course) => {
          setSelectedCourse(course);
          setIsSummaryDialogOpen(true);
        }}
        curriculums={curriculums}
        selectedCurriculumId={selectedCurriculumId}
        onCurriculumChange={handleCurriculumChange}
      />

      <AddCourseDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        onAdd={handleAddCourse}
        isLoading={createCourseMutation.isPending}
      />

      {selectedCourse && (
        <EditCourseDialog
          open={isEditDialogOpen}
          onOpenChange={setIsEditDialogOpen}
          course={selectedCourse}
          onSave={handleEditCourse}
          isLoading={updateCourseMutation.isPending}
        />
      )}

      <CourseSummaryDialog
        open={isSummaryDialogOpen}
        onOpenChange={setIsSummaryDialogOpen}
        course={selectedCourse || undefined}
      />
    </div>
  );
}
