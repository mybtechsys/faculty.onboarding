'use client';

import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';
import { SubjectTable } from './components/subject-table';
import { AddSubjectDialog } from './components/add-subject-dialog';
import { EditSubjectDialog } from './components/edit-subject-dialog';
import { useSubjectsPaginated, useCreateSubject, useUpdateSubject, useDeleteSubject, useToggleSubjectStatus } from './hooks/use-subjects';
import type { SubjectData, CreateSubjectRequest, UpdateSubjectRequest } from './data/schema';
import type { PaginationParams } from '@/lib/types/pagination';
import { usePaginatedQuery } from '@/hooks/use-paginated-query';
import { useDebounce } from '@/hooks/use-debounce';

export default function SubjectsPage() {
  const searchParams = useSearchParams();
  const courseFilter = searchParams.get('course');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState<SubjectData | null>(null);
  
  // Filter and search state - initialize with course filter if present
  const [filters, setFilters] = useState<Record<string, string[]>>(() => {
    if (courseFilter) {
      return { course: [decodeURIComponent(courseFilter)] };
    }
    return {};
  });
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearchQuery = useDebounce(searchQuery, 500); // 500ms debounce
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortDirection, setSortDirection] = useState<'ASC' | 'DESC'>('DESC');
  
  // Update filters when URL changes
  useEffect(() => {
    if (courseFilter) {
      setFilters(prev => ({
        ...prev,
        course: [decodeURIComponent(courseFilter)]
      }));
    }
  }, [courseFilter]);

  // Reset page when search changes
  useEffect(() => {
    setPage(0);
  }, [debouncedSearchQuery]);

  // Use server-side paginated query with course filter if present
  // Course filtering must be done server-side since it's a relationship filter
  const {
    data: paginatedData,
    isLoading,
    refetch,
  } = usePaginatedQuery<SubjectData>({
    endpoint: '/subjects',
    queryKey: ['subjects', courseFilter, debouncedSearchQuery],
    params: {
      page,
      size,
      search: debouncedSearchQuery,
      sortBy,
      sortDirection,
      ...(courseFilter && { course: courseFilter }),
    },
  });

  // Apply client-side filtering only when there are actual filters to apply
  const subjects = React.useMemo(() => {
    let filteredSubjects = paginatedData?.content || [];
    
    // Check if there are any client-side filters that need to be applied
    const hasClientFilters = 
      (filters.status && filters.status.length > 0) ||
      (filters.lec && filters.lec.length > 0) ||
      (filters.lab && filters.lab.length > 0) ||
      (filters.prep && filters.prep.length > 0) ||
      (filters.units && filters.units.length > 0);
    
    // If no client-side filters are applied, return server data as-is to preserve sorting
    if (!hasClientFilters) {
      return filteredSubjects;
    }
    
    // Note: Course filtering and search are handled server-side
    // Apply remaining filters client-side to work with search results
    
    // Filter by status
    if (filters.status && filters.status.length > 0) {
      filteredSubjects = filteredSubjects.filter(subject => {
        return filters.status.includes(subject.status);
      });
    }
    
    // Filter by lecture hours
    if (filters.lec && filters.lec.length > 0) {
      filteredSubjects = filteredSubjects.filter(subject => {
        const lecValue = subject.lec || 0;
        return filters.lec.some((v: string) => {
          if (v === "4+") return lecValue >= 4;
          return lecValue === parseInt(v);
        });
      });
    }
    
    // Filter by lab hours
    if (filters.lab && filters.lab.length > 0) {
      filteredSubjects = filteredSubjects.filter(subject => {
        const labValue = subject.lab || 0;
        return filters.lab.some((v: string) => {
          if (v === "4+") return labValue >= 4;
          return labValue === parseInt(v);
        });
      });
    }
    
    // Filter by prep hours
    if (filters.prep && filters.prep.length > 0) {
      filteredSubjects = filteredSubjects.filter(subject => {
        const prepValue = subject.prep || 0;
        return filters.prep.some((v: string) => {
          if (v === "4+") return prepValue >= 4;
          return prepValue === parseInt(v);
        });
      });
    }
    
    // Filter by units
    if (filters.units && filters.units.length > 0) {
      filteredSubjects = filteredSubjects.filter(subject => {
        const unitsValue = subject.units || 0;
        return filters.units.some((v: string) => {
          if (v === "5+") return unitsValue >= 5;
          return unitsValue === parseInt(v);
        });
      });
    }
    
    return filteredSubjects;
  }, [paginatedData?.content, filters]);
  // Use server counts when no client-side filtering is applied, otherwise use client-side counts
  const hasClientFilters = 
    (filters.status && filters.status.length > 0) ||
    (filters.lec && filters.lec.length > 0) ||
    (filters.lab && filters.lab.length > 0) ||
    (filters.prep && filters.prep.length > 0) ||
    (filters.units && filters.units.length > 0);
  
  const totalElements = hasClientFilters ? subjects.length : (paginatedData?.totalElements || 0);
  const totalPages = hasClientFilters ? Math.ceil(subjects.length / size) : (paginatedData?.totalPages || 0);
  const currentPage = paginatedData?.number || 0;
  
  const createMutation = useCreateSubject();
  const updateMutation = useUpdateSubject();
  const deleteMutation = useDeleteSubject();
  const toggleStatusMutation = useToggleSubjectStatus();

  const handleAdd = async (data: CreateSubjectRequest) => {
    try {
      await createMutation.mutateAsync(data);
      setIsAddDialogOpen(false);
      toast.success('Subject created successfully');
      refetch(); // Refresh the data after creating
    } catch (error: any) {
      toast.error(error.message || 'Failed to create subject');
    }
  };

  const handleEdit = (subject: SubjectData) => {
    setSelectedSubject(subject);
    setIsEditDialogOpen(true);
  };

  const handleUpdate = async (data: UpdateSubjectRequest) => {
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
  };

  const handleToggleStatus = async (id: string) => {
    try {
      await toggleStatusMutation.mutateAsync(id);
      toast.success('Subject status updated successfully');
      refetch(); // Refresh the data after status change
    } catch (error: any) {
      toast.error(error.message || 'Failed to update subject status');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteMutation.mutateAsync(id);
      toast.success('Subject deleted successfully');
      refetch(); // Refresh the data after deleting
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete subject');
    }
  };

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
  };

  const handlePageSizeChange = (newSize: number) => {
    setPage(0); // Reset to first page when changing page size
    setSize(newSize);
  };

  const handleFilterChange = (newFilters: Record<string, string[]>) => {
    setFilters(newFilters);
    setPage(0); // Reset to first page when filters change
  };

  const handleSearchChange = (newSearchQuery: string) => {
    setSearchQuery(newSearchQuery);
    setPage(0); // Reset to first page when search changes
  };

  const handleSortChange = (newSortBy: string, newSortDirection: "ASC" | "DESC") => {
    setSortBy(newSortBy);
    setSortDirection(newSortDirection);
    setPage(0); // Reset to first page when sort changes
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Subjects {courseFilter && (
              <span className="text-xl font-normal text-muted-foreground">
                for {decodeURIComponent(courseFilter)}
              </span>
            )}
          </h1>
          <p className="text-muted-foreground">
            {courseFilter 
              ? `Viewing subjects for ${decodeURIComponent(courseFilter)}`
              : "Manage academic subjects and course configurations"}
          </p>
        </div>
        <Button onClick={() => setIsAddDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Subject
        </Button>
      </div>

      <SubjectTable
        subjects={subjects}
        onEdit={handleEdit}
        onToggleStatus={handleToggleStatus}
        toggleStatusMutation={toggleStatusMutation}
        onDelete={handleDelete}
        isLoading={isLoading}
        pagination={{
          currentPage,
          totalPages,
          totalElements,
          pageSize: size,
          onPageChange: handlePageChange,
          onPageSizeChange: handlePageSizeChange,
        }}
        onSortChange={handleSortChange}
        filters={filters}
        onFilterChange={handleFilterChange}
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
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