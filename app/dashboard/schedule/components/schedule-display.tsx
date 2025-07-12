"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { TableIcon, CalendarDays, Plus, Download } from "lucide-react";
import { ScheduleTable } from "./schedule-table";
import { ScheduleTimeGrid } from "./schedule-time-grid";
import { AddScheduleDialog } from "./add-schedule-dialog";
import { EditScheduleDialog } from "./edit-schedule-dialog";
import { useSchedules, useCreateSchedule, useUpdateSchedule, useDeleteSchedule } from "../hooks/use-schedules";
import { toast } from "sonner";
import type { ScheduleData, CreateScheduleRequest, UpdateScheduleRequest } from "../data/schema";
import type { ScheduleConfig } from "./schedule-configuration";

interface ScheduleDisplayProps {
  config: ScheduleConfig;
  sectionId: string;
}

export function ScheduleDisplay({ config, sectionId }: ScheduleDisplayProps) {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState<ScheduleData | null>(null);
  const [viewMode, setViewMode] = useState<"table" | "calendar">("calendar");

  // Fetch schedules for the selected section
  const { data: schedules = [], isLoading, refetch } = useSchedules({
    sectionId,
    academicYear: config.academicYear,
    semester: config.semester,
    curriculumId: config.curriculumId
  });

  const createScheduleMutation = useCreateSchedule();
  const updateScheduleMutation = useUpdateSchedule();
  const deleteScheduleMutation = useDeleteSchedule();

  const handleEdit = (schedule: ScheduleData) => {
    setSelectedSchedule(schedule);
    setIsEditDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteScheduleMutation.mutateAsync(id);
      toast.success("Schedule deleted successfully");
    } catch (error: any) {
      toast.error(error.message || "Failed to delete schedule");
    }
  };

  const handleScheduleClick = (schedule: ScheduleData) => {
    setSelectedSchedule(schedule);
    setIsEditDialogOpen(true);
  };

  const handleAddSchedule = async (schedule: CreateScheduleRequest) => {
    try {
      await createScheduleMutation.mutateAsync(schedule);
      toast.success("Schedule added successfully");
      setIsAddDialogOpen(false);
    } catch (error: any) {
      toast.error(error.message || "Failed to add schedule");
    }
  };

  const handleUpdateSchedule = async (updatedSchedule: UpdateScheduleRequest) => {
    if (!selectedSchedule) return;
    
    try {
      await updateScheduleMutation.mutateAsync({
        id: selectedSchedule.id,
        data: updatedSchedule
      });
      toast.success("Schedule updated successfully");
      setIsEditDialogOpen(false);
      setSelectedSchedule(null);
    } catch (error: any) {
      toast.error(error.message || "Failed to update schedule");
    }
  };

  const handleOpenAddDialog = () => {
    setIsAddDialogOpen(true);
  };

  const handleExport = () => {
    // TODO: Implement export functionality
    toast.info("Export functionality coming soon!");
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading schedules...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with actions */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold">Section Schedule</h2>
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
          <Button onClick={handleOpenAddDialog} size="sm">
            <Plus className="mr-2 h-4 w-4" />
            Add Schedule
          </Button>
        </div>
      </div>

      {/* View Toggle and Schedule Display */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>
              {schedules.length} {schedules.length === 1 ? 'Schedule' : 'Schedules'} Found
            </CardTitle>
            <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as "table" | "calendar")}>
              <TabsList>
                <TabsTrigger value="calendar" className="flex items-center gap-2">
                  <CalendarDays className="h-4 w-4" />
                  Calendar View
                </TabsTrigger>
                <TabsTrigger value="table" className="flex items-center gap-2">
                  <TableIcon className="h-4 w-4" />
                  Table View
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </CardHeader>
        <CardContent>
          {schedules.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground mb-4">
                No schedules found for this section.
              </p>
              <Button onClick={handleOpenAddDialog}>
                <Plus className="mr-2 h-4 w-4" />
                Create First Schedule
              </Button>
            </div>
          ) : (
            <>
              {viewMode === "calendar" ? (
                <ScheduleTimeGrid 
                  schedules={schedules}
                  onScheduleClick={handleScheduleClick}
                />
              ) : (
                <ScheduleTable
                  schedules={schedules}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  isLoading={false}
                />
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Dialogs */}
      <AddScheduleDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        onAdd={handleAddSchedule}
        defaultValues={{
          curriculumId: config.curriculumId,
          academicYear: config.academicYear,
          semester: config.semester,
          sectionId: sectionId
        }}
      />

      {selectedSchedule && (
        <EditScheduleDialog
          open={isEditDialogOpen}
          onOpenChange={setIsEditDialogOpen}
          schedule={selectedSchedule}
          onUpdate={handleUpdateSchedule}
        />
      )}
    </div>
  );
}