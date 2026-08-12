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
import { Badge } from "@/components/ui/badge";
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
// import { ScheduleFilters } from "@/app/dashboard/schedule/components/schedule-filters";
import { ScheduleDetailsDialog } from "@/app/dashboard/schedule/components/schedule-details-dialog";
import { ProgramAdminEditScheduleDialog } from "@/app/program-administrator/schedules/components/program-admin-edit-schedule-dialog";
import { ProgramAdminDuplicateDialog } from "@/app/program-administrator/schedules/components/program-admin-duplicate-dialog";
import { DeleteScheduleDialog } from "@/app/dashboard/schedule/components/delete-schedule-dialog";
import { AddScheduleDialog } from "@/app/dashboard/schedule/components/add-schedule-dialog";
import { ScheduleViewToggle } from "@/app/dashboard/schedule/components/schedule-view-toggle";
import { ExportMenu } from "@/app/dashboard/schedule/components/export-menu";
import {
  useCreateFacultySchedule,
  useUpdateFacultySchedule,
  useDeleteFacultySchedule,
  useToggleFacultyScheduleStatus,
} from "../hooks/use-faculty-schedules";
import { toast } from "sonner";
import type { ScheduleData } from "@/app/dashboard/schedule/data/schema";
import { TIME_SLOTS, parseTimeSlot } from "@/lib/constants/time-slots";
import { getTimeSlotFromRawTime } from "@/app/dashboard/schedule/utils/time-slot-helper";

interface FacultyScheduleSectionProps {
  facultyId: string;
  facultyName: string;
  department?: string;
  facultyData?: any; // Full faculty data for PDF export
  readOnly?: boolean; // Hide edit/delete actions for faculty users
  academicYear?: string; // Filter schedules by academic year
  effectivityYears?: any[]; // List of academic years for the filter
  onAcademicYearChange?: (year: string) => void; // Callback when year changes
  yearsLoading?: boolean; // Loading state for years
  semester?: string; // Filter schedules by semester within the academic year
  onSemesterChange?: (semester: string) => void; // Callback when semester changes
}

export function FacultyScheduleSection({
  facultyId,
  facultyName,
  department,
  facultyData,
  readOnly = false,
  academicYear,
  effectivityYears = [],
  onAcademicYearChange,
  yearsLoading = false,
  semester,
  onSemesterChange,
}: FacultyScheduleSectionProps) {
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

  // Fetch schedule data for the faculty
  const {
    data: scheduleData,
    isLoading,
    error,
    refetch,
  } = useScheduleData({
    type: "faculty",
    entityId: facultyId,
    academicYear: academicYear,
    semester: toSemesterParam(semester),
    filters: filters,
  });

  // CRUD hooks
  const createSchedule = useCreateFacultySchedule(facultyId, facultyName);
  const updateSchedule = useUpdateFacultySchedule();
  const deleteScheduleMutation = useDeleteFacultySchedule();
  const toggleStatus = useToggleFacultyScheduleStatus();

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
        name: item.courseName,
        day: item.day,
        dayOfWeek: item.day,
        timeFrom: item.startTime,
        timeTo: item.endTime,
        startTime: item.startTime,
        endTime: item.endTime,
        timeSlotFrom: fromSlot,
        timeSlotTo: toSlot,
        facultyId: item.facultyId || facultyId,
        facultyName: item.faculty || facultyName,
        roomId: item.roomId,
        roomName: item.room,
        sectionId: item.sectionId || item.section,
        sectionName: item.section,
        deliveryMode: item.deliveryMode || "REGULAR",
        modality: item.modality || "FACE_TO_FACE",
        setType: item.setType || "NA",
        semester: item.semester || "FIRST_SEMESTER",
        yearLevel: item.yearLevel || scheduleData?.yearLevel || "FIRST_YEAR",
        scheduleStatus: item.scheduleStatus || "CREATED", // Use scheduleStatus from backend
        status: item.scheduleStatus || "CREATED",
        studentGroup: item.studentGroup,
        courseId: item.courseId || "",
        curriculumId: item.curriculumId || "",
        subjectId: item.subjectId,
        subjectName: item.subjectName,
        academicYear: item.academicYear || scheduleData?.academicYear || new Date().getFullYear().toString(),
        assignedTo: item.facultyId || facultyId,
        units: item.units || 3,
        lec: item.lec || 0,
        lab: item.lab || 0,
        prep: item.prep || 0,
        isOverload: item.isOverload || false,
        isSplitSchedule: item.isSplitSchedule,
        parentScheduleId: item.parentScheduleId,
        subject: item.subject || {
          id: item.subjectId,
          code: item.courseCode,
          name: item.subjectName || item.courseName,
          units: item.units || 3,
        },
        section: item.section || {
          id: item.sectionId,
          name: item.section,
        },
        faculty: item.faculty || {
          id: item.facultyId || facultyId,
          name: item.faculty || facultyName,
        },
        room: item.room || {
          id: item.roomId,
          roomNumber: item.room,
        },
      };
    }) || [];

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Teaching Schedule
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

  // Only show error if there's an actual API error AND we don't have data
  // If scheduleData exists (even with empty schedules array), don't show error
  if (error && !scheduleData) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Teaching Schedule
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
          <div className="flex justify-between items-start gap-4">
            <div className="flex-1">
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Teaching Schedule
              </CardTitle>
              <CardDescription>
                Manage teaching schedule for{" "}
                {scheduleData?.entityName || facultyName}
                {(scheduleData?.metadata?.department || department) &&
                  ` • ${scheduleData?.metadata?.department || department}`}
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              {/* Academic Year Filter */}
              {effectivityYears.length > 0 && onAcademicYearChange && (
                <div className="flex flex-col gap-1.5 min-w-[200px]">
                  <label className="text-xs font-medium text-muted-foreground">
                    Academic Year Filter
                  </label>
                  <Select
                    value={academicYear}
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
                  value={semester}
                  onValueChange={onSemesterChange}
                />
              )}
              {!readOnly && (
                <ExportMenu
                  schedules={schedules}
                  entityName={facultyName}
                  gridRef={scheduleGridRef}
                  entityType="FACULTY"
                  entityData={
                    facultyData || {
                      id: facultyId,
                      name: facultyName,
                      department: department,
                    }
                  }
                  academicYear={new Date().getFullYear().toString()}
                  semester="CURRENT"
                  scheduleViewMetadata={scheduleData?.metadata}
                />
              )}
              {/* {!readOnly && (
                <Button size="sm" onClick={() => setShowAddDialog(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Schedule
                </Button>
              )} */}
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Schedule View */}
          {schedules.length > 0 && (
            <div className="space-y-4">
              {/* View Toggle and Legend */}
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-4">
                  <p className="text-sm text-muted-foreground">
                    {schedules.length} schedule
                    {schedules.length !== 1 ? "s" : ""} found
                    {scheduleData?.metadata?.totalHours &&
                      ` • ${scheduleData.metadata.totalHours} hours total`}
                  </p>
                  {schedules.some((s) => s.scheduleStatus === "FORWARDED") && (
                    <div className="flex items-center gap-2 text-xs">
                      <div className="bg-purple-200 border-2 border-purple-500 px-2 py-1 rounded-full font-bold text-purple-900">
                        FWD
                      </div>
                      <span className="text-muted-foreground">
                        = Forwarded Schedule
                      </span>
                    </div>
                  )}
                  {schedules.some((s) => s.isOverload) && (
                    <div className="flex items-center gap-2 text-xs">
                      <Badge variant="destructive" className="text-xs">
                        OL
                      </Badge>
                      <span className="text-muted-foreground">
                        = Overload Schedule
                      </span>
                    </div>
                  )}
                </div>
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
                  hideColumns={["faculty"]}
                />
              ) : (
                <div ref={scheduleGridRef}>
                  <ScheduleTableGrid
                    schedules={schedules}
                    onScheduleClick={handleView}
                    viewOnlyMode={readOnly}
                    isAddMode={false}
                    onCellClick={
                      !readOnly
                        ? (day, timeFrom, timeTo) => {
                            // Set the time slot data in the same format as the main schedule page
                            // The AddScheduleDialog will convert these to TIME_SLOTS format
                            setPrefilledTimeSlot({
                              day,
                              timeFrom, // Keep as 24-hour format (e.g., "10:00")
                              timeTo, // Keep as 24-hour format (e.g., "10:30")
                            });
                            setShowAddDialog(true);
                          }
                        : undefined
                    }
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
                {readOnly
                  ? "You don't have any scheduled classes yet."
                  : "No schedules assigned to this faculty member yet."}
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

      {/* Dialogs - Only render add dialog if not readOnly */}
      {!readOnly && (
        <AddScheduleDialog
          open={showAddDialog}
          onOpenChange={(open) => {
            setShowAddDialog(open);
            if (!open) setPrefilledTimeSlot(null); // Clear time slot when closing
          }}
          onAdd={handleAdd}
          defaultValues={(() => {
            const values = {
              facultyId,
              facultyName,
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
        <ProgramAdminEditScheduleDialog
          schedule={editSchedule}
          open={!!editSchedule}
          onOpenChange={(open) => !open && setEditSchedule(null)}
          onSave={handleUpdate}
        />
      )}

      {!readOnly && duplicateSchedule && (
        <ProgramAdminDuplicateDialog
          schedule={duplicateSchedule}
          open={!!duplicateSchedule}
          onOpenChange={(open) => !open && setDuplicateSchedule(null)}
          onConfirm={handleDuplicateConfirm}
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
