"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import React, { useEffect, useState, useMemo } from "react";
import { Loader2, AlertCircle, AlertTriangle } from "lucide-react";
import {
  useProgramAdminFaculty,
  useProgramAdminRooms,
} from "../../hooks/use-program-admin-options";
import { toast } from "sonner";
import api from "@/lib/api";
import type { ScheduleData } from "@/app/dashboard/schedule/data/schema";
import { useSchedule } from "@/app/dashboard/schedule/hooks/use-schedules";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Autocomplete } from "@/components/ui/autocomplete";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Label } from "@/components/ui/label";
import {
  modalityOptions,
  semesterOptions,
  dayOfWeekOptions,
  scheduleStatusOptions,
} from "@/components/mappers/enum-mappers";
import {
  TIME_SLOTS,
  parseTimeSlot,
  convertTo12Hour,
  createTimeSlot,
} from "@/lib/constants/time-slots";
import { YearLevelLabels, FacultyTypeLabels } from "@/lib/constants/enums";

// Define the form schema
const formSchema = z
  .object({
    curriculumId: z.string().min(1, "Curriculum is required"),
    academicYear: z.string().min(1, "Academic year is required"),
    semester: z.string().min(1, "Semester is required"),
    yearLevel: z.string().min(1, "Year level is required"),
    subjectId: z.string().min(1, "Subject is required"),
    sectionId: z.string().min(1, "Section is required"),
    roomId: z.string().min(1, "Room is required"),
    facultyId: z.string().min(1, "Faculty is required"),
    dayOfWeek: z.string().min(1, "Day of week is required"),
    timeIn: z.string().min(1, "Start time is required"),
    timeOut: z.string().min(1, "End time is required"),
    modality: z.string().min(1, "Modality is required"),
    status: z.string().min(1, "Status is required"),
  })
  .refine(
    (data) => {
      const startIdx = TIME_SLOTS.indexOf(data.timeIn);
      const endIdx = TIME_SLOTS.indexOf(data.timeOut);
      return startIdx < endIdx;
    },
    {
      message: "End time must be after start time",
      path: ["timeOut"],
    }
  )
  .refine(
    (data) => {
      const startIdx = TIME_SLOTS.indexOf(data.timeIn);
      const endIdx = TIME_SLOTS.indexOf(data.timeOut);
      // Each slot is 30 minutes, so minimum 2 slots for 1 hour
      return endIdx - startIdx >= 2;
    },
    {
      message: "Schedule duration must be at least 1 hour",
      path: ["timeOut"],
    }
  );

type FormValues = z.infer<typeof formSchema>;

// Sample academic years
const academicYears = ["2022-2023", "2023-2024", "2024-2025", "2025-2026"];

interface ProgramAdminEditScheduleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  schedule: ScheduleData | null;
  onSave: (schedule: any) => Promise<void>;
  isLoading?: boolean;
}

export function ProgramAdminEditScheduleDialog({
  open,
  onOpenChange,
  schedule,
  onSave,
  isLoading = false,
}: ProgramAdminEditScheduleDialogProps) {
  // Error state
  const [error, setError] = useState<string | null>(null);

  // Overload management state
  const [overloadInfo, setOverloadInfo] = useState<{
    facultyName: string;
    currentLoad: number;
    maxLoad: number;
    additionalUnits: number;
  } | null>(null);

  // Fetch full schedule details to get semester, academicYear, yearLevel
  const { data: fullScheduleData } = useSchedule(schedule?.id || "", {
    enabled: !!schedule?.id && open
  });

  // Merge the view data with full schedule data
  const mergedSchedule = useMemo(() => {
    if (!schedule) return null;
    if (!fullScheduleData) return schedule;

    // Merge data, prioritizing fullScheduleData for fields like semester, academicYear, yearLevel
    return {
      ...schedule,
      semester: fullScheduleData.semester || schedule.semester,
      academicYear: fullScheduleData.academicYear || schedule.academicYear,
      yearLevel: fullScheduleData.yearLevel || schedule.yearLevel,
      curriculumId: fullScheduleData.curriculumId || schedule.curriculumId,
    };
  }, [schedule, fullScheduleData]);

  // Use the hooks to fetch data
  const { data: facultyList = [], isLoading: isLoadingFaculty } =
    useProgramAdminFaculty(open);
  const { data: roomList = [], isLoading: isLoadingRooms } =
    useProgramAdminRooms(open);

  // Helper function to find matching time slot
  const findTimeSlot = (time: string): string => {
    if (!time) return TIME_SLOTS[0];

    // If time is already in 12-hour format (contains AM/PM), return it directly if it exists
    if (time.includes("AM") || time.includes("PM")) {
      const result = TIME_SLOTS.includes(time) ? time : TIME_SLOTS[0];
      return result;
    }

    // Handle database time format (HH:MM:SS or HH:MM)
    // Remove seconds if present
    const cleanTime = time.includes(":")
      ? time.split(":").slice(0, 2).join(":")
      : time;

    // Parse hours and minutes
    const [hours, minutes] = cleanTime.split(":");
    let hour12 = parseInt(hours, 10);
    const period = hour12 >= 12 ? "PM" : "AM";

    if (hour12 === 0) {
      hour12 = 12;
    } else if (hour12 > 12) {
      hour12 -= 12;
    }

    // Format with padding for ALL hours (not just single digits)
    // PM times 1-9 need "01:00 PM" not "1:00 PM" to match TIME_SLOTS
    const formattedHour = hour12.toString().padStart(2, "0");
    const timeSlot = `${formattedHour}:${minutes} ${period}`;

    // Find exact match in TIME_SLOTS
    if (TIME_SLOTS.includes(timeSlot)) {
      return timeSlot;
    }

    // If no exact match found, this is likely due to seconds being cut off
    // or some data inconsistency. Log it for debugging.

    // Don't try to find "closest" match - that was causing the 30-minute shift!
    // Instead, return the converted time slot if it's valid, otherwise default
    const hourNum = parseInt(formattedHour, 10);
    const minuteNum = parseInt(minutes, 10);

    // Check if it's a valid time
    if (hourNum >= 1 && hourNum <= 12 && minuteNum >= 0 && minuteNum < 60) {
      // If it's a valid time but not in our slots, it might be on a different interval
      // Round to nearest 30-minute interval
      const roundedMinutes =
        minuteNum < 15 ? "00" : minuteNum < 45 ? "30" : "00";
      const roundedTimeSlot = `${formattedHour}:${roundedMinutes} ${period}`;

      if (TIME_SLOTS.includes(roundedTimeSlot)) {
        return roundedTimeSlot;
      }
    }

    return TIME_SLOTS[0];
  };

  // Forward checking removed - functionality moved to subject level

  // Initialize the form with schedule data
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      curriculumId: "",
      academicYear: academicYears[1],
      semester: "FIRST_SEMESTER",
      yearLevel: "FIRST_YEAR",
      subjectId: "",
      sectionId: "",
      roomId: "",
      facultyId: "",
      dayOfWeek: "MONDAY",
      timeIn: "07:00 AM",
      timeOut: "08:00 AM",
      modality: "FACE_TO_FACE",
      status: "CREATED",
    },
  });

  // Set form values when schedule changes
  useEffect(() => {
    if (mergedSchedule && open) {
      console.log("=== EDIT DIALOG SCHEDULE DATA ===");
      console.log("Full schedule object:", mergedSchedule);
      console.log("timeFrom:", mergedSchedule.timeFrom);
      console.log("timeTo:", mergedSchedule.timeTo);
      console.log("startTime:", mergedSchedule.startTime);
      console.log("endTime:", mergedSchedule.endTime);
      console.log("semester:", mergedSchedule.semester);
      console.log("academicYear:", mergedSchedule.academicYear);
      console.log("yearLevel:", mergedSchedule.yearLevel);
      console.log("=================================");

      // Check if the schedule has nested faculty/room objects
      const facultyId =
        mergedSchedule.facultyId || mergedSchedule.faculty?.id || mergedSchedule.assignedTo || "";
      const roomId = mergedSchedule.roomId || mergedSchedule.room?.id || "";
      const sectionId = mergedSchedule.sectionId || mergedSchedule.section?.id || "";
      const subjectId = mergedSchedule.subjectId || mergedSchedule.subject?.id || "";

      // Set curriculum first
      const curriculumId =
        mergedSchedule.curriculumId || mergedSchedule.curriculum?.id || "";

      form.reset({
        curriculumId: curriculumId,
        academicYear: mergedSchedule.academicYear || academicYears[1],
        semester: mergedSchedule.semester || "FIRST_SEMESTER",
        yearLevel: mergedSchedule.yearLevel || "FIRST_YEAR",
        subjectId: subjectId,
        sectionId: sectionId,
        roomId: roomId,
        facultyId: facultyId,
        dayOfWeek: mergedSchedule.day || mergedSchedule.dayOfWeek || "MONDAY",
        timeIn: (() => {
          const rawTimeIn = mergedSchedule.timeFrom || mergedSchedule.startTime || "07:00";
          const convertedTimeIn = findTimeSlot(rawTimeIn);
          return convertedTimeIn;
        })(),
        timeOut: (() => {
          const rawTimeOut = mergedSchedule.timeTo || mergedSchedule.endTime || "08:00";
          const convertedTimeOut = findTimeSlot(rawTimeOut);
          return convertedTimeOut;
        })(),
        modality: mergedSchedule.modality || "FACE_TO_FACE",
        status: mergedSchedule.scheduleStatus || mergedSchedule.status || "CREATED",
      });
    }
  }, [mergedSchedule, open]);

  // Process options
  const facultyOptions = useMemo(() => {
    if (!facultyList || !Array.isArray(facultyList)) {
      return [];
    }

    return facultyList.map((faculty) => ({
      value: faculty.id || faculty.value,
      label: faculty.name || faculty.label,
      name: faculty.name,
      accountType: faculty.accountType || faculty.type,
      currentLoad: faculty.currentLoadUnits || 0,
      maxLoad: faculty.maxRegularUnits || 0,
      isOverloaded: faculty.isOverloaded || false,
      overloadUnits: faculty.overloadUnits || 0,
      availableUnits: faculty.availableUnits || 0,
    }));
  }, [facultyList]);

  const roomOptions = useMemo(() => {
    if (!roomList || !Array.isArray(roomList)) {
      return [];
    }

    return roomList.map((room) => {
      const roomType = room.isLaboratory
        ? "Laboratory"
        : room.isLecture
        ? "Lecture"
        : "Room";
      const locationInfo = room.building || room.location || "No Location";

      return {
        value: room.id,
        label: `${room.roomNumber} - ${locationInfo} (${roomType})`,
        roomNumber: room.roomNumber,
        building: room.building,
        location: room.location,
        capacity: room.capacity,
        isLaboratory: room.isLaboratory,
        isLecture: room.isLecture,
        roomType: roomType,
        locationInfo: locationInfo,
      };
    });
  }, [roomList]);

  // Check for faculty overload ONLY when faculty is CHANGED from original
  useEffect(() => {
    const currentFacultyId = form.watch("facultyId");
    // Get the original faculty ID from the schedule
    const originalFacultyId = mergedSchedule?.facultyId || mergedSchedule?.faculty?.id || mergedSchedule?.assignedTo;
    // Get subject units from schedule data
    const subjectUnits = mergedSchedule?.units || mergedSchedule?.subject?.units || 3;

    // Only show overload warning if faculty has been CHANGED from the original
    if (currentFacultyId && subjectUnits && currentFacultyId !== originalFacultyId) {
      // Find the selected faculty from the facultyOptions list
      const selectedFaculty = facultyOptions.find((f) => f.value === currentFacultyId);

      if (selectedFaculty) {
        const currentLoad = selectedFaculty.currentLoad || 0;
        const maxLoad = selectedFaculty.maxLoad || 24;
        const newTotal = currentLoad + subjectUnits;

        // Check if this would cause overload
        if (newTotal > maxLoad) {
          setOverloadInfo({
            facultyName: selectedFaculty.name || selectedFaculty.label,
            currentLoad: currentLoad,
            maxLoad: maxLoad,
            additionalUnits: subjectUnits,
          });
        } else {
          setOverloadInfo(null);
        }
      }
    } else {
      // Clear overload info if faculty hasn't changed or no faculty selected
      setOverloadInfo(null);
    }
  }, [form.watch("facultyId"), facultyOptions, mergedSchedule]);

  // Forward-related functions removed - functionality moved to subject level

  // Handle form submission
  async function onSubmit(values: FormValues) {
    setError(null);

    // Convert 12-hour format times back to 24-hour format for the backend
    const convertTimeToBackend = (time12: string): string => {
      // Extract time and period from format like "10:30 AM"
      const match = time12.match(/(\d{1,2}):(\d{2}) (AM|PM)/);
      if (!match) return time12;

      const [, hours, minutes, period] = match;
      let hour24 = parseInt(hours, 10);

      if (period === "PM" && hour24 !== 12) {
        hour24 += 12;
      } else if (period === "AM" && hour24 === 12) {
        hour24 = 0;
      }

      return `${hour24.toString().padStart(2, "0")}:${minutes}:00`;
    };

    // Transform the values to match backend expectations
    const transformedValues = {
      id: mergedSchedule?.id,
      curriculumId: values.curriculumId,
      academicYear: values.academicYear,
      semester: values.semester,
      yearLevel: values.yearLevel,
      subjectId: values.subjectId,
      sectionId: values.sectionId,
      roomId: values.roomId,
      facultyId: values.facultyId,
      day: values.dayOfWeek,
      timeFrom: convertTimeToBackend(values.timeIn),
      timeTo: convertTimeToBackend(values.timeOut),
      modality: values.modality,
      scheduleStatus: values.status,
      assignedTo: values.facultyId,
      setType: mergedSchedule?.setType || "SET_A",
      // CRITICAL: Preserve split schedule flags to prevent double unit counting
      isSplitSchedule: mergedSchedule?.isSplitSchedule || false,
      parentScheduleId: mergedSchedule?.parentScheduleId || null,
      // Preserve overload status
      isOverload: mergedSchedule?.isOverload || false,
    };

    try {
      await onSave(transformedValues);
      form.reset();
      onOpenChange(false);
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.data?.error ||
        error?.response?.data?.error ||
        error?.response?.data?.message ||
        error?.data?.error ||
        error?.message ||
        "Failed to update schedule. Please try again.";
      setError(errorMessage);
    }
  }

  // Calculate duration
  const calculateDuration = (timeIn: string, timeOut: string) => {
    const startIdx = TIME_SLOTS.indexOf(timeIn);
    const endIdx = TIME_SLOTS.indexOf(timeOut);
    return endIdx > startIdx ? (endIdx - startIdx) * 0.5 : 0;
  };

  const duration = calculateDuration(
    form.watch("timeIn"),
    form.watch("timeOut")
  );

  if (!mergedSchedule) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Schedule</DialogTitle>
          <DialogDescription>
            Update the schedule details. Only resources from your institute are
            available.
          </DialogDescription>
        </DialogHeader>

        {/* Error Alert */}
        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Overload Warning Alert */}
        {overloadInfo && (
          <Alert variant="destructive" className="border-amber-200 bg-amber-50">
            <AlertTriangle className="h-4 w-4 text-amber-600" />
            <AlertDescription className="text-amber-800">
              <strong>⚠️ FACULTY OVERLOAD WARNING</strong>
              <br />
              {overloadInfo.facultyName} currently has {overloadInfo.currentLoad} units (max: {overloadInfo.maxLoad} units).
              <br />
              Adding this {overloadInfo.additionalUnits}-unit schedule will result in{" "}
              <strong>{overloadInfo.currentLoad + overloadInfo.additionalUnits} total units</strong>,
              which exceeds the maximum by{" "}
              <strong>{overloadInfo.currentLoad + overloadInfo.additionalUnits - overloadInfo.maxLoad} units</strong>.
              <br />
              <em>This schedule will be automatically tagged as an overload schedule.</em>
            </AlertDescription>
          </Alert>
        )}

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Course Information - Read-only display like add dialog */}
            {mergedSchedule && (
              <div className="space-y-2">
                <h3 className="text-sm font-medium">Course Information</h3>
                <div className="bg-muted/50 p-3 rounded-lg space-y-2 text-sm">
                  {/* Academic Info */}
                  <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                    <div>
                      <span className="text-muted-foreground">
                        Academic Year:
                      </span>
                      <span className="ml-2 font-medium">
                        {mergedSchedule.academicYear || "Not set"}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Semester:</span>
                      <span className="ml-2 font-medium">
                        {semesterOptions.find(
                          (s) => s.value === mergedSchedule.semester
                        )?.label ||
                          mergedSchedule.semester ||
                          "Not set"}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Year Level:</span>
                      <span className="ml-2 font-medium">
                        {YearLevelLabels[mergedSchedule.yearLevel] ||
                          mergedSchedule.yearLevel ||
                          "Not set"}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Section:</span>
                      <span className="ml-2 font-medium">
                        {mergedSchedule.section?.name ||
                          mergedSchedule.sectionName ||
                          "Not set"}
                      </span>
                    </div>
                  </div>

                  {/* Subject Info */}
                  <div className="space-y-1">
                    <div>
                      <span className="text-muted-foreground">Subject:</span>
                      <span className="ml-2 font-medium">
                        {mergedSchedule.code || mergedSchedule.subject?.code} -{" "}
                        {mergedSchedule.name ||
                          mergedSchedule.subject?.name ||
                          mergedSchedule.subjectName}
                      </span>
                    </div>
                    <div className="flex gap-4 text-xs">
                      <span>Units: {mergedSchedule.units || 0}</span>
                      <span>Lec: {mergedSchedule.lec || 0}</span>
                      <span>Lab: {mergedSchedule.lab || 0}</span>
                      <span>Prep: {mergedSchedule.prep || 0}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Resources */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium">Resources</h3>
              <div className="grid grid-cols-1 gap-4">
                <FormField
                  control={form.control}
                  name="facultyId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Faculty {facultyOptions.length > 0 && `(${facultyOptions.length})`}
                      </FormLabel>
                      <FormControl>
                        <Autocomplete
                          options={facultyOptions}
                          value={field.value}
                          onValueChange={field.onChange}
                          placeholder={
                            isLoadingFaculty
                              ? "Loading faculty..."
                              : facultyOptions.length > 0
                                ? `Select from ${facultyOptions.length} faculty member${facultyOptions.length === 1 ? '' : 's'}...`
                                : "No faculty members available"
                          }
                          searchPlaceholder="Search faculty by name..."
                          emptyText="No faculty members found with FACULTY designation."
                          disabled={isLoadingFaculty || mergedSchedule?.isSplitSchedule}
                          loading={isLoadingFaculty}
                          renderOption={(option) => (
                            <div className="flex items-center justify-between w-full">
                              <div className="flex flex-col">
                                <span className="font-medium">
                                  {option.label}
                                </span>
                                <span className="text-sm text-muted-foreground">
                                  {FacultyTypeLabels[option.accountType] || option.accountType}
                                </span>
                              </div>
                              <div className="flex flex-col items-end">
                                <Badge
                                  variant={
                                    option.isOverloaded
                                      ? "destructive"
                                      : "secondary"
                                  }
                                  className="text-xs"
                                >
                                  {option.currentLoad}/{option.maxLoad} units
                                </Badge>
                                {option.isOverloaded && (
                                  <span className="text-xs text-destructive mt-1">
                                    +{option.overloadUnits} overload
                                  </span>
                                )}
                              </div>
                            </div>
                          )}
                        />
                      </FormControl>
                      <FormMessage />
                      {/* Overload Warning Badge */}
                      {overloadInfo && field.value && (
                        <div className="mt-2 flex items-center gap-2">
                          <Badge
                            variant="outline"
                            className="text-amber-500 border-red-300 bg-amber-50"
                          >
                            <AlertTriangle className="h-4 w-4 text-amber-500 mr-2" />
                            OVERLOAD WARNING
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            ({overloadInfo.currentLoad} + {overloadInfo.additionalUnits} = {overloadInfo.currentLoad + overloadInfo.additionalUnits} units)
                          </span>
                        </div>
                      )}
                      {/* Split Schedule Info */}
                      {mergedSchedule?.isSplitSchedule && (
                        <div className="mt-2">
                          <Alert className="bg-blue-50 border-blue-200">
                            <AlertDescription className="text-xs text-blue-800">
                              <strong>Duplicated Schedule:</strong> This is a split schedule. Faculty assignment cannot be changed as it's linked to the primary schedule. Units are counted only once from the primary schedule.
                            </AlertDescription>
                          </Alert>
                        </div>
                      )}
                      {/* View Faculty Schedules Link */}
                      {field.value && !mergedSchedule?.isSplitSchedule && (
                        <div className="mt-1">
                          <a
                            href={`/program-administrator/faculty/${field.value}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-primary hover:underline inline-flex items-center gap-1"
                          >
                            View faculty schedules
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="12"
                              height="12"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                              <polyline points="15 3 21 3 21 9" />
                              <line x1="10" y1="14" x2="21" y2="3" />
                            </svg>
                          </a>
                        </div>
                      )}
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="roomId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Room</FormLabel>
                      <FormControl>
                        <Autocomplete
                          options={roomOptions}
                          value={field.value}
                          onValueChange={field.onChange}
                          placeholder={
                            isLoadingRooms
                              ? "Loading rooms..."
                              : "Select room..."
                          }
                          searchPlaceholder="Search rooms..."
                          emptyText="No room found."
                          disabled={isLoadingRooms}
                          loading={isLoadingRooms}
                        />
                      </FormControl>
                      <FormMessage />
                      {/* View Room Schedules Link */}
                      {field.value && (
                        <div className="mt-1">
                          <a
                            href={`/program-administrator/rooms/${field.value}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-primary hover:underline inline-flex items-center gap-1"
                          >
                            View room schedules
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="12"
                              height="12"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                              <polyline points="15 3 21 3 21 9" />
                              <line x1="10" y1="14" x2="21" y2="3" />
                            </svg>
                          </a>
                        </div>
                      )}
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Schedule Details */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium">Schedule Details</h3>
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="dayOfWeek"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Day of Week</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select day" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {dayOfWeekOptions.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="modality"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Modality</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select modality" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {modalityOptions.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="timeIn"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Start Time</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select start time" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {TIME_SLOTS.map((time) => (
                            <SelectItem key={time} value={time}>
                              {time}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="timeOut"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>End Time</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select end time" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {TIME_SLOTS.map((time) => (
                            <SelectItem key={time} value={time}>
                              {time}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                      {duration > 0 && (
                        <FormDescription>
                          Duration: {duration} hour{duration !== 1 ? "s" : ""}
                        </FormDescription>
                      )}
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Status</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select status" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {scheduleStatusOptions.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Hidden fields for form submission */}
            <FormField
              control={form.control}
              name="curriculumId"
              render={({ field }) => (
                <FormItem className="hidden">
                  <FormControl>
                    <input {...field} type="hidden" />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="academicYear"
              render={({ field }) => (
                <FormItem className="hidden">
                  <FormControl>
                    <input {...field} type="hidden" />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="semester"
              render={({ field }) => (
                <FormItem className="hidden">
                  <FormControl>
                    <input {...field} type="hidden" />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="yearLevel"
              render={({ field }) => (
                <FormItem className="hidden">
                  <FormControl>
                    <input {...field} type="hidden" />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="subjectId"
              render={({ field }) => (
                <FormItem className="hidden">
                  <FormControl>
                    <input {...field} type="hidden" />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="sectionId"
              render={({ field }) => (
                <FormItem className="hidden">
                  <FormControl>
                    <input {...field} type="hidden" />
                  </FormControl>
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Update Schedule
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
