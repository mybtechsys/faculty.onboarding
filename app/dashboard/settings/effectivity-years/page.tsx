"use client";

import { useState } from "react";
import { Plus, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  useEffectivityYears,
  useCreateEffectivityYear,
  useUpdateEffectivityYear,
  useDeleteEffectivityYear,
  useToggleEffectivityYearStatus,
  useSetCurrentYear,
} from "./hooks/use-effectivity-years";
import { EffectivityYearTable } from "./components/effectivity-year-table";
import { AddEffectivityYearDialog } from "./components/add-effectivity-year-dialog";
import { EditEffectivityYearDialog } from "./components/edit-effectivity-year-dialog";
import { termSemesterLabel, type EffectivityYear, type TermSemester } from "./types";
import { toast } from "sonner";

export default function EffectivityYearsPage() {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedYear, setSelectedYear] = useState<EffectivityYear | null>(
    null
  );

  const { data: years, isLoading } = useEffectivityYears();
  const createMutation = useCreateEffectivityYear();
  const updateMutation = useUpdateEffectivityYear();
  const deleteMutation = useDeleteEffectivityYear();
  const toggleStatusMutation = useToggleEffectivityYearStatus();
  const setCurrentMutation = useSetCurrentYear();

  const handleAdd = async (data: Partial<EffectivityYear>) => {
    try {
      await createMutation.mutateAsync(data);
      setIsAddDialogOpen(false);
      toast.success("Academic year created successfully");
    } catch (error: any) {
      toast.error(error.message || "Failed to create academic year");
    }
  };

  const handleEdit = (year: EffectivityYear) => {
    setSelectedYear(year);
    setIsEditDialogOpen(true);
  };

  const handleUpdate = async (data: Partial<EffectivityYear>) => {
    if (!selectedYear) return;

    try {
      await updateMutation.mutateAsync({ id: selectedYear.id, data });
      setIsEditDialogOpen(false);
      setSelectedYear(null);
      toast.success("Academic year updated successfully");
    } catch (error: any) {
      toast.error(error.message || "Failed to update academic year");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteMutation.mutateAsync(id);
      toast.success("Academic year deleted successfully");
    } catch (error: any) {
      toast.error(error.message || "Failed to delete academic year");
    }
  };

  const handleToggleStatus = async (id: string) => {
    try {
      await toggleStatusMutation.mutateAsync(id);
      toast.success("Status updated successfully");
    } catch (error: any) {
      toast.error(error.message || "Failed to update status");
    }
  };

  const handleSetCurrent = async (id: string, semester: TermSemester) => {
    try {
      await setCurrentMutation.mutateAsync({ id, semester });
      const yearRange = years?.find((year) => year.id === id)?.yearRange ?? "";
      toast.success(
        `Current term set to ${yearRange} ${termSemesterLabel(semester)}. Teaching units recalculated for all faculty.`
      );
      return true;
    } catch (error) {
      toast.error(error instanceof Error && error.message ? error.message : "Failed to set current term");
      return false;
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              <div>
                <CardTitle>Academic Years</CardTitle>
                <CardDescription>
                  Manage academic year periods for curriculum and sections
                </CardDescription>
              </div>
            </div>
            <Button onClick={() => setIsAddDialogOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Add Academic Year
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <EffectivityYearTable
            data={years || []}
            loading={isLoading}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onToggleStatus={handleToggleStatus}
            onSetCurrent={handleSetCurrent}
            isSettingCurrent={setCurrentMutation.isPending}
          />
        </CardContent>
      </Card>

      <AddEffectivityYearDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        onAdd={handleAdd}
        isLoading={createMutation.isPending}
      />

      {selectedYear && (
        <EditEffectivityYearDialog
          year={selectedYear}
          open={isEditDialogOpen}
          onOpenChange={setIsEditDialogOpen}
          onUpdate={handleUpdate}
          isLoading={updateMutation.isPending}
        />
      )}
    </div>
  );
}
