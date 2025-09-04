'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';
import { SubjectTable } from './components/subject-table';
import { AddSubjectDialog } from './components/add-subject-dialog';
import { EditSubjectDialog } from './components/edit-subject-dialog';
import { useCreateSubject, useUpdateSubject, useDeleteSubject, useToggleSubjectStatus, useSubjectsPaginated } from './hooks/use-subjects';
import type { SubjectData, CreateSubjectRequest, UpdateSubjectRequest } from './data/schema';
import { useDebounce } from '@/hooks/use-debounce';

export default function SubjectsPage() {
  const searchParams = useSearchParams();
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
  
  // No need to update filters for courseId since we'll handle it differently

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
    units: filters.units,
    lec: filters.lec,
    lab: filters.lab,
    prep: filters.prep,
    search: debouncedSearchQuery,
  });

  // Use server-side filtered data directly
  const subjects = paginatedData?.content || [];
  
  
  const createMutation = useCreateSubject();
  const updateMutation = useUpdateSubject();
  const deleteMutation = useDeleteSubject();
  const toggleStatusMutation = useToggleSubjectStatus();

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
        <Button onClick={() => setIsAddDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Subject
        </Button>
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