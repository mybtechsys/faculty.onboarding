'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';
import { SubjectTable } from './components/subject-table';
import { AddSubjectDialog } from './components/add-subject-dialog';
import { EditSubjectDialog } from './components/edit-subject-dialog';
import { useSubjects, useCreateSubject, useUpdateSubject, useDeleteSubject, useToggleSubjectStatus } from './hooks/use-subjects';
import type { SubjectData, CreateSubjectRequest, UpdateSubjectRequest } from './data/schema';

export default function SubjectsPage() {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState<SubjectData | null>(null);

  // Queries and mutations
  const { data: subjects = [], isLoading } = useSubjects();
  const createMutation = useCreateSubject();
  const updateMutation = useUpdateSubject();
  const deleteMutation = useDeleteSubject();
  const toggleStatusMutation = useToggleSubjectStatus();

  const handleAdd = async (data: CreateSubjectRequest) => {
    try {
      await createMutation.mutateAsync(data);
      setIsAddDialogOpen(false);
      toast.success('Subject created successfully');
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
    } catch (error: any) {
      toast.error(error.message || 'Failed to update subject');
    }
  };

  const handleToggleStatus = async (id: string) => {
    try {
      await toggleStatusMutation.mutateAsync(id);
      toast.success('Subject status updated successfully');
    } catch (error: any) {
      toast.error(error.message || 'Failed to update subject status');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteMutation.mutateAsync(id);
      toast.success('Subject deleted successfully');
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete subject');
    }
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