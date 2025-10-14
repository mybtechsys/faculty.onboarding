"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, BookOpen, Building2, User, CalendarDays, Clock, Plus, Pencil, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { useAuthStore } from "@/lib/store/auth-store";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import api from "@/lib/api";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { useQueryClient } from "@tanstack/react-query";
import { useForwardedSubjectDetails } from "../../hooks/use-forwarded-subject-details";
import { ScheduleTableGrid } from "@/app/dashboard/schedule/components/schedule-table-grid";
import { semesterOptions } from "@/components/mappers/enum-mappers";
import { AssignScheduleDialog } from "../components/assign-schedule-dialog";
import { EditScheduleDialog } from "../components/edit-schedule-dialog";
import { ProgramAdminDuplicateDialog } from "@/app/program-administrator/schedules/components/program-admin-duplicate-dialog";

// Time slots for validation (30-minute intervals)
const TIME_SLOTS = [
  "07:00", "07:30", "08:00", "08:30", "09:00", "09:30",
  "10:00", "10:30", "11:00", "11:30", "12:00", "12:30",
  "13:00", "13:30", "14:00", "14:30", "15:00", "15:30",
  "16:00", "16:30", "17:00", "17:30", "18:00", "18:30",
  "19:00", "19:30", "20:00"
];

export default function AssignForwardedSubjectPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const forwardId = params.id as string;
  const isViewMode = searchParams.get("view") === "true";

  // State for schedules and section
  const [schedules, setSchedules] = useState<any[]>([]);
  const [isLoadingSchedules, setIsLoadingSchedules] = useState(false);
  const [sourceSection, setSourceSection] = useState<any>(null);
  const [isAssignMode, setIsAssignMode] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isAssigning, setIsAssigning] = useState(false);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<{
    day: string;
    timeFrom: string;
    timeTo: string;
  } | null>(null);
  const [editSchedule, setEditSchedule] = useState<any>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isFindingSchedule, setIsFindingSchedule] = useState(false);
  const [duplicateSchedule, setDuplicateSchedule] = useState<any>(null);
  const [isDuplicateDialogOpen, setIsDuplicateDialogOpen] = useState(false);

  // Load forwarded subject details
  const { data: forward, isLoading: isLoadingForward } = useForwardedSubjectDetails(forwardId);

  // Extract name parts from email if firstName/lastName are missing
  const extractNameFromEmail = (email: string) => {
    if (!email) return { firstName: '', lastName: '' };
    const namePart = email.split('@')[0];
    // Handle common email formats: firstname.lastname, firstnamelastname, etc.
    const parts = namePart.split(/[._-]/);
    if (parts.length >= 2) {
      return {
        firstName: parts[0],
        lastName: parts[parts.length - 1]
      };
    }
    return { firstName: namePart, lastName: '' };
  };

  // Get effective user name (from user object or extracted from email)
  const effectiveFirstName = user?.firstName || extractNameFromEmail(user?.email || '').firstName;
  const effectiveLastName = user?.lastName || extractNameFromEmail(user?.email || '').lastName;

  // Check if current logged-in user is the assignee (receiver) who can edit
  // Use faculty ID for reliable matching
  const isAssignee = forward && user && (
    // Primary check: Compare faculty IDs (most reliable)
    (forward.assignedToId && user.facultyId && String(forward.assignedToId) === String(user.facultyId)) ||
    // Fallback: Email-based check
    (forward.assignedToEmail && user.email &&
     forward.assignedToEmail.toLowerCase() === user.email.toLowerCase())
  );

  // User can edit if they are the assignee and not in view mode
  const canEdit = !isViewMode && isAssignee;

  // Check if there are any schedules for this forwarded subject (reactive)
  const subjectSchedulesCount = schedules.filter(s =>
    s.subjectId === (forward?.subjectId || forward?.subject?.id)
  ).length;

  // Show "Assign to Schedule" button if:
  // 1. User is PROGRAM_ADMIN
  // 2. Not in view mode
  // 3. Status is PENDING OR there are no schedules for this subject
  const shouldShowButton = !isViewMode && user?.role === "PROGRAM_ADMIN" &&
    (forward?.status === "PENDING" || subjectSchedulesCount === 0);

  // Debug logging - ONLY ONCE when forward data is loaded
  useEffect(() => {
    if (forward) {
      console.log("=== PERMISSION CHECK ===");
      console.log("forward.assignedToId:", forward?.assignedToId);
      console.log("user.facultyId:", user?.facultyId);
      console.log("user object:", user);
      console.log("ID Match:", forward?.assignedToId === user?.facultyId);
      console.log("isAssignee:", isAssignee);
      console.log("canEdit:", canEdit);
      console.log("shouldShowButton:", shouldShowButton);
      console.log("forward.status:", forward?.status);
      console.log("=========================");
    }
  }, [forward?.id, user?.facultyId]);

  // Load SOURCE section details and schedules when forward data is available
  useEffect(() => {
    if (forward?.sourceSectionId) {
      loadSectionDetails(forward.sourceSectionId);
      loadSectionSchedules(forward.sourceSectionId);
    }
  }, [forward]);

  const loadSectionSchedules = async (sectionId: string) => {
    setIsLoadingSchedules(true);
    try {
      const response = await api.get(`/schedules?sectionId=${sectionId}&size=1000`);
      const data = response.data?.data || response.data || {};
      // Handle paginated response
      const schedulesList = data.content || data || [];
      setSchedules(Array.isArray(schedulesList) ? schedulesList : []);
    } catch (error) {
      console.error("Failed to load schedules:", error);
      toast.error("Failed to load section schedules");
      setSchedules([]);
    } finally {
      setIsLoadingSchedules(false);
    }
  };

  const loadSectionDetails = async (sectionId: string) => {
    try {
      const response = await api.get(`/sections/${sectionId}`);
      const data = response.data?.data || response.data;
      setSourceSection(data);
    } catch (error) {
      console.error("Failed to load section details:", error);
    }
  };

  const handleBack = () => {
    router.push("/program-administrator/forwarded-subjects");
  };

  const handleQuickAdd = (day: string, timeFrom: string, timeTo: string) => {
    if (!forward?.sourceSectionId) {
      toast.error("No source section specified for this forwarded subject");
      return;
    }

    // Subtract 30 minutes from the end time to match user expectation
    // When they drag to 08:30, they want it to end at 08:30, not 09:00
    const adjustedEndTime = (() => {
      const [hours, minutes] = timeTo.split(":").map(Number);
      const totalMinutes = hours * 60 + minutes - 30; // Subtract 30 minutes
      if (totalMinutes < 0) return timeTo; // Safety check
      const newHours = Math.floor(totalMinutes / 60);
      const newMinutes = totalMinutes % 60;
      return `${newHours.toString().padStart(2, "0")}:${newMinutes.toString().padStart(2, "0")}`;
    })();

    // Validate minimum 1-hour duration using adjusted time
    const startIdx = TIME_SLOTS.indexOf(timeFrom);
    const endIdx = TIME_SLOTS.indexOf(adjustedEndTime);

    if (startIdx === -1 || endIdx === -1) {
      toast.error("Invalid time selection");
      return;
    }

    // Each slot is 30 minutes, so minimum 2 slots for 1 hour
    if (endIdx - startIdx < 2) {
      toast.error("Schedule duration must be at least 1 hour");
      return;
    }

    // Store the selected time slot with adjusted end time
    setSelectedTimeSlot({ day, timeFrom, timeTo: adjustedEndTime });
    setIsDialogOpen(true);
  };

  const handleDeleteClick = () => {
    setShowDeleteConfirm(true);
  };

  const handleDuplicateClick = () => {
    if (editSchedule) {
      setDuplicateSchedule(editSchedule);
      setIsDuplicateDialogOpen(true);
      setIsEditDialogOpen(false);
    }
  };

  const handleDuplicateConfirm = async (duplicateData: any) => {
    if (!duplicateSchedule || !forward?.sourceSectionId) {
      toast.error("Missing required information");
      return;
    }

    try {
      toast.info("Creating duplicate schedule...");

      const curriculumId = duplicateSchedule.curriculumId || forward?.sourceCurriculumId || forward?.curriculumId;

      const response = await api.post(`/schedules`, {
        curriculumId: curriculumId,
        subjectId: duplicateSchedule.subjectId || forward?.subjectId || forward?.subject?.id,
        sectionId: forward.sourceSectionId,
        day: duplicateData.day,
        timeFrom: duplicateData.timeFrom,
        timeTo: duplicateData.timeTo,
        roomId: duplicateData.roomId,
        facultyId: duplicateData.facultyId,
        modality: duplicateData.modality || "FACE_TO_FACE",
        setType: duplicateData.setType || "NA",
        semester: duplicateSchedule.semester || forward?.semester,
        academicYear: duplicateSchedule.academicYear || forward?.academicYear,
        scheduleStatus: "FORWARDED",
        assignedTo: duplicateSchedule.assignedTo || forward?.assignedToName || forward?.assignedTo,
        isOverload: duplicateSchedule.isOverload || false,
        isSplitSchedule: true,
        parentScheduleId: duplicateSchedule.id,
      });

      if (response.data?.success) {
        toast.success("Duplicate schedule created successfully!");
        setIsDuplicateDialogOpen(false);
        setDuplicateSchedule(null);

        // Invalidate queries to refresh data
        queryClient.invalidateQueries({ queryKey: ["schedules"] });
        queryClient.invalidateQueries({ queryKey: ["program-admin-schedules"] });

        // Reload the schedules for this section
        if (forward?.sourceSectionId) {
          await loadSectionSchedules(forward.sourceSectionId);
        }
      } else {
        toast.error("Failed to create duplicate schedule");
      }
    } catch (error: any) {
      console.error("Failed to create duplicate schedule:", error);
      toast.error(error.response?.data?.message || "Failed to create duplicate schedule");
    }
  };

  const handleDeleteConfirm = async () => {
    if (!editSchedule) {
      toast.error("No schedule selected for deletion");
      return;
    }

    setIsDeleting(true);
    setShowDeleteConfirm(false);

    try {
      toast.info("Deleting forwarded schedule...");

      // Delete the schedule
      const response = await api.delete(`/schedules/${editSchedule.id}`);

      if (response.data?.success || response.status === 200 || response.status === 204) {
        // Check how many schedules remain for this subject
        const remainingSchedules = schedules.filter(s =>
          s.subjectId === (forward?.subjectId || forward?.subject?.id) &&
          s.id !== editSchedule.id
        );

        // Only reset status to PENDING if this was the last schedule
        if (remainingSchedules.length === 0) {
          try {
            await api.patch(`/forwarded-subjects/${forwardId}/reset-status`);
            toast.success("Last schedule deleted. Forwarded subject reset to pending.");
          } catch (resetError) {
            console.error("Failed to reset forwarded subject status:", resetError);
            toast.warning("Schedule deleted but failed to reset forwarded status");
          }
        } else {
          toast.success(`Schedule deleted. ${remainingSchedules.length} schedule(s) remaining.`);
        }

        setIsEditDialogOpen(false);
        setEditSchedule(null);

        // Invalidate queries to refresh data
        queryClient.invalidateQueries({ queryKey: ["schedules"] });
        queryClient.invalidateQueries({ queryKey: ["program-admin-schedules"] });
        queryClient.invalidateQueries({ queryKey: ["forwarded-subject", forwardId] });

        // IMPORTANT: Invalidate forwarded subjects queries to refresh the list page
        queryClient.invalidateQueries({ queryKey: ["forwarded-subjects"] });
        queryClient.invalidateQueries({ queryKey: ["forwarded-subjects-inbox"] });
        queryClient.invalidateQueries({ queryKey: ["forwarded-subjects-sent"] });
        queryClient.invalidateQueries({ queryKey: ["forwarded-subjects-all"] });

        // Reload the schedules for this section
        if (forward?.sourceSectionId) {
          await loadSectionSchedules(forward.sourceSectionId);
        }

        // Only navigate away if this was the last schedule
        if (remainingSchedules.length === 0) {
          router.push("/program-administrator/forwarded-subjects");
        }
      } else {
        toast.error("Failed to delete schedule");
      }
    } catch (error: any) {
      console.error("Failed to delete schedule:", error);
      toast.error(error.response?.data?.message || "Failed to delete schedule");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleUpdateSchedule = async (updateData: any) => {
    if (!editSchedule) {
      toast.error("No schedule selected for editing");
      return;
    }

    setIsUpdating(true);

    try {
      toast.info("Updating schedule...");

      // Use the curriculum ID from the schedule or forwarded subject
      const curriculumId = editSchedule.curriculumId || forward?.sourceCurriculumId || forward?.curriculumId;

      const response = await api.put(`/schedules/${editSchedule.id}`, {
        curriculumId: curriculumId,
        subjectId: editSchedule.subjectId || forward?.subjectId || forward?.subject?.id,
        day: updateData.day,
        timeFrom: updateData.timeFrom,
        timeTo: updateData.timeTo,
        roomId: updateData.roomId,
        facultyId: updateData.facultyId,
        modality: updateData.modality || "FACE_TO_FACE",
        setType: updateData.setType || "NA",
        semester: editSchedule.semester || forward?.semester,
        academicYear: editSchedule.academicYear || forward?.academicYear,
        scheduleStatus: "FORWARDED",
        assignedTo: editSchedule.assignedTo || forward?.assignedToName || forward?.assignedTo,
        // CRITICAL: Preserve split schedule properties
        isSplitSchedule: editSchedule.isSplitSchedule,
        parentScheduleId: editSchedule.parentScheduleId,
        isOverload: editSchedule.isOverload,
      });

      if (response.data?.success) {
        toast.success("Schedule updated successfully!");
        setIsEditDialogOpen(false);
        setEditSchedule(null);

        // Invalidate schedules query and reload
        queryClient.invalidateQueries({ queryKey: ["schedules"] });

        // Reload the schedules for this section to show the update
        if (forward?.sourceSectionId) {
          await loadSectionSchedules(forward.sourceSectionId);
        }
      } else {
        toast.error("Failed to update schedule");
      }
    } catch (error: any) {
      console.error("Failed to update schedule:", error);
      toast.error(error.response?.data?.message || "Failed to update schedule");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleAssignConfirm = async (dialogData: any) => {
    if (!selectedTimeSlot || !forward?.sourceSectionId) {
      toast.error("Missing required information");
      return;
    }

    setIsAssigning(true);

    try {
      toast.info("Assigning forwarded subject to schedule...");

      // Use the curriculum ID from the forwarded subject
      const curriculumId = forward?.sourceCurriculumId || forward?.curriculumId;

      const response = await api.post(`/forwarded-subjects/${forwardId}/assign`, {
        sectionId: forward.sourceSectionId,
        curriculumId: curriculumId,
        day: selectedTimeSlot.day,
        timeFrom: selectedTimeSlot.timeFrom,
        timeTo: selectedTimeSlot.timeTo,
        roomId: dialogData.roomId,
        facultyId: dialogData.facultyId,  // Send the selected faculty ID
        modality: dialogData.modality,
        setType: dialogData.setType,
      });

      if (response.data?.success) {
        toast.success("Forwarded subject successfully assigned!");
        setIsAssignMode(false);
        setIsDialogOpen(false);
        setSelectedTimeSlot(null);

        // Invalidate queries to refresh data
        queryClient.invalidateQueries({ queryKey: ["schedules"] });
        queryClient.invalidateQueries({ queryKey: ["program-admin-schedules"] });
        queryClient.invalidateQueries({ queryKey: ["forwarded-subject", forwardId] });

        // Reload the schedules for this section to show the update
        if (forward?.sourceSectionId) {
          await loadSectionSchedules(forward.sourceSectionId);
        }

        // Stay on the same page - no redirect
        // The page will now show the updated schedule with the green highlight
      } else {
        toast.error("Failed to assign forwarded subject");
      }
    } catch (error: any) {
      console.error("Failed to assign forwarded subject:", error);
      toast.error(error.response?.data?.message || "Failed to assign forwarded subject");
    } finally {
      setIsAssigning(false);
    }
  };

  const getYearLevelDisplay = (yearLevel: string) => {
    const levels: Record<string, string> = {
      FIRST_YEAR: "1st Year",
      SECOND_YEAR: "2nd Year",
      THIRD_YEAR: "3rd Year",
      FOURTH_YEAR: "4th Year",
      FIFTH_YEAR: "5th Year",
      GRADE_11: "Grade 11",
      GRADE_12: "Grade 12",
    };
    return levels[yearLevel] || yearLevel;
  };

  const getSemesterDisplay = (semester: string) => {
    const sem = semesterOptions.find((s) => s.value === semester);
    return sem?.label || semester;
  };

  if (isLoadingForward) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!forward) {
    return (
      <div className="space-y-6">
        <Button variant="ghost" size="sm" onClick={handleBack} className="gap-2">
          <ArrowLeft className="h-4 w-4" />
          Back to Forwarded Subjects
        </Button>
        <Card>
          <CardContent className="py-12">
            <div className="text-center text-muted-foreground">
              Forwarded subject not found
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleBack}
          className="gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Forwarded Subjects
        </Button>
      </div>

      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          {isViewMode ? "View Scheduled Subject" : "Assign Forwarded Subject"}
        </h1>
        <p className="text-muted-foreground mt-2">
          {isViewMode
            ? "Review the schedule for this forwarded subject"
            : "Select a section and time slot to schedule this forwarded subject"}
        </p>
      </div>

      {/* Subject Details Card */}
      <Card>
        <CardHeader>
          <CardTitle>Subject Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-muted-foreground" />
                <span className="font-semibold text-lg">
                  {forward.subjectCode} - {forward.subjectName}
                </span>
              </div>
              <div className="text-sm text-muted-foreground">
                Units: {forward.units} • Lec: {forward.lec} • Lab: {forward.lab} • Prep: {forward.prep}
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline">{getYearLevelDisplay(forward.yearLevel)}</Badge>
                <Badge variant="outline">{getSemesterDisplay(forward.semester)}</Badge>
                <Badge variant="outline">{forward.academicYear}</Badge>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center text-sm">
                <Building2 className="mr-2 h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">From:</span>
                <span className="ml-1 font-medium">{forward.sourceInstituteName}</span>
              </div>
              <div className="flex items-center text-sm">
                <User className="mr-2 h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Forwarded by:</span>
                <span className="ml-1 font-medium">{forward.forwardedByName}</span>
              </div>
              <div className="flex items-center text-sm">
                <Clock className="mr-2 h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Date:</span>
                <span className="ml-1">{format(new Date(forward.createdAt), "MMM dd, yyyy")}</span>
              </div>
            </div>
          </div>

          {forward.notes && (
            <>
              <Separator />
              <div>
                <Label className="text-sm text-muted-foreground">Notes</Label>
                <p className="mt-1 text-sm">{forward.notes}</p>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Source Section Info - Minimized */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-2xl font-bold text-blue-900">{forward?.sourceSectionName}</p>
              <div className="flex items-center gap-2">
                <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100">
                  {getYearLevelDisplay(forward?.yearLevel || "")}
                </Badge>
                <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100">
                  {getSemesterDisplay(forward?.semester || "")}
                </Badge>
                <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100">
                  {forward?.academicYear}
                </Badge>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              {shouldShowButton && (
                // Always show button for PENDING status
                !isAssignMode ? (
                  <Button
                    size="default"
                    onClick={() => setIsAssignMode(true)}
                    className="gap-2 bg-blue-600 hover:bg-blue-700"
                  >
                    <Plus className="h-4 w-4" />
                    Assign to Schedule
                  </Button>
                ) : (
                  <Button
                    size="default"
                    variant="outline"
                    onClick={() => setIsAssignMode(false)}
                    className="border-blue-300 text-blue-700 hover:bg-blue-50"
                  >
                    Cancel
                  </Button>
                )
              )}
              {canEdit && forward?.status === "SCHEDULED" && (() => {
                // Show scheduled badge for SCHEDULED status
                const subjectSchedules = schedules.filter(s =>
                  s.subjectId === (forward?.subjectId || forward?.subject?.id)
                );
                return (
                  <div className="flex flex-col gap-1">
                    <Badge className="bg-green-100 text-green-800 hover:bg-green-100 justify-center">
                      ✓ Scheduled ({subjectSchedules.length} schedule{subjectSchedules.length > 1 ? 's' : ''})
                    </Badge>
                    <p className="text-xs text-muted-foreground text-center">
                      Click schedules below to edit
                    </p>
                  </div>
                );
              })()}
              {(!canEdit || isViewMode) && forward?.status === "SCHEDULED" && (() => {
                const subjectSchedules = schedules.filter(s =>
                  s.subjectId === (forward?.subjectId || forward?.subject?.id)
                );
                return (
                  <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
                    ✓ Scheduled {subjectSchedules.length > 1 && `(${subjectSchedules.length} schedules)`}
                  </Badge>
                );
              })()}
              {!isAssignee && forward?.status === "SCHEDULED" && (
                <p className="text-xs text-muted-foreground">View-only (assigned to {forward?.assignedToName})</p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Assignment Mode Instruction */}
      {isAssignMode && forward && canEdit && (
        <div className="bg-blue-100 border-2 border-blue-500 rounded-lg p-4 mb-4">
          <p className="text-sm">
            <strong className="text-blue-600">Assignment Mode Active:</strong> Click and drag on empty slots in the schedule grid to select a time range for this forwarded subject ({forward.subjectCode} - {forward.subjectName}).
          </p>
        </div>
      )}

      {/* View Mode Instruction */}
      {(!canEdit || isViewMode) && forward?.status === "SCHEDULED" && (
        <div className="bg-green-100 border-2 border-green-500 rounded-lg p-4 mb-4">
          <p className="text-sm">
            <strong className="text-green-600">View Mode:</strong> This forwarded subject has been scheduled. The <span className="bg-yellow-200 px-1 rounded">yellow highlighted</span> schedule in the grid below is the assigned forwarded subject.
            {!isAssignee && <span> You cannot edit this schedule because it is assigned to {forward?.assignedToName}.</span>}
            {canEdit && <span> Click on it to edit if needed.</span>}
          </p>
        </div>
      )}

      {/* Schedule Grid */}
      {forward?.sourceSectionId && (
        <Card className={cn(
          "transition-all",
          isAssignMode && "ring-2 ring-blue-500 bg-blue-50/30"
        )}>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <CalendarDays className="h-5 w-5" />
                Source Section Schedule
              </CardTitle>
              <div className="flex items-center gap-2">
                {isAssignMode && (
                  <Badge className="bg-blue-500">
                    Assignment Mode Active
                  </Badge>
                )}
                <Badge variant="outline">
                  {schedules.length} scheduled
                </Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {isLoadingSchedules ? (
              <div className="flex items-center justify-center py-12">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                  <p className="text-sm text-muted-foreground">Loading schedules...</p>
                </div>
              </div>
            ) : (
              <ScheduleTableGrid
                schedules={schedules}
                onCellClick={isAssignMode && shouldShowButton ? handleQuickAdd : undefined}
                viewOnlyMode={true}
                isAddMode={isAssignMode && shouldShowButton}
                highlightedSubjectId={forward?.subjectId || forward?.subject?.id}
                onScheduleClick={(schedule) => {
                  // Enable editing ONLY if forwarded subject is assigned TO current user
                  // If forwarded BY current user, it's view-only
                  const isAssignedToMe = shouldShowButton || canEdit; // Check if assigned to current user
                  const isForwardedSchedule = schedule.subjectId === (forward?.subjectId || forward?.subject?.id);

                  console.log("=== SCHEDULE CLICK ===");
                  console.log("isAssignedToMe:", isAssignedToMe);
                  console.log("isForwardedSchedule:", isForwardedSchedule);
                  console.log("assignedToName:", forward?.assignedToName);
                  console.log("forwardedByName:", forward?.forwardedByName);
                  console.log("======================");

                  if (isAssignedToMe && isForwardedSchedule && !isViewMode) {
                    setEditSchedule(schedule);
                    setIsEditDialogOpen(true);
                  }
                }}
              />
            )}
            {!isAssignMode && canEdit && forward?.status !== "SCHEDULED" && (
              <div className="mt-4 p-4 bg-muted/50 rounded-lg">
                <p className="text-sm text-muted-foreground">
                  <strong>View-only mode:</strong> Existing schedules are shown in gray for reference. Click the "Assign to Schedule" button above to start assigning this subject.
                </p>
              </div>
            )}
            {(!canEdit || isViewMode) && forward?.status === "SCHEDULED" && (
              <div className="mt-4 p-4 bg-green-50 rounded-lg">
                <p className="text-sm text-green-800">
                  <strong>Schedule View:</strong> This subject has been successfully scheduled. The <span className="font-semibold bg-yellow-200 px-1 rounded">yellow highlighted</span> schedule is the forwarded subject.
                  {!isAssignee && <span> Only {forward?.assignedToName} can edit this schedule.</span>}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Assign Schedule Dialog */}
      <AssignScheduleDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        onConfirm={handleAssignConfirm}
        isLoading={isAssigning}
        forwardedSubject={forward}
        selectedTimeSlot={selectedTimeSlot}
      />

      {/* Edit Schedule Dialog */}
      <EditScheduleDialog
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
        onConfirm={handleUpdateSchedule}
        onDelete={handleDeleteClick}
        onDuplicate={handleDuplicateClick}
        isLoading={isUpdating}
        isDeleting={isDeleting}
        schedule={editSchedule}
        forwardedSubject={forward}
      />

      {/* Duplicate Schedule Dialog */}
      <ProgramAdminDuplicateDialog
        open={isDuplicateDialogOpen}
        onOpenChange={setIsDuplicateDialogOpen}
        schedule={duplicateSchedule}
        onConfirm={handleDuplicateConfirm}
      />

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Forwarded Schedule</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this forwarded subject schedule?
              <br />
              <br />
              <strong>Subject:</strong> {forward?.subjectCode} - {forward?.subjectName}
              <br />
              <strong>Section:</strong> {forward?.sourceSectionName}
              <br />
              <br />
              This action cannot be undone. The forwarded subject will be unassigned from the schedule.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting ? "Deleting..." : "Delete Schedule"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}