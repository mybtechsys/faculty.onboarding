"use client";

import { useState, useRef } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Calendar, Plus, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useScheduleData } from "@/components/schedule/hooks/use-schedule-data";
import {
  SemesterFilter,
  toSemesterParam,
} from "@/components/schedule/semester-filter";
import { ScheduleTable } from "@/app/dashboard/schedule/components/schedule-table";
import { ScheduleTableGrid } from "@/app/dashboard/schedule/components/schedule-table-grid";
import { ScheduleDetailsDialog } from "@/app/dashboard/schedule/components/schedule-details-dialog";
import { EditScheduleDialog } from "@/app/dashboard/schedule/components/edit-schedule-dialog";
import { DuplicateScheduleDialog } from "@/app/dashboard/schedule/components/duplicate-schedule-dialog";
import { DeleteScheduleDialog } from "@/app/dashboard/schedule/components/delete-schedule-dialog";
import { AddScheduleDialog } from "@/app/dashboard/schedule/components/add-schedule-dialog";
import { ScheduleViewToggle } from "@/app/dashboard/schedule/components/schedule-view-toggle";
import { ExportMenu } from "@/app/dashboard/schedule/components/export-menu";
import {
  useCreateSectionSchedule,
  useUpdateSectionSchedule,
  useDeleteSectionSchedule,
  useToggleSectionScheduleStatus,
} from "../hooks/use-section-schedules";
import { toast } from "sonner";
import type { ScheduleData } from "@/app/dashboard/schedule/data/schema";
import { TIME_SLOTS, parseTimeSlot } from "@/lib/constants/time-slots";
import { getTimeSlotFromRawTime } from "@/app/dashboard/schedule/utils/time-slot-helper";

interface SectionScheduleSectionProps {
  sectionId: string;
  sectionName: string;
  academicYear?: string;
  semester?: string;
  curriculumId?: string;
  sectionData?: any; // Full section data
  curriculumDetails?: {
    programName?: string;
    instituteName?: string;
  };
  readOnly?: boolean; // Hide edit/delete actions for dean users
  academicYearFilter?: string; // Filter schedules by academic year
  effectivityYears?: any[]; // List of academic years for the filter
  onAcademicYearChange?: (year: string) => void; // Callback when year changes
  yearsLoading?: boolean; // Loading state for years
  semesterFilter?: string; // Filter schedules by semester within the academic year
  onSemesterChange?: (semester: string) => void; // Callback when semester changes
}

export function SectionScheduleSection({
  sectionId,
  sectionName,
  academicYear,
  semester,
  curriculumId,
  sectionData,
  curriculumDetails,
  readOnly = false,
  academicYearFilter,
  effectivityYears = [],
  onAcademicYearChange,
  yearsLoading = false,
  semesterFilter,
  onSemesterChange,
}: SectionScheduleSectionProps) {
  const [selectedSchedule, setSelectedSchedule] = useState<ScheduleData | null>(
    null
  );
  const [viewSchedule, setViewSchedule] = useState<ScheduleData | null>(null);
  const [editSchedule, setEditSchedule] = useState<ScheduleData | null>(null);
  const [duplicateSchedule, setDuplicateSchedule] =
    useState<ScheduleData | null>(null);
  const [deleteSchedule, setDeleteSchedule] = useState<ScheduleData | null>(
    null
  );
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [viewMode, setViewMode] = useState<"table" | "calendar">("calendar");
  const [filters, setFilters] = useState({});
  const [prefilledTimeSlot, setPrefilledTimeSlot] = useState<{
    day: string;
    timeFrom: string;
    timeTo: string;
  } | null>(null);

  // Ref for the schedule grid to enable PDF export
  const scheduleGridRef = useRef<HTMLDivElement>(null);

  // Fetch schedule data for the section
  const {
    data: scheduleData,
    isLoading,
    error,
    refetch,
  } = useScheduleData({
    type: "section",
    entityId: sectionId,
    academicYear: academicYearFilter,
    semester: toSemesterParam(semesterFilter),
    filters: filters,
  });

  // CRUD hooks
  const createSchedule = useCreateSectionSchedule(sectionId, sectionName);
  const updateSchedule = useUpdateSectionSchedule();
  const deleteScheduleMutation = useDeleteSectionSchedule();
  const toggleStatus = useToggleSectionScheduleStatus();

  // Handle actions
  const handleView = (schedule: ScheduleData) => {
    setViewSchedule(schedule);
  };

  const handleEdit = (schedule: ScheduleData) => {
    setEditSchedule(schedule);
  };

  const handleDuplicate = (schedule: ScheduleData) => {
    setDuplicateSchedule(schedule);
  };

  const handleDelete = (schedule: ScheduleData) => {
    setDeleteSchedule(schedule);
  };

  const handleToggleStatus = async (schedule: ScheduleData) => {
    try {
      await toggleStatus.mutateAsync(schedule.id);
      refetch();
    } catch (error) {
      // Error handled in hook
    }
  };

  const handleAdd = async (data: any) => {
    // This will throw an error if creation fails, which the dialog will catch
    await createSchedule.mutateAsync(data);
    refetch();
    setPrefilledTimeSlot(null); // Clear prefilled time after successful add
    // Dialog will handle closing on success
  };

  const handleUpdate = async (data: any) => {
    if (!editSchedule) return;
    try {
      await updateSchedule.mutateAsync({ id: editSchedule.id, data });
      setEditSchedule(null);
      refetch();
    } catch (error) {
      // Error handled in hook
    }
  };

  const handleDuplicateConfirm = async (data: any) => {
    try {
      await createSchedule.mutateAsync(data);
      setDuplicateSchedule(null);
      refetch();
    } catch (error) {
      // Error handled in hook
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteSchedule) return;
    try {
      await deleteScheduleMutation.mutateAsync(deleteSchedule.id);
      setDeleteSchedule(null);
      // Close any other open dialogs
      setViewSchedule(null);
      setEditSchedule(null);
      refetch();
    } catch (error) {
      // Error handled in hook
    }
  };

  // Transform ScheduleViewItemDto to ScheduleData format
  const schedules: ScheduleData[] =
    scheduleData?.schedules?.map((item: any) => {
      // Get time slots from the raw time values
      const { fromSlot, toSlot } = getTimeSlotFromRawTime(
        item.startTime,
        item.endTime
      );

      return {
        id: item.id,
        code: item.courseCode,
        courseName: item.courseName,
        day: item.day,
        timeFrom: item.startTime,
        timeTo: item.endTime,
        timeSlotFrom: fromSlot,
        timeSlotTo: toSlot,
        roomId: item.roomId,
        roomName: item.room,
        facultyName: item.faculty,
        facultyId: item.facultyId,
        sectionId: sectionId,
        sectionName: item.section || sectionName,
        deliveryMode: item.deliveryMode || "REGULAR",
        modality: item.modality || "FACE_TO_FACE",
        setType: item.setType || "NA",
        semester: semester || scheduleData?.semester || "CURRENT",
        scheduleStatus: "CREATED",
        studentGroup: item.studentGroup,
        courseId: item.courseId || "",
        curriculumId: curriculumId || "",
        academicYear: academicYear || new Date().getFullYear().toString(),
        assignedTo: "SECTION",
        units: item.units || 3,
        lec: item.lec || 0,
        lab: item.lab || 0,
        prep: item.prep || 0,
      };
    }) || [];

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Section Schedule
          </CardTitle>
          <CardDescription>Loading schedules...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="h-8 bg-muted animate-pulse rounded" />
            <div className="h-64 bg-muted animate-pulse rounded" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Section Schedule
          </CardTitle>
          <CardDescription>Error loading schedules</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-destructive">
            Failed to load schedules. Please try again.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
            <div className="flex-1">
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Section Schedule
              </CardTitle>
              <CardDescription>
                View and manage the class schedule for {sectionName}
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              {/* Academic Year Filter */}
              {effectivityYears.length > 0 && onAcademicYearChange && (
                <div className="flex flex-col gap-1.5 min-w-[200px]">
                  <label className="text-xs font-medium text-muted-foreground">Academic Year</label>
                  <Select
                    value={academicYearFilter}
                    onValueChange={onAcademicYearChange}
                    disabled={yearsLoading || effectivityYears.length === 0}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select year..." />
                    </SelectTrigger>
                    <SelectContent>
                      {effectivityYears.map((year) => (
                        <SelectItem key={year.id} value={year.yearRange}>
                          {year.yearRange}
                          {year.isCurrent && " (Current)"}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
              {/* Semester Filter */}
              {onSemesterChange && (
                <SemesterFilter
                  value={semesterFilter}
                  onValueChange={onSemesterChange}
                  label="Semester"
                />
              )}
              {!readOnly && (
                <ExportMenu
                  schedules={schedules}
                  entityName={sectionName}
                  gridRef={scheduleGridRef}
                  entityType="SECTION"
                  entityData={sectionData}
                  academicYear={academicYear}
                  semester={semester}
                  curriculumDetails={curriculumDetails}
                />
              )}
              {!readOnly && (
                <Button size="sm" onClick={() => setShowAddDialog(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Schedule
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Schedule View */}
          {schedules.length > 0 && (
            <div className="space-y-4">
              {/* View Toggle */}
              <div className="flex justify-between items-center">
                <p className="text-sm text-muted-foreground">
                  {schedules.length} schedule{schedules.length !== 1 ? "s" : ""}{" "}
                  found
                </p>
                <ScheduleViewToggle
                  view={viewMode}
                  onViewChange={setViewMode}
                />
              </div>

              {/* Schedule Display */}
              {viewMode === "table" ? (
                <ScheduleTable
                  schedules={schedules}
                  onView={handleView}
                  onEdit={!readOnly ? handleEdit : undefined}
                  onDuplicate={!readOnly ? handleDuplicate : undefined}
                  onDelete={!readOnly ? handleDelete : undefined}
                  onToggleStatus={!readOnly ? handleToggleStatus : undefined}
                  hideColumns={["section"]}
                />
              ) : (
                <div ref={scheduleGridRef}>
                  <ScheduleTableGrid
                    schedules={schedules}
                    onScheduleClick={handleView}
                    viewOnlyMode={readOnly}
                    isAddMode={false}
                    onCellClick={!readOnly ? (day, timeFrom, timeTo) => {
                      console.log("Calendar cell clicked:", {
                        day,
                        timeFrom,
                        timeTo,
                      });

                      // Set the time slot data in the same format as the main schedule page
                      // The AddScheduleDialog will convert these to TIME_SLOTS format
                      setPrefilledTimeSlot({
                        day,
                        timeFrom, // Keep as 24-hour format (e.g., "10:00")
                        timeTo, // Keep as 24-hour format (e.g., "10:30")
                      });
                      setShowAddDialog(true);
                    } : undefined}
                  />
                </div>
              )}
            </div>
          )}

          {/* Empty State */}
          {!isLoading && schedules.length === 0 && (
            <div className="text-center py-12">
              <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground mb-4">
                No schedules assigned to this section yet.
              </p>
              {!readOnly && (
                <Button onClick={() => setShowAddDialog(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add First Schedule
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dialogs - Only render add/edit dialogs if not readOnly */}
      {!readOnly && (
        <AddScheduleDialog
          open={showAddDialog}
          onOpenChange={(open) => {
            setShowAddDialog(open);
            if (!open) setPrefilledTimeSlot(null); // Clear time slot when closing
          }}
          onAdd={handleAdd}
          defaultValues={(() => {
            const values: any = {
              sectionId,
              ...(academicYear && { academicYear }),
              ...(semester && { semester }),
              ...(curriculumId && { curriculumId }),
              ...(prefilledTimeSlot && {
                day: prefilledTimeSlot.day.toUpperCase(),
                timeFrom: prefilledTimeSlot.timeFrom,
                timeTo: prefilledTimeSlot.timeTo,
              }),
            };
            return values;
          })()}
        />
      )}

      {viewSchedule && (
        <ScheduleDetailsDialog
          schedule={viewSchedule}
          open={!!viewSchedule}
          onOpenChange={(open) => !open && setViewSchedule(null)}
          onEdit={!readOnly ? handleEdit : undefined}
          onDuplicate={!readOnly ? handleDuplicate : undefined}
          onDelete={!readOnly ? handleDelete : undefined}
          readOnly={readOnly}
        />
      )}

      {!readOnly && editSchedule && (
        <EditScheduleDialog
          scheduleId={editSchedule.id}
          open={!!editSchedule}
          onOpenChange={(open) => !open && setEditSchedule(null)}
          onUpdate={handleUpdate}
        />
      )}

      {!readOnly && duplicateSchedule && (
        <DuplicateScheduleDialog
          originalSchedule={duplicateSchedule}
          scheduleId={duplicateSchedule.id}
          open={!!duplicateSchedule}
          onOpenChange={(open) => !open && setDuplicateSchedule(null)}
          onDuplicate={handleDuplicateConfirm}
        />
      )}

      {deleteSchedule && (
        <DeleteScheduleDialog
          schedule={deleteSchedule}
          open={!!deleteSchedule}
          onOpenChange={(open) => !open && setDeleteSchedule(null)}
          onConfirm={handleDeleteConfirm}
        />
      )}
    </>
  );
}