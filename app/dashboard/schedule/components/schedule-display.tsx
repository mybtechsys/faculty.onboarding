"use client";

import { useState, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import {
  TableIcon,
  CalendarDays,
  Plus,
} from "lucide-react";
import { ScheduleTable } from "./schedule-table";
import { ScheduleTableGrid } from "./schedule-table-grid";
import { AddScheduleDialog } from "./add-schedule-dialog";
import { EditScheduleDialog } from "./edit-schedule-dialog";
import { QuickAddScheduleDialog } from "./quick-add-schedule-dialog";
import { ScheduleDetailsDialog } from "./schedule-details-dialog";
import { DuplicateScheduleDialog } from "./duplicate-schedule-dialog";
import { DeleteScheduleDialog } from "./delete-schedule-dialog";
import { ExportMenu } from "./export-menu";
import {
  useSchedules,
  useCreateSchedule,
  useUpdateSchedule,
  useDeleteSchedule,
} from "../hooks/use-schedules";
import { toast } from "sonner";
import { useSection } from "../../sections/hooks/use-sections";
import type {
  ScheduleData,
  CreateScheduleRequest,
  UpdateScheduleRequest,
} from "../data/schema";
import type { ScheduleConfig } from "./schedule-configuration";

interface ScheduleDisplayProps {
  config: ScheduleConfig;
  sectionId: string;
}

export function ScheduleDisplay({ config, sectionId }: ScheduleDisplayProps) {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isQuickAddDialogOpen, setIsQuickAddDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isDuplicateDialogOpen, setIsDuplicateDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState<ScheduleData | null>(
    null
  );
  const [scheduleToDelete, setScheduleToDelete] = useState<ScheduleData | null>(
    null
  );
  const [viewMode, setViewMode] = useState<"table" | "grid">("grid");
  const [quickAddData, setQuickAddData] = useState({
    day: "Monday",
    timeFrom: "08:00",
    timeTo: "08:30",
  });
  const scheduleGridRef = useRef<HTMLDivElement>(null);

  const scheduleFilters = {
    sectionId,
    academicYear: config.academicYear,
    semester: config.semester,
    curriculumId: config.curriculumId,
  };
  
  
  const {
    data: schedules = [],
    isLoading,
    refetch,
  } = useSchedules(scheduleFilters);

  const { data: sectionData } = useSection(sectionId);

  const createScheduleMutation = useCreateSchedule();
  const updateScheduleMutation = useUpdateSchedule();
  const deleteScheduleMutation = useDeleteSchedule();

  const handleEdit = (schedule: ScheduleData) => {
    setSelectedSchedule(schedule);
    setIsViewDialogOpen(false); // Close the view dialog first
    setIsEditDialogOpen(true);
  };

  const handleDelete = (scheduleOrId: ScheduleData | string) => {
    if (typeof scheduleOrId === 'string') {
      const schedule = schedules.find(s => s.id === scheduleOrId);
      if (schedule) {
        setScheduleToDelete(schedule);
        setIsDeleteDialogOpen(true);
      }
    } else {
      setScheduleToDelete(scheduleOrId);
      setIsDeleteDialogOpen(true);
    }
  };

  const handleDeleteConfirm = async () => {
    
    if (!scheduleToDelete) {
      return;
    }
    
    try {
      await deleteScheduleMutation.mutateAsync(scheduleToDelete.id);
      toast.success('Schedule deleted successfully!');
      setIsDeleteDialogOpen(false);
      setScheduleToDelete(null);
      setIsViewDialogOpen(false);
      setIsEditDialogOpen(false);
      setSelectedSchedule(null);
    } catch (error) {
      toast.error(error?.message || 'Failed to delete schedule');
    }
  };

  const handleScheduleClick = (schedule: ScheduleData) => {
    setSelectedSchedule(schedule);
    setIsViewDialogOpen(true);
  };

  const handleViewSchedule = (schedule: ScheduleData) => {
    setSelectedSchedule(schedule);
    setIsViewDialogOpen(true);
  };

  const handleCellClick = (day: string, timeFrom: string, timeTo: string) => {
    setQuickAddData({ day, timeFrom, timeTo });
    setIsQuickAddDialogOpen(true);
  };

  const handleAddSchedule = async (schedule: CreateScheduleRequest) => {
    try {
      const result = await createScheduleMutation.mutateAsync(schedule);
      
      if (result?.overloadWarning) {
        toast.warning(result.overloadWarning, {
          duration: 5000,
          description: "The faculty has exceeded their regular load units."
        });
      } else {
        toast.success("Schedule added successfully");
      }
      
      setIsAddDialogOpen(false);
    } catch (error: any) {
      // Re-throw the error so the dialog can handle it and display the error message
      // The dialog will keep itself open and show the error at the top
      throw error;
    }
  };

  const handleUpdateSchedule = async (
    updatedSchedule: UpdateScheduleRequest
  ) => {
    if (!selectedSchedule) return;

    try {
      await updateScheduleMutation.mutateAsync({
        id: selectedSchedule.id,
        data: updatedSchedule,
      });
      toast.success("Schedule updated successfully");
      setIsEditDialogOpen(false);
      setSelectedSchedule(null);
    } catch (error) {
      toast.error(error.message || "Failed to update schedule");
    }
  };

  const handleOpenAddDialog = () => {
    setIsAddDialogOpen(true);
  };

  const handleDuplicateSchedule = (schedule: ScheduleData) => {
    setSelectedSchedule(schedule);
    setIsViewDialogOpen(false); // Close the view dialog first
    setIsDuplicateDialogOpen(true);
  };

  const handleDuplicateSubmit = async (duplicateData: CreateScheduleRequest) => {
    try {
      const result = await createScheduleMutation.mutateAsync(duplicateData);
      
      if (result?.overloadWarning) {
        toast.warning(result.overloadWarning, {
          duration: 5000,
          description: "The faculty has exceeded their regular load units."
        });
      } else {
        toast.success("Schedule duplicated successfully");
      }
      
      setIsDuplicateDialogOpen(false);
      setSelectedSchedule(null);
    } catch (error) {
      toast.error(error.message || "Failed to duplicate schedule");
    }
  };

  // Export handlers are now managed by ExportMenu component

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
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold">Section Schedule</h2>
        <div className="flex items-center gap-2">
          <ExportMenu
            schedules={schedules}
            entityName={sectionData?.name || "Section"}
            semester={config.semester}
            entityType="SECTION"
            entityData={sectionData}
            academicYear={config.academicYear}
            curriculumDetails={{
              programName: config.curriculumDetails?.programName || sectionData?.curriculum?.program?.name,
              instituteName: config.curriculumDetails?.instituteName || sectionData?.curriculum?.program?.institute?.name
            }}
          />
          <Button onClick={handleOpenAddDialog} size="sm">
            <Plus className="mr-2 h-4 w-4" />
            Add Schedule
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>
              {schedules.length}{" "}
              {schedules.length === 1 ? "Schedule" : "Schedules"} Found
            </CardTitle>
            <Tabs
              value={viewMode}
              onValueChange={(v) => setViewMode(v as "table" | "grid")}
            >
              <TabsList>
                <TabsTrigger
                  value="grid"
                  className="flex items-center gap-2"
                >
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
              {viewMode === "grid" ? (
                <div ref={scheduleGridRef}>
                  <ScheduleTableGrid
                    schedules={schedules}
                    onScheduleClick={handleScheduleClick}
                    onCellClick={handleCellClick}
                    isAddMode={true}
                    onEditSchedule={handleEdit}
                    onDeleteSchedule={handleDelete}
                    onViewSchedule={handleViewSchedule}
                    onDuplicateSchedule={handleDuplicateSchedule}
                  />
                </div>
              ) : (
                <ScheduleTable
                  schedules={schedules}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  onDuplicate={handleDuplicateSchedule}
                  isLoading={false}
                />
              )}
            </>
          )}
        </CardContent>
      </Card>

      <AddScheduleDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        onAdd={handleAddSchedule}
        defaultValues={{
          curriculumId: config.curriculumId,
          academicYear: config.academicYear,
          semester: config.semester,
          sectionId: sectionId,
        }}
      />

      {selectedSchedule && isEditDialogOpen && (
        <EditScheduleDialog
          open={isEditDialogOpen}
          onOpenChange={(open) => {
            setIsEditDialogOpen(open);
            if (!open) {
              setSelectedSchedule(null);
            }
          }}
          scheduleId={selectedSchedule.id}
          onUpdate={handleUpdateSchedule}
          onDelete={handleDelete}
        />
      )}

      {isViewDialogOpen && selectedSchedule && (
        <ScheduleDetailsDialog
          open={isViewDialogOpen}
          onOpenChange={(open) => {
            setIsViewDialogOpen(open);
            if (!open) {
              setSelectedSchedule(null);
            }
          }}
          schedule={selectedSchedule}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onDuplicate={handleDuplicateSchedule}
        />
      )}

      <QuickAddScheduleDialog
        open={isQuickAddDialogOpen}
        onOpenChange={setIsQuickAddDialogOpen}
        onAdd={handleAddSchedule}
        prefilledData={{
          curriculumId: config.curriculumId,
          academicYear: config.academicYear,
          semester: config.semester,
          sectionId: sectionId,
          day: quickAddData.day,
          timeFrom: quickAddData.timeFrom,
          timeTo: quickAddData.timeTo,
        }}
      />

      {isDuplicateDialogOpen && selectedSchedule && (
        <DuplicateScheduleDialog
          open={isDuplicateDialogOpen}
          onOpenChange={(open) => {
            setIsDuplicateDialogOpen(open);
            if (!open) {
              setSelectedSchedule(null);
            }
          }}
          originalSchedule={selectedSchedule}
          scheduleId={selectedSchedule?.id}
          onDuplicate={handleDuplicateSubmit}
          isLoading={createScheduleMutation.isPending}
        />
      )}

      <DeleteScheduleDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        schedule={scheduleToDelete}
        onConfirm={handleDeleteConfirm}
        isLoading={deleteScheduleMutation.isPending}
      />
    </div>
  );
}
