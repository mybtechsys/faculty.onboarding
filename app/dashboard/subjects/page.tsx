'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';
import { SubjectTable } from './components/subject-table';
import { AddSubjectDialog } from './components/add-subject-dialog';
import { EditSubjectDialog } from './components/edit-subject-dialog';
import { useSubjectsPaginated, useCreateSubject, useUpdateSubject, useDeleteSubject, useToggleSubjectStatus } from './hooks/use-subjects';
import type { SubjectData, CreateSubjectRequest, UpdateSubjectRequest } from './data/schema';
import type { PaginationParams } from '@/lib/types/pagination';

export default function SubjectsPage() {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState<SubjectData | null>(null);
  
  // Pagination state
  const [paginationParams, setPaginationParams] = useState<PaginationParams>({
    page: 0,
    size: 10,
  });

  // Queries and mutations
  const { 
    data: paginatedData, 
    isLoading,
    refetch 
  } = useSubjectsPaginated(paginationParams);
  
  const subjects = paginatedData?.content || [];
  const totalElements = paginatedData?.totalElements || 0;
  const totalPages = paginatedData?.totalPages || 0;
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

  const handlePageChange = (page: number) => {
    setPaginationParams(prev => ({ ...prev, page }));
  };

  const handlePageSizeChange = (size: number) => {
    setPaginationParams(prev => ({ ...prev, page: 0, size })); // Reset to first page when changing page size
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Subjects</h1>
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
          pageSize: paginationParams.size,
          onPageChange: handlePageChange,
          onPageSizeChange: handlePageSizeChange,
        }}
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