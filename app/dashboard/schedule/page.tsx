"use client";

import { useState, useEffect, useMemo } from "react";
import { Plus, Download } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { ScheduleTable } from "./components/schedule-table";
import { AddScheduleDialog } from "./components/add-schedule-dialog";
import { EditScheduleDialog } from "./components/edit-schedule-dialog";
import { ScheduleFilters, ScheduleFilterValues } from "./components/schedule-filters";
import {
  useSchedules,
  useSchedulesSimple,
  useCreateSchedule,
  useUpdateSchedule,
  useDeleteSchedule,
} from "./hooks/use-schedules";
import type { ScheduleData } from "./data/schema";
import { exportToCSV } from "@/lib/utils/export";
import { 
  mapDayOfWeek, 
  mapModality, 
  mapScheduleStatus, 
  mapSemester,
  mapSetType 
} from "@/components/mappers/enum-mappers";

export default function SchedulePage() {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState<ScheduleData | null>(null);
  // Initialize with default filters to match schedule-filters component
  const currentYear = new Date().getFullYear();
  const getCurrentSemester = (): string => {
    const month = new Date().getMonth() + 1;
    if (month >= 6 && month <= 10) return "FIRST_SEMESTER";
    if (month >= 11 || month <= 3) return "SECOND_SEMESTER";
    return "SUMMER";
  };

  const [filters, setFilters] = useState<ScheduleFilterValues>({
    academicYear: currentYear.toString(),
    semester: getCurrentSemester(),
    status: "CREATED",
  });

  // React Query hooks with filters
  const { data: schedules = [], isLoading, error } = useSchedules(filters);
  // TEMPORARY: Test simple fetch
  const { data: schedulesTmp = [], isLoading: isLoadingTmp, error: errorTmp } = useSchedulesSimple();
  const createScheduleMutation = useCreateSchedule();
  const updateScheduleMutation = useUpdateSchedule();
  const deleteScheduleMutation = useDeleteSchedule();

  // Debug logging
  console.log("Schedule Page Data:", {
    schedulesLength: schedules.length,
    schedulesTmpLength: schedulesTmp.length,
    isLoading,
    isLoadingTmp,
    error,
    errorTmp,
    filters,
    sampleSchedule: schedules[0],
    sampleScheduleTmp: schedulesTmp[0]
  });

  // Calculate summary statistics
  const summary = useMemo(() => {
    const totalSchedules = schedules.length;
    const byStatus = schedules.reduce((acc, schedule) => {
      acc[schedule.scheduleStatus] = (acc[schedule.scheduleStatus] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    const byModality = schedules.reduce((acc, schedule) => {
      acc[schedule.modality] = (acc[schedule.modality] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return { totalSchedules, byStatus, byModality };
  }, [schedules]);

  // Handle error
  useEffect(() => {
    if (error) {
      toast.error("Failed to fetch schedules");
      console.error("Error fetching schedules:", error);
    }
  }, [error]);

  // Function to add a new schedule
  const handleAddSchedule = async (schedule: Omit<ScheduleData, "id">) => {
    try {
      await createScheduleMutation.mutateAsync(schedule);
      setIsAddDialogOpen(false);
      toast.success("Schedule added successfully");
    } catch (error: any) {
      const errorMessage = error.message || "Failed to add schedule";
      toast.error(errorMessage);
      console.error("Error adding schedule:", error);
    }
  };

  // Function to edit a schedule
  const handleEditSchedule = async (updatedSchedule: ScheduleData) => {
    try {
      await updateScheduleMutation.mutateAsync({
        id: updatedSchedule.id,
        data: updatedSchedule,
      });
      setIsEditDialogOpen(false);
      setSelectedSchedule(null);
      toast.success("Schedule updated successfully");
    } catch (error: any) {
      const errorMessage = error.message || "Failed to update schedule";
      toast.error(errorMessage);
      console.error("Error updating schedule:", error);
    }
  };

  // Function to open edit dialog
  const handleEdit = (schedule: ScheduleData) => {
    setSelectedSchedule(schedule);
    setIsEditDialogOpen(true);
  };

  // Function to delete a schedule
  const handleDeleteSchedule = async (id: string) => {
    try {
      await deleteScheduleMutation.mutateAsync(id);
      toast.success("Schedule deleted successfully");
    } catch (error: any) {
      const errorMessage = error.message || "Failed to delete schedule";
      toast.error(errorMessage);
      console.error("Error deleting schedule:", error);
    }
  };

  // Export functionality
  const handleExport = () => {
    const exportData = schedules.map(({ id, createdAt, updatedAt, ...rest }) => ({
      ...rest,
      day: mapDayOfWeek(rest.day),
      modality: mapModality(rest.modality),
      semester: mapSemester(rest.semester),
      scheduleStatus: mapScheduleStatus(rest.scheduleStatus),
      setType: mapSetType(rest.setType),
    }));
    
    exportToCSV(exportData, `schedules-${filters.academicYear}-${filters.semester || 'all'}`, [
      { key: "code", label: "Code" },
      { key: "academicYear", label: "Academic Year" },
      { key: "semester", label: "Semester" },
      { key: "facultyName", label: "Faculty" },
      { key: "roomName", label: "Room" },
      { key: "day", label: "Day" },
      { key: "timeFrom", label: "Start Time" },
      { key: "timeTo", label: "End Time" },
      { key: "modality", label: "Modality" },
      { key: "setType", label: "Set" },
      { key: "scheduleStatus", label: "Status" },
      { key: "assignedTo", label: "Institute" },
    ]);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Schedule Management</h1>
          <p className="text-muted-foreground">
            Manage class schedules and academic timetables
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleExport}
            disabled={schedules.length === 0}
          >
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
          <Button onClick={() => setIsAddDialogOpen(true)} size="sm">
            <Plus className="mr-2 h-4 w-4" />
            Add Schedule
          </Button>
        </div>
      </div>

      {/* Filters */}
      <ScheduleFilters onFilterChange={setFilters} isLoading={isLoading} />

      {/* Summary Section */}
      {!isLoading && schedules.length > 0 && (
        <div className="grid gap-4 md:grid-cols-4 mb-6">
          <div className="border rounded-lg p-4">
            <div className="text-2xl font-bold">{summary.totalSchedules}</div>
            <p className="text-xs text-muted-foreground">Total Schedules</p>
          </div>
          <div className="border rounded-lg p-4">
            <div className="text-2xl font-bold">{summary.byStatus.FINAL || 0}</div>
            <p className="text-xs text-muted-foreground">Finalized</p>
          </div>
          <div className="border rounded-lg p-4">
            <div className="text-2xl font-bold">{summary.byStatus.CREATED || 0}</div>
            <p className="text-xs text-muted-foreground">In Progress</p>
          </div>
          <div className="border rounded-lg p-4">
            <div className="text-2xl font-bold">
              {summary.byModality.FACE_TO_FACE || 0}
            </div>
            <p className="text-xs text-muted-foreground">Face to Face</p>
          </div>
        </div>
      )}

      {/* Schedule Table */}
      {isLoading ? (
        <div className="flex items-center justify-center p-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading schedules...</p>
          </div>
        </div>
      ) : schedules.length === 0 ? (
        <div className="text-center p-8">
          <p className="text-muted-foreground mb-4">No schedules found for the current filters.</p>
          <Button onClick={() => setIsAddDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Create First Schedule
          </Button>
        </div>
      ) : (
        <ScheduleTable
          schedules={schedules}
          onEdit={handleEdit}
          onDelete={handleDeleteSchedule}
          isLoading={isLoading}
        />
      )}

      {/* Dialogs */}
      <AddScheduleDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        onAdd={handleAddSchedule}
        isLoading={createScheduleMutation.isPending}
      />

      {selectedSchedule && (
        <EditScheduleDialog
          open={isEditDialogOpen}
          onOpenChange={setIsEditDialogOpen}
          schedule={selectedSchedule}
          onUpdate={handleEditSchedule}
          isLoading={updateScheduleMutation.isPending}
        />
      )}
    </div>
  );
}