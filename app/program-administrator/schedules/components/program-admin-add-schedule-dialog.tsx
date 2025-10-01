"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import React, { useEffect, useState, useMemo, useCallback } from "react";
import { Loader2, AlertTriangle, CheckCircle, AlertCircle } from "lucide-react";
import {
  useProgramAdminCurriculums,
  useProgramAdminFaculty,
  useProgramAdminRooms,
  useProgramAdminSubjects,
} from "../../hooks/use-program-admin-options";
import { toast } from "sonner";
import api from "@/lib/api";
import { useActiveEffectivityYears } from "@/app/dashboard/settings/effectivity-years/hooks/use-effectivity-years";
import { OverloadConfirmationDialog } from "@/app/dashboard/schedule/components/overload-confirmation-dialog";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Autocomplete } from "@/components/ui/autocomplete";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  modalityOptions,
  semesterOptions,
  dayOfWeekOptions,
  setTypeOptions,
  scheduleStatusOptions,
} from "@/components/mappers/enum-mappers";
import {
  TIME_SLOTS,
  convertTo12Hour,
  createTimeSlot,
} from "@/lib/constants/time-slots";
import { YearLevelLabels, FacultyTypeLabels } from "@/lib/constants/enums";
import { Label } from "@/components/ui/label";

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

interface ProgramAdminAddScheduleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (schedule: any) => void;
  isLoading?: boolean;
  defaultValues?: {
    day?: string;
    timeFrom?: string;
    timeTo?: string;
    curriculumId?: string;
    academicYear?: string;
    semester?: string;
    yearLevel?: string;
    subjectId?: string;
    subjectCode?: string;
    subjectName?: string;
    units?: number;
    lec?: number;
    lab?: number;
    prep?: number;
    sectionId?: string;
    sectionName?: string; // Added for display purposes
    roomId?: string;
    facultyId?: string;
    modality?: string;
    availableSubjects?: any[]; // List of unscheduled subjects for selection
  };
}

export function ProgramAdminAddScheduleDialog({
  open,
  onOpenChange,
  onAdd,
  isLoading = false,
  defaultValues,
}: ProgramAdminAddScheduleDialogProps) {
  // Use the hooks to fetch data - only fetch when dialog is open
  const { data: curriculumList = [], isLoading: isLoadingCurriculum } =
    useProgramAdminCurriculums(open);
  const { data: facultyList = [], isLoading: isLoadingFaculty } =
    useProgramAdminFaculty(open);
  const { data: roomList = [], isLoading: isLoadingRooms } =
    useProgramAdminRooms(open);
  const { data: effectivityYears = [], isLoading: isLoadingYears } =
    useActiveEffectivityYears();

  // Sections are no longer loaded - they're passed as labels from the parent
  const [selectedCurriculum, setSelectedCurriculum] = useState<string>("");
  const [selectedSemester, setSelectedSemester] = useState<string>("");
  const [selectedYearLevel, setSelectedYearLevel] = useState<string>("");
  const [selectedSubject, setSelectedSubject] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  // Overload management states
  const [showOverloadDialog, setShowOverloadDialog] = useState(false);
  const [overloadInfo, setOverloadInfo] = useState<{
    facultyName: string;
    currentLoad: number;
    maxLoad: number;
    additionalUnits: number;
  } | null>(null);
  const [pendingScheduleData, setPendingScheduleData] = useState<any>(null);
  const [allowOverload, setAllowOverload] = useState(false);

  // Check if we're in "time-first" mode (dragged from calendar without subject)
  const isTimeFirstMode =
    !defaultValues?.subjectId && defaultValues?.availableSubjects;

  // Fetch subjects based on curriculum, semester, and year level
  const { data: subjectList = [], isLoading: isLoadingSubjects } =
    useProgramAdminSubjects(
      selectedCurriculum || undefined,
      selectedSemester || undefined,
      selectedYearLevel || undefined,
      open
    );

  // Temporary faculty options - will be filtered after form initialization
  const rawFacultyOptions = useMemo(() => {
    if (!facultyList) {
      return [];
    }
    // Handle both array and object with data property
    const facultyArray = Array.isArray(facultyList)
      ? facultyList
      : facultyList.data || [];
    return facultyArray;
  }, [facultyList]);

  // Process room options
  const roomOptions = useMemo(() => {
    if (!roomList || !Array.isArray(roomList)) {
      return [];
    }

    return roomList.map((room) => {
      // Determine room type
      const roomType = room.isLaboratory
        ? "Laboratory"
        : room.isLecture
        ? "Lecture"
        : "Room";
      // Use location if building is null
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

  // Process subject options
  const subjectOptions = useMemo(() => {
    // If in time-first mode, use the available subjects passed from parent
    if (isTimeFirstMode && defaultValues?.availableSubjects) {
      return defaultValues.availableSubjects.map((subject) => ({
        value: subject.id,
        label: `${subject.code} - ${subject.name} (${subject.units} units)`,
        code: subject.code,
        name: subject.name,
        description: subject.description,
        units: subject.units,
        lec: subject.lec || subject.lectureHours || 0,
        lab: subject.lab || subject.labHours || 0,
        prep: subject.prep || 0,
      }));
    }

    // Otherwise use fetched subject list
    if (!subjectList || !Array.isArray(subjectList)) {
      return [];
    }

    return subjectList.map((subject) => ({
      value: subject.id,
      label: `${subject.code} - ${subject.name}`,
      code: subject.code,
      name: subject.name,
      description: subject.description,
      units: subject.units,
      lectureHours: subject.lectureHours,
      labHours: subject.labHours,
    }));
  }, [subjectList, isTimeFirstMode, defaultValues?.availableSubjects]);

  // Helper function to find matching time slot for start time
  const findStartTimeSlot = (time: string): string => {
    // Ensure format like "08:00" and convert to 12-hour format to match TIME_SLOTS
    const targetTime = time.includes(":") ? time : `${time}:00`;
    const [hours, minutes] = targetTime.split(":").map(Number);

    // Convert to 12-hour format with AM/PM
    const period = hours >= 12 ? "PM" : "AM";
    const displayHours = hours === 0 ? 12 : hours > 12 ? hours - 12 : hours;
    const targetSlot = `${displayHours.toString().padStart(2, "0")}:${minutes
      .toString()
      .padStart(2, "0")} ${period}`;

    return TIME_SLOTS.find((slot) => slot === targetSlot) || TIME_SLOTS[0];
  };

  // Helper function to find matching time slot for end time
  const findEndTimeSlot = (time: string): string => {
    // Find the time slot that would END at this time
    // Since each slot is 30 minutes, we need to find the slot that starts 30 minutes before
    const targetTime = time.includes(":") ? time : `${time}:00`;
    const [hours, minutes] = targetTime.split(":").map(Number);
    const totalMinutes = hours * 60 + minutes - 30; // Subtract 30 minutes
    const startHours = Math.floor(totalMinutes / 60);
    const startMins = totalMinutes % 60;

    // Convert to 12-hour format with AM/PM
    const period = startHours >= 12 ? "PM" : "AM";
    const displayHours =
      startHours === 0 ? 12 : startHours > 12 ? startHours - 12 : startHours;
    const targetSlot = `${displayHours.toString().padStart(2, "0")}:${startMins
      .toString()
      .padStart(2, "0")} ${period}`;

    return TIME_SLOTS.find((slot) => slot === targetSlot) || TIME_SLOTS[1];
  };

  // Get default academic year from effectivity years
  const defaultAcademicYear = useMemo(() => {
    if (defaultValues?.academicYear) return defaultValues.academicYear;
    const currentYear = effectivityYears.find((year) => year.isCurrent);
    return (
      currentYear?.yearRange || effectivityYears[0]?.yearRange || "2025-2026"
    );
  }, [effectivityYears, defaultValues?.academicYear]);

  // Initialize the form with default values
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      curriculumId: defaultValues?.curriculumId || "",
      academicYear: defaultAcademicYear,
      semester: defaultValues?.semester || "",
      yearLevel: defaultValues?.yearLevel || "",
      subjectId: defaultValues?.subjectId || "",
      sectionId: defaultValues?.sectionId || "",
      roomId: defaultValues?.roomId || "",
      facultyId: defaultValues?.facultyId || "",
      dayOfWeek: defaultValues?.day || "MONDAY",
      timeIn: defaultValues?.timeFrom
        ? findStartTimeSlot(defaultValues.timeFrom)
        : "07:00 AM",
      timeOut: defaultValues?.timeTo
        ? findEndTimeSlot(defaultValues.timeTo)
        : "08:00 AM",
      modality: defaultValues?.modality || "FACE_TO_FACE",
      status: "CREATED",
    },
  });

  // Process faculty options - filter by matching institute only (API already filters by FACULTY designation)
  const facultyOptions = useMemo(() => {
    if (!rawFacultyOptions || rawFacultyOptions.length === 0) {
      return [];
    }

    // Get the selected curriculum's institute ID
    const selectedCurriculumData = curriculumList.find(
      (c: any) =>
        c.id === (form.watch("curriculumId") || defaultValues?.curriculumId)
    );

    const curriculumInstituteId =
      selectedCurriculumData?.program?.instituteId ||
      selectedCurriculumData?.program?.institute?.id;

    // The API already returns only FACULTY designation, so we just need to filter by institute if needed
    // If we have a curriculum institute ID, filter to match; otherwise show all
    const filteredFaculty = curriculumInstituteId
      ? rawFacultyOptions.filter((faculty: any) => {
          // Check if faculty belongs to the same institute
          // The API returns facultyId field that contains the institute ID
          return faculty.instituteId === curriculumInstituteId;
        })
      : rawFacultyOptions; // If no institute filter needed, show all

    return filteredFaculty.map((faculty: any) => ({
      value: faculty.value || faculty.id, // Use value if available (from our updated hook), else id
      label: faculty.label || faculty.name, // Use label if available (from our updated hook), else name
      name: faculty.name,
      accountType: faculty.accountType || faculty.type,
      currentLoad: faculty.currentLoadUnits,
      maxLoad: faculty.maxRegularUnits,
      isOverloaded: faculty.isOverloaded,
      overloadUnits: faculty.overloadUnits,
      availableUnits: faculty.availableUnits,
    }));
  }, [
    rawFacultyOptions,
    curriculumList,
    form.watch("curriculumId"),
    defaultValues?.curriculumId,
  ]);

  // Track selected values for filtering subjects
  useEffect(() => {
    // Only run when dialog is open
    if (!open) return;

    const curriculumId = form.watch("curriculumId");
    const semester = form.watch("semester");
    const yearLevel = form.watch("yearLevel");

    if (curriculumId) {
      setSelectedCurriculum(curriculumId);
    }
    if (semester) {
      setSelectedSemester(semester);
    }
    if (yearLevel) {
      setSelectedYearLevel(yearLevel);
    }
  }, [
    open,
    form.watch("curriculumId"),
    form.watch("semester"),
    form.watch("yearLevel"),
  ]);

  // Pre-fill sections and course data when defaultValues are provided
  useEffect(() => {
    if (open && defaultValues?.curriculumId) {
      setSelectedCurriculum(defaultValues.curriculumId);
      // Sections will be loaded by the other useEffect that watches form values
      // No need to load again here to avoid duplicates
    }
  }, [open, defaultValues]);

  // Update form values when defaultValues change (e.g., from drag and drop or subject selection)
  useEffect(() => {
    if (open && defaultValues) {
      // IMPORTANT: Update curriculumId if provided
      if (defaultValues.curriculumId) {
        form.setValue("curriculumId", defaultValues.curriculumId);
        setSelectedCurriculum(defaultValues.curriculumId);
      }

      // CRITICAL: Update semester from defaultValues
      if (defaultValues.semester) {
        form.setValue("semester", defaultValues.semester);
        setSelectedSemester(defaultValues.semester);
      }

      // Update subject-related fields if provided
      if (defaultValues.subjectId) {
        form.setValue("subjectId", defaultValues.subjectId);
        setSelectedSubject({
          id: defaultValues.subjectId,
          code: defaultValues.subjectCode,
          name: defaultValues.subjectName,
          units: defaultValues.units,
          lec: defaultValues.lec,
          lab: defaultValues.lab,
          prep: defaultValues.prep,
        });
      }

      if (defaultValues.yearLevel) {
        form.setValue("yearLevel", defaultValues.yearLevel);
        setSelectedYearLevel(defaultValues.yearLevel);
      }

      // Pre-fill section if provided
      if (defaultValues.sectionId) {
        form.setValue("sectionId", defaultValues.sectionId);
      }

      // Update academic year if provided
      if (defaultValues.academicYear) {
        form.setValue("academicYear", defaultValues.academicYear);
      }

      // Update time fields if provided
      if (defaultValues.timeFrom) {
        const startSlot = findStartTimeSlot(defaultValues.timeFrom);
        form.setValue("timeIn", startSlot);
      }

      if (defaultValues.timeTo) {
        const endSlot = findEndTimeSlot(defaultValues.timeTo);
        form.setValue("timeOut", endSlot);
      }

      // Update day if provided
      if (defaultValues.day) {
        form.setValue("dayOfWeek", defaultValues.day.toUpperCase());
      }
    }
  }, [
    open,
    defaultValues?.timeFrom,
    defaultValues?.timeTo,
    defaultValues?.day,
    defaultValues?.subjectId,
    defaultValues?.yearLevel,
    defaultValues?.semester,
    defaultValues?.academicYear,
  ]);

  // Section validation is no longer needed as section is pre-selected and passed from parent

  // Section is now passed from parent and displayed as a label - no need to load

  // Reset form when dialog closes
  useEffect(() => {
    if (!open) {
      form.reset();
      setSelectedCurriculum("");
      setSelectedSemester("");
      setSelectedYearLevel("");
      setError(null);
      setShowOverloadDialog(false);
      setOverloadInfo(null);
      setPendingScheduleData(null);
      setAllowOverload(false);
    }
  }, [open, form]);

  // Check for faculty overload when faculty or subject changes
  useEffect(() => {
    const facultyId = form.watch("facultyId");
    const subjectId = form.watch("subjectId");

    if (facultyId && subjectId) {
      // Find the selected faculty from the filtered facultyOptions list
      const selectedFaculty = facultyOptions.find((f) => f.value === facultyId);
      const selectedSubject = subjectList.find((s: any) => s.id === subjectId);

      if (selectedFaculty && selectedSubject) {
        const currentLoad = selectedFaculty.currentLoad || 0;
        const maxLoad = selectedFaculty.maxLoad || 24;
        const subjectUnits = selectedSubject.units || 0;
        const newTotal = currentLoad + subjectUnits;
        // Check if this would cause overload
        if (newTotal > maxLoad) {
          // We'll set the overload info but won't show dialog until form submission
          const overloadData = {
            facultyName: selectedFaculty.name,
            currentLoad: currentLoad,
            maxLoad: maxLoad,
            additionalUnits: subjectUnits,
          };
          setOverloadInfo(overloadData);
        } else {
          // Clear overload info if no longer overloaded
          setOverloadInfo(null);
        }
      }
    } else {
      // Clear overload info if faculty or subject is not selected
      setOverloadInfo(null);
    }
  }, [form.watch("facultyId"), facultyOptions]);

  // Handle form submission
  async function onSubmit(values: FormValues) {
    setError(null); // Clear any previous errors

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
      curriculumId: values.curriculumId,
      academicYear: values.academicYear,
      semester: values.semester,
      yearLevel: values.yearLevel,
      subjectId: values.subjectId,
      sectionId: values.sectionId,
      roomId: values.roomId,
      facultyId: values.facultyId,
      day: values.dayOfWeek, // Backend expects 'day' not 'dayOfWeek'
      timeFrom: convertTimeToBackend(values.timeIn), // Convert to 24-hour format with seconds
      timeTo: convertTimeToBackend(values.timeOut), // Convert to 24-hour format with seconds
      modality: values.modality,
      scheduleStatus: values.status, // Backend expects 'scheduleStatus' not 'status'
      assignedTo: values.facultyId, // Backend expects 'assignedTo' field
      setType: "SET_A", // Add default setType (required field)
    };

    try {
      const result = await onAdd(transformedValues);

      // Show overload success message if overload badge was showing
      if (overloadInfo) {
        toast.success(
          `Schedule created successfully! ⚠️ OVERLOAD: ${
            overloadInfo.facultyName
          } now has ${
            overloadInfo.currentLoad + overloadInfo.additionalUnits
          } units (max: ${overloadInfo.maxLoad})`,
          { duration: 8000 }
        );
      } else {
        toast.success("Schedule created successfully!");
      }
    } catch (error: any) {
      // Extract error message from the error object
      // Check multiple possible error structures
      const errorMessage =
        error?.response?.data?.data?.error || // API returns data.data.error
        error?.response?.data?.error || // Or data.error
        error?.response?.data?.message || // Or data.message
        error?.data?.error || // Or direct data.error
        error?.message || // Or just message
        "Failed to create schedule. Please try again.";
      setError(errorMessage);
    }
  }

  // Handle overload confirmation
  const handleOverloadConfirm = async () => {
    setAllowOverload(true);
    setShowOverloadDialog(false);

    if (pendingScheduleData) {
      try {
        // Add the confirmation flag and submit
        const dataWithOverload = {
          ...pendingScheduleData,
          confirmOverload: true,
        };
        await onAdd(dataWithOverload);
      } catch (error: any) {
        const errorMessage =
          error?.response?.data?.message ||
          error?.message ||
          "Failed to create schedule. Please try again.";
        setError(errorMessage);
      } finally {
        setPendingScheduleData(null);
        setAllowOverload(false);
      }
    }
  };

  // Calculate duration
  const calculateDuration = (timeIn: string, timeOut: string) => {
    const startIdx = TIME_SLOTS.indexOf(timeIn);
    const endIdx = TIME_SLOTS.indexOf(timeOut);
    if (startIdx >= 0 && endIdx > startIdx) {
      return (endIdx - startIdx) * 0.5; // Each slot is 30 minutes
    }
    return 0;
  };

  const duration = calculateDuration(
    form.watch("timeIn"),
    form.watch("timeOut")
  );

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add New Schedule</DialogTitle>
            <DialogDescription>
              Create a new class schedule. Only resources from your institute
              are available.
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
          {overloadInfo &&
            (() => {
              return (
                <Alert
                  variant="destructive"
                  className="border-amber-200 bg-amber-50"
                >
                  <AlertTriangle className="h-4 w-4 text-amber-600" />
                  <AlertDescription className="text-amber-800">
                    <strong>⚠️ FACULTY OVERLOAD WARNING</strong>
                    <br />
                    {overloadInfo.facultyName} currently has{" "}
                    {overloadInfo.currentLoad} units (max:{" "}
                    {overloadInfo.maxLoad} units).
                    <br />
                    Adding this {overloadInfo.additionalUnits}-unit schedule
                    will result in{" "}
                    <strong>
                      {overloadInfo.currentLoad + overloadInfo.additionalUnits}{" "}
                      total units
                    </strong>
                    , which exceeds the maximum by{" "}
                    <strong>
                      {overloadInfo.currentLoad +
                        overloadInfo.additionalUnits -
                        overloadInfo.maxLoad}{" "}
                      units
                    </strong>
                    .
                    <br />
                    <em>
                      This schedule will be automatically tagged as an overload
                      schedule.
                    </em>
                  </AlertDescription>
                </Alert>
              );
            })()}

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
              {/* Subject Selection - Only show in time-first mode */}
              {isTimeFirstMode && (
                <div className="space-y-3">
                  <h3 className="text-sm font-medium">Select Subject</h3>
                  <FormField
                    control={form.control}
                    name="subjectId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          Subject{" "}
                          {subjectOptions.length > 0 &&
                            `(${subjectOptions.length} unscheduled)`}
                        </FormLabel>
                        <FormControl>
                          <Autocomplete
                            options={subjectOptions}
                            value={field.value}
                            onValueChange={(value) => {
                              field.onChange(value);
                              // Update selected subject details
                              const subject = subjectOptions.find(
                                (s) => s.value === value
                              );
                              if (subject) {
                                setSelectedSubject({
                                  id: subject.value,
                                  code: subject.code,
                                  name: subject.name,
                                  units: subject.units,
                                  lec: subject.lec,
                                  lab: subject.lab,
                                  prep: subject.prep,
                                });
                              }
                            }}
                            placeholder={
                              subjectOptions.length > 0
                                ? "Select an unscheduled subject..."
                                : "All subjects have been scheduled"
                            }
                            searchPlaceholder="Search subjects..."
                            emptyText="No unscheduled subjects found."
                            disabled={subjectOptions.length === 0}
                          />
                        </FormControl>
                        <FormMessage />
                        {subjectOptions.length === 0 && (
                          <p className="text-xs text-green-600 dark:text-green-400">
                            ✓ All subjects have been scheduled for this section
                          </p>
                        )}
                      </FormItem>
                    )}
                  />
                  {selectedSubject && (
                    <div className="bg-muted/50 p-3 rounded-lg text-sm space-y-1">
                      <div className="font-medium">
                        {selectedSubject.code} - {selectedSubject.name}
                      </div>
                      <div className="text-xs text-muted-foreground flex gap-3">
                        <span>Units: {selectedSubject.units}</span>
                        <span>Lec: {selectedSubject.lec}</span>
                        <span>Lab: {selectedSubject.lab}</span>
                        <span>Prep: {selectedSubject.prep}</span>
                      </div>
                    </div>
                  )}
                  <Separator />
                </div>
              )}

              {/* Main Input Fields - At the top for easy access */}
              <div className="space-y-3">
                {/* Assignment Fields - Faculty and Room */}
                <h3 className="text-sm font-medium">Assignment</h3>
                <div className="grid grid-cols-1 gap-3">
                  <FormField
                    control={form.control}
                    name="facultyId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          Faculty{" "}
                          {facultyOptions.length > 0 &&
                            `(${facultyOptions.length})`}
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
                                ? `Select from ${
                                    facultyOptions.length
                                  } faculty member${
                                    facultyOptions.length === 1 ? "" : "s"
                                  }...`
                                : "No faculty members available"
                            }
                            searchPlaceholder="Search faculty by name..."
                            emptyText="No faculty members found with FACULTY designation."
                            disabled={isLoadingFaculty}
                            loading={isLoadingFaculty}
                            renderOption={(option) => (
                              <div className="flex items-center justify-between w-full">
                                <div className="flex flex-col">
                                  <span className="font-medium">
                                    {option.label}
                                  </span>
                                  <span className="text-sm text-muted-foreground">
                                    {FacultyTypeLabels[option.accountType] ||
                                      option.accountType}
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
                              ({overloadInfo.currentLoad} +{" "}
                              {overloadInfo.additionalUnits} ={" "}
                              {overloadInfo.currentLoad +
                                overloadInfo.additionalUnits}{" "}
                              units)
                            </span>
                          </div>
                        )}
                        {/* View Faculty Schedules Link */}
                        {field.value && (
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
                        <FormLabel>
                          Room{" "}
                          {roomOptions.length > 0 && `(${roomOptions.length})`}
                        </FormLabel>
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
                            renderOption={(option) => (
                              <div className="flex flex-col">
                                <div className="flex items-center gap-2">
                                  <span className="font-medium">
                                    {option.roomNumber}
                                  </span>
                                  <Badge
                                    variant={
                                      option.isLaboratory
                                        ? "secondary"
                                        : option.isLecture
                                        ? "outline"
                                        : "default"
                                    }
                                    className="text-xs"
                                  >
                                    {option.roomType}
                                  </Badge>
                                </div>
                                <span className="text-sm text-muted-foreground">
                                  {option.locationInfo} • Capacity:{" "}
                                  {option.capacity}
                                </span>
                              </div>
                            )}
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

                {/* Schedule Time Details */}
                <h3 className="text-sm font-medium mt-3">Schedule Time</h3>
                <div className="grid grid-cols-2 gap-3">
                  <FormField
                    control={form.control}
                    name="dayOfWeek"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Day of Week</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select day" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {dayOfWeekOptions.map((option) => (
                              <SelectItem
                                key={option.value}
                                value={option.value}
                              >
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
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select modality" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {modalityOptions.map((option) => (
                              <SelectItem
                                key={option.value}
                                value={option.value}
                              >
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

                {/* Time slots */}
                <div className="grid grid-cols-3 gap-3">
                  <FormField
                    control={form.control}
                    name="timeIn"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Start Time</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Start time" />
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
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="End time" />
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
                          <FormDescription className="text-xs">
                            {duration} hour{duration !== 1 ? "s" : ""}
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
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Status" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {scheduleStatusOptions.map((option) => (
                              <SelectItem
                                key={option.value}
                                value={option.value}
                              >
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

              <Separator />

              {/* Course Information - Compact read-only section */}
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
                        {form.watch("academicYear") ||
                          defaultValues?.academicYear ||
                          "Not set"}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Semester:</span>
                      <span className="ml-2 font-medium">
                        {semesterOptions.find(
                          (s) =>
                            s.value ===
                            (form.watch("semester") || defaultValues?.semester)
                        )?.label || "Not set"}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Year Level:</span>
                      <span className="ml-2 font-medium">
                        {YearLevelLabels[
                          form.watch("yearLevel") ||
                            defaultValues?.yearLevel ||
                            ""
                        ] || "Not set"}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Section:</span>
                      <span className="ml-2 font-medium">
                        {defaultValues?.sectionName || "Not set"}
                      </span>
                    </div>
                  </div>

                  {/* Subject Info - Show either from defaultValues or selectedSubject */}
                  {(defaultValues?.subjectCode ||
                    defaultValues?.subjectName ||
                    selectedSubject) && (
                    <>
                      <Separator className="my-2" />
                      <div className="space-y-1">
                        <div>
                          <span className="text-muted-foreground">
                            Subject:
                          </span>
                          <span className="ml-2 font-medium">
                            {selectedSubject
                              ? `${selectedSubject.code} - ${selectedSubject.name}`
                              : `${defaultValues?.subjectCode} - ${defaultValues?.subjectName}`}
                          </span>
                        </div>
                        <div className="flex gap-4 text-xs">
                          <span>
                            Units:{" "}
                            {selectedSubject?.units ||
                              defaultValues?.units ||
                              0}
                          </span>
                          <span>
                            Lec:{" "}
                            {selectedSubject?.lec || defaultValues?.lec || 0}
                          </span>
                          <span>
                            Lab:{" "}
                            {selectedSubject?.lab || defaultValues?.lab || 0}
                          </span>
                          <span>
                            Prep:{" "}
                            {selectedSubject?.prep || defaultValues?.prep || 0}
                          </span>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Hidden fields for form submission */}
              <FormField
                control={form.control}
                name="curriculumId"
                render={({ field }) => (
                  <FormItem className="hidden">
                    <FormControl>
                      <Input {...field} type="hidden" />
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
                      <Input {...field} type="hidden" />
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
                      <Input {...field} type="hidden" />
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
                      <Input {...field} type="hidden" />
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
                      <Input {...field} type="hidden" />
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
                      <Input {...field} type="hidden" />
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
                  {isLoading && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Add Schedule
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Overload Confirmation Dialog */}
      <OverloadConfirmationDialog
        open={showOverloadDialog}
        onOpenChange={setShowOverloadDialog}
        onConfirm={handleOverloadConfirm}
        facultyName={overloadInfo?.facultyName}
        currentLoad={overloadInfo?.currentLoad}
        maxLoad={overloadInfo?.maxLoad}
        additionalUnits={overloadInfo?.additionalUnits}
      />
    </>
  );
}
