'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Plus, Upload, Download, ChevronDown } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from 'sonner';
import { SubjectTable } from './components/subject-table';
import { AddSubjectDialog } from './components/add-subject-dialog';
import { EditSubjectDialog } from './components/edit-subject-dialog';
import { useCreateSubject, useUpdateSubject, useDeleteSubject, useToggleSubjectStatus, useSubjectsPaginated, useBulkDeleteSubjects, useExportSubjects } from './hooks/use-subjects';
import type { SubjectData, CreateSubjectRequest, UpdateSubjectRequest } from './data/schema';
import { useDebounce } from '@/hooks/use-debounce';
import { useCurriculumList } from '@/app/dashboard/sections/hooks/use-curriculum-list';

export default function SubjectsPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState<SubjectData | null>(null);
  
  // Filter and search state
  const [filters, setFilters] = useState<Record<string, string[]>>({});
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearchQuery = useDebounce(searchQuery, 500); // 500ms debounce
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortDirection, setSortDirection] = useState<'ASC' | 'DESC'>('DESC');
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

  // Reset page when search changes
  useEffect(() => {
    setPage(0);
  }, [debouncedSearchQuery]);

  // Use server-side paginated query with filters
  const {
    data: paginatedData,
    isLoading,
    refetch,
  } = useSubjectsPaginated({
    page,
    size,
    sortBy,
    sortDirection,
    status: filters.status,
    yearLevel: filters.yearLevel,
    semester: filters.semester,
    units: filters.units,
    lec: filters.lec,
    lab: filters.lab,
    prep: filters.prep,
    search: debouncedSearchQuery,
    curriculumId: selectedCurriculumId,
  });

  // Use server-side filtered data directly
  const subjects = paginatedData?.content || [];
  
  
  const createMutation = useCreateSubject();
  const updateMutation = useUpdateSubject();
  const deleteMutation = useDeleteSubject();
  const toggleStatusMutation = useToggleSubjectStatus();
  const bulkDeleteMutation = useBulkDeleteSubjects();
  const exportSubjects = useExportSubjects();

  const handleAdd = useCallback(async (data: CreateSubjectRequest) => {
    try {
      await createMutation.mutateAsync(data);
      setIsAddDialogOpen(false);
      toast.success('Subject created successfully');
      refetch(); // Refresh the data after creating
    } catch (error: any) {
      toast.error(error.message || 'Failed to create subject');
    }
  }, [createMutation, refetch]);

  const handleEdit = useCallback((subject: SubjectData) => {
    setSelectedSubject(subject);
    setIsEditDialogOpen(true);
  }, []);

  const handleUpdate = useCallback(async (data: UpdateSubjectRequest) => {
    if (!selectedSubject) return;
    
    try {
      await updateMutation.mutateAsync({ id: selectedSubject.id, data });
      setIsEditDialogOpen(false);
      setSelectedSubject(null);
      toast.success('Subject updated successfully');
      refetch(); // Refresh the data after updating
    } catch (error: any) {
      toast.error(error.message || 'Failed to update subject');
    }
  }, [selectedSubject, updateMutation, refetch]);

  const handleToggleStatus = useCallback(async (id: string) => {
    try {
      await toggleStatusMutation.mutateAsync(id);
      toast.success('Subject status updated successfully');
      refetch(); // Refresh the data after status change
    } catch (error: any) {
      toast.error(error.message || 'Failed to update subject status');
    }
  }, [toggleStatusMutation, refetch]);

  const handleDelete = useCallback(async (id: string) => {
    try {
      await deleteMutation.mutateAsync(id);
      toast.success('Subject deleted successfully');
      refetch(); // Refresh the data after deleting
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete subject');
    }
  }, [deleteMutation, refetch]);

  const handlePageChange = useCallback((newPage: number) => {
    setPage(newPage);
  }, []);

  const handlePageSizeChange = useCallback((newSize: number) => {
    setPage(0); // Reset to first page when changing page size
    setSize(newSize);
  }, []);

  const handleFilterChange = useCallback((newFilters: Record<string, string[]>) => {
    setFilters(newFilters);
    setPage(0); // Reset to first page when filters change
  }, []);

  const handleSearchChange = useCallback((newSearchQuery: string) => {
    setSearchQuery(newSearchQuery);
    setPage(0); // Reset to first page when search changes
  }, []);

  const handleSortChange = useCallback((newSortBy: string, newSortDirection: "ASC" | "DESC") => {
    setSortBy(newSortBy);
    setSortDirection(newSortDirection);
    setPage(0); // Reset to first page when sort changes
  }, []);

  const handleCurriculumChange = useCallback((curriculumId: string | null) => {
    setSelectedCurriculumId(curriculumId);
    setPage(0); // Reset to first page when curriculum changes
    updateURL(curriculumId);
  }, [updateURL]);

  const handleBulkDelete = useCallback(async (ids: string[]) => {
    try {
      await bulkDeleteMutation.mutateAsync(ids);
      refetch(); // Refresh the data after bulk delete
    } catch (error: any) {
      // Error handling is done in the mutation hook
    }
  }, [bulkDeleteMutation, refetch]);

  // Export handlers
  const handleExportCurrentPage = useCallback(() => {
    exportSubjects.exportCurrentPage({
      page,
      size,
      sortBy,
      sortDirection,
      filters,
      curriculumId: selectedCurriculumId,
    });
  }, [exportSubjects, page, size, sortBy, sortDirection, filters, selectedCurriculumId]);

  const handleExportAll = useCallback(() => {
    exportSubjects.exportAll({
      filters,
      curriculumId: selectedCurriculumId,
    });
  }, [exportSubjects, filters, selectedCurriculumId]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Subjects
          </h1>
          <p className="text-muted-foreground">
            Manage academic subjects and course configurations
          </p>
        </div>
        <div className="flex gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">
                <Download className="mr-2 h-4 w-4" />
                Export
                <ChevronDown className="ml-2 h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={handleExportCurrentPage}>
                Export Current Page ({subjects.length} records)
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleExportAll}>
                Export All ({paginatedData?.totalElements || 0} records)
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button variant="outline" onClick={() => {
            const params = selectedCurriculumId
              ? `?curriculum=${selectedCurriculumId}`
              : '';
            router.push(`/dashboard/subjects/import${params}`);
          }}>
            <Upload className="mr-2 h-4 w-4" />
            Import CSV
          </Button>
          <Button onClick={() => setIsAddDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Subject
          </Button>
        </div>
      </div>

      <SubjectTable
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
        onDelete={handleDelete}
        onBulkDelete={handleBulkDelete}
        curriculums={curriculums}
        selectedCurriculumId={selectedCurriculumId}
        onCurriculumChange={handleCurriculumChange}
      />

      <AddSubjectDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        onAdd={handleAdd}
        isLoading={createMutation.isPending}
      />

      <EditSubjectDialog
        subject={selectedSubject}
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
        onUpdate={handleUpdate}
        isLoading={updateMutation.isPending}
      />
    </div>
  );
}