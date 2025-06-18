"use client";

import * as React from "react";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { FormModal } from "@/components/ui/form-modal";
import { FacultyFormFields } from "./faculty-form-fields";
import { createFacultyColumns } from "./faculty-table-columns";
import { useFaculty } from "@/lib/hooks/use-api";
import { Faculty } from "@/lib/types/entities";
import { facultySchema, FacultyFormData } from "@/lib/validations/schemas";
import { toast } from "sonner";

export function FacultyManagement() {
  const [isAddModalOpen, setIsAddModalOpen] = React.useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = React.useState(false);
  const [selectedFaculty, setSelectedFaculty] = React.useState<Faculty | null>(
    null
  );

  const {
    list,
    create,
    update,
    delete: deleteFaculty,
    toggleStatus,
  } = useFaculty();

  const { data: facultyList = [], isLoading } = list();
  const createMutation = create();
  const updateMutation = update();
  const deleteMutation = deleteFaculty();
  const toggleStatusMutation = toggleStatus();

  const handleCreate = async (data: FacultyFormData) => {
    await createMutation.mutateAsync(data);
    setIsAddModalOpen(false);
  };

  const handleUpdate = async (data: FacultyFormData) => {
    if (!selectedFaculty) return;
    await updateMutation.mutateAsync({ id: selectedFaculty.id, data });
    setIsEditModalOpen(false);
    setSelectedFaculty(null);
  };

  const handleDelete = async (faculty: Faculty) => {
    if (window.confirm(`Are you sure you want to delete ${faculty.name}?`)) {
      await deleteMutation.mutateAsync(faculty.id);
    }
  };

  const handleToggleStatus = async (faculty: Faculty) => {
    await toggleStatusMutation.mutateAsync(faculty.id);
  };

  const handleEdit = (faculty: Faculty) => {
    setSelectedFaculty(faculty);
    setIsEditModalOpen(true);
  };

  const handleView = (faculty: Faculty) => {
    toast.info(`Viewing ${faculty.name} details`);
  };

  const closeEditModal = () => {
    setIsEditModalOpen(false);
    setSelectedFaculty(null);
  };

  const columns = createFacultyColumns({
    onView: handleView,
    onEdit: handleEdit,
    onDelete: handleDelete,
    onToggleStatus: handleToggleStatus,
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Faculty Management
          </h1>
          <p className="text-muted-foreground">
            Manage faculty members and their information
          </p>
        </div>
        <Button onClick={() => setIsAddModalOpen(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          Add Faculty
        </Button>
      </div>

      <DataTable
        columns={columns}
        data={facultyList}
        loading={isLoading}
        searchKey="name"
        title="Faculty Members"
        onAdd={() => setIsAddModalOpen(true)}
        addLabel="Add Faculty"
      />

      {/* Add Faculty Modal */}
      <FormModal
        open={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add New Faculty"
        description="Create a new faculty member profile"
        schema={facultySchema}
        onSubmit={handleCreate}
        loading={createMutation.isPending}
      >
        {(form) => <FacultyFormFields form={form} />}
      </FormModal>

      {/* Edit Faculty Modal */}
      <FormModal
        open={isEditModalOpen}
        onClose={closeEditModal}
        title="Edit Faculty"
        description="Update faculty member information"
        schema={facultySchema}
        defaultValues={selectedFaculty || undefined}
        onSubmit={handleUpdate}
        loading={updateMutation.isPending}
      >
        {(form) => <FacultyFormFields form={form} />}
      </FormModal>
    </div>
  );
}
