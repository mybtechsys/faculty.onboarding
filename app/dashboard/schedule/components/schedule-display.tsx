"use client";

import { useState, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import {
  TableIcon,
  CalendarDays,
  Plus,
  Download,
  FileText,
  Printer,
} from "lucide-react";
import { ScheduleTable } from "./schedule-table";
import { ScheduleTableGrid } from "./schedule-table-grid";
import { AddScheduleDialog } from "./add-schedule-dialog";
import { EditScheduleDialog } from "./edit-schedule-dialog";
import { QuickAddScheduleDialog } from "./quick-add-schedule-dialog";
import { ViewScheduleDialog } from "./view-schedule-dialog";
import { DuplicateScheduleDialog } from "./duplicate-schedule-dialog";
import { DeleteScheduleDialog } from "./delete-schedule-dialog";
import {
  useSchedules,
  useCreateSchedule,
  useUpdateSchedule,
  useDeleteSchedule,
} from "../hooks/use-schedules";
import { toast } from "sonner";
import { generateSectionSchedulePDF } from "@/lib/utils/section-schedule-pdf";
import {
  exportScheduleToCSV,
  generatePrintableSchedule,
} from "@/lib/utils/schedule-export";
import { useSection } from "../../sections/hooks/use-sections";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type {
  ScheduleData,
  CreateScheduleRequest,
  UpdateScheduleRequest,
} from "../data/schema";
import type { ScheduleConfig } from "./schedule-configuration";
import type { ScheduleViewItem, ScheduleView } from "@/lib/types/schedule";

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

  // Fetch schedules for the selected section
  const scheduleFilters = {
    sectionId,
    academicYear: config.academicYear,
    semester: config.semester,
    curriculumId: config.curriculumId,
  };
  
  console.log("ScheduleDisplay filters:", scheduleFilters);
  
  const {
    data: schedules = [],
    isLoading,
    refetch,
  } = useSchedules(scheduleFilters);

  // Fetch section details for export
  const { data: sectionData } = useSection(sectionId);

  const createScheduleMutation = useCreateSchedule();
  const updateScheduleMutation = useUpdateSchedule();
  const deleteScheduleMutation = useDeleteSchedule();

  const handleEdit = (schedule: ScheduleData) => {
    setSelectedSchedule(schedule);
    setIsEditDialogOpen(true);
  };

  const handleDelete = (scheduleOrId: ScheduleData | string) => {
    if (typeof scheduleOrId === 'string') {
      // If we only have an ID, we need to find the full schedule object
      const schedule = schedules.find(s => s.id === scheduleOrId);
      if (schedule) {
        setScheduleToDelete(schedule);
        setIsDeleteDialogOpen(true);
      }
    } else {
      // We have the full schedule object
      setScheduleToDelete(scheduleOrId);
      setIsDeleteDialogOpen(true);
    }
  };

  const handleDeleteConfirm = async () => {
    console.log("handleDeleteConfirm called");
    console.log("scheduleToDelete:", scheduleToDelete);
    
    if (!scheduleToDelete) {
      console.log("No schedule to delete");
      return;
    }
    
    try {
      console.log("Calling deleteScheduleMutation with ID:", scheduleToDelete.id);
      await deleteScheduleMutation.mutateAsync(scheduleToDelete.id);
      toast.success('Schedule deleted successfully!');
      setIsDeleteDialogOpen(false);
      setScheduleToDelete(null);
      // Close all other dialogs
      setIsViewDialogOpen(false);
      setIsEditDialogOpen(false);
      setSelectedSchedule(null);
    } catch (error: any) {
      console.error("Delete failed:", error);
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
      
      // Check if the schedule has overload warning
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
      toast.error(error.message || "Failed to add schedule");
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
    } catch (error: any) {
      toast.error(error.message || "Failed to update schedule");
    }
  };

  const handleOpenAddDialog = () => {
    setIsAddDialogOpen(true);
  };

  const handleDuplicateSchedule = (schedule: ScheduleData) => {
    setSelectedSchedule(schedule);
    setIsDuplicateDialogOpen(true);
  };

  const handleDuplicateSubmit = async (duplicateData: CreateScheduleRequest) => {
    try {
      console.log("Sending duplicate request:", duplicateData);
      const result = await createScheduleMutation.mutateAsync(duplicateData);
      console.log("Duplicate result:", result);
      
      // Check if the schedule has overload warning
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
    } catch (error: any) {
      console.error("Duplicate error:", error);
      toast.error(error.message || "Failed to duplicate schedule");
    }
  };

  const handleExportPDF = async () => {
    if (!sectionData) {
      toast.error("Section data not loaded");
      return;
    }

    try {
      // Convert schedules to ScheduleViewItem format
      const scheduleViewItems: ScheduleViewItem[] = schedules.map(
        (schedule) => ({
          id: schedule.id,
          day: schedule.day,
          timeSlot: `${schedule.timeFrom}-${schedule.timeTo}`,
          startTime: schedule.timeFrom,
          endTime: schedule.timeTo,
          courseCode: schedule.code || "",
          courseName: schedule.courseName || "",
          faculty: schedule.facultyName || "TBA",
          room: schedule.roomName || "TBA",
          section: sectionData.name,
          deliveryMode: schedule.deliveryMode || schedule.modality || "Regular",
          enrolledStudents: 0, // You might want to fetch this from actual enrollment data
          capacity: 40, // Default capacity, you might want to fetch from room data
          units: schedule.units || 0,
        })
      );

      const scheduleView: ScheduleView = {
        entityId: sectionData.id,
        entityName: sectionData.name,
        entityType: "SECTION",
        semester: `${config.semester.replace(/_/g, " ")} ${
          config.academicYear
        }`,
        schedules: scheduleViewItems,
        metadata: {
          totalClasses: schedules.length,
          totalHours: schedules.reduce((total, s) => {
            const start = new Date(`2000-01-01T${s.timeFrom}`);
            const end = new Date(`2000-01-01T${s.timeTo}`);
            return total + (end.getTime() - start.getTime()) / (1000 * 60 * 60);
          }, 0),
          department: sectionData.curriculum?.program?.name || "",
        },
      };

      // Get institute name from curriculum details
      const instituteName = config.curriculumDetails?.instituteName || "Institute of Arts and Sciences";

      const pdf = await generateSectionSchedulePDF({
        section: sectionData,
        scheduleView,
        institutionName: "Dalubhasaang Politekniko ng Lungsod ng Baliwag",
        departmentName: instituteName,
        programName: config.curriculumDetails?.programName || sectionData.curriculum?.program?.name || "Program Name",
        leftLogo: "/brand/print-logo.png",
        rightLogo: "/brand/btech-logo.png",
      });

      pdf.save(
        `${sectionData.name}_Schedule_${config.academicYear}_${config.semester}.pdf`
      );
      toast.success("Schedule exported as PDF");
    } catch (error) {
      console.error("Error exporting PDF:", error);
      toast.error("Failed to export schedule as PDF");
    }
  };

  const handleExportCSV = () => {
    if (!sectionData) {
      toast.error("Section data not loaded");
      return;
    }

    try {
      const scheduleViewItems: ScheduleViewItem[] = schedules.map(
        (schedule) => ({
          id: schedule.id,
          day: schedule.day,
          timeSlot: `${schedule.timeFrom}-${schedule.timeTo}`,
          startTime: schedule.timeFrom,
          endTime: schedule.timeTo,
          courseCode: schedule.code || "",
          courseName: schedule.courseName || "",
          faculty: schedule.facultyName || "TBA",
          room: schedule.roomName || "TBA",
          section: sectionData.name,
          deliveryMode: schedule.deliveryMode || schedule.modality || "Regular",
          enrolledStudents: 0,
          capacity: 40,
        })
      );

      exportScheduleToCSV(
        scheduleViewItems,
        sectionData.name,
        `${config.semester.replace(/_/g, " ")} ${config.academicYear}`
      );
      toast.success("Schedule exported as CSV");
    } catch (error) {
      console.error("Error exporting CSV:", error);
      toast.error("Failed to export schedule as CSV");
    }
  };

  const handlePrint = () => {
    if (!sectionData) {
      toast.error("Section data not loaded");
      return;
    }

    try {
      const scheduleViewItems: ScheduleViewItem[] = schedules.map(
        (schedule) => ({
          id: schedule.id,
          day: schedule.day,
          timeSlot: `${schedule.timeFrom}-${schedule.timeTo}`,
          startTime: schedule.timeFrom,
          endTime: schedule.timeTo,
          courseCode: schedule.code || "",
          courseName: schedule.courseName || "",
          faculty: schedule.facultyName || "TBA",
          room: schedule.roomName || "TBA",
          section: sectionData.name,
          deliveryMode: schedule.deliveryMode || schedule.modality || "Regular",
          enrolledStudents: 0,
          capacity: 40,
        })
      );

      generatePrintableSchedule(
        scheduleViewItems,
        sectionData.name,
        `${config.semester.replace(/_/g, " ")} ${config.academicYear}`
      );
    } catch (error) {
      console.error("Error generating printable schedule:", error);
      toast.error("Failed to generate printable schedule");
    }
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
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                disabled={schedules.length === 0}
              >
                <Download className="mr-2 h-4 w-4" />
                Export
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={handleExportPDF}>
                <FileText className="mr-2 h-4 w-4" />
                Export as PDF (with organization info)
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleExportCSV}>
                <Download className="mr-2 h-4 w-4" />
                Export as CSV
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handlePrint}>
                <Printer className="mr-2 h-4 w-4" />
                Print Schedule
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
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

      {/* Dialogs */}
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

      {selectedSchedule && (
        <EditScheduleDialog
          open={isEditDialogOpen}
          onOpenChange={setIsEditDialogOpen}
          scheduleId={selectedSchedule.id}
          onUpdate={handleUpdateSchedule}
          onDelete={handleDelete}
        />
      )}

      <ViewScheduleDialog
        open={isViewDialogOpen}
        onOpenChange={setIsViewDialogOpen}
        schedule={selectedSchedule}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onDuplicate={handleDuplicateSchedule}
      />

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

      <DuplicateScheduleDialog
        open={isDuplicateDialogOpen}
        onOpenChange={setIsDuplicateDialogOpen}
        originalSchedule={selectedSchedule}
        scheduleId={selectedSchedule?.id}
        onDuplicate={handleDuplicateSubmit}
        isLoading={createScheduleMutation.isPending}
      />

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
