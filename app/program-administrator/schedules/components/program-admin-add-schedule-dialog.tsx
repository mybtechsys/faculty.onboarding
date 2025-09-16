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
    sectionId?: string;
    roomId?: string;
    facultyId?: string;
    modality?: string;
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

  const [sections, setSections] = useState<any[]>([]);
  const [isLoadingSections, setIsLoadingSections] = useState(false);
  const [selectedCurriculum, setSelectedCurriculum] = useState<string>("");
  const [selectedSemester, setSelectedSemester] = useState<string>("");
  const [selectedYearLevel, setSelectedYearLevel] = useState<string>("");
  const [selectedSubject, setSelectedSubject] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  // Fetch subjects based on curriculum, semester, and year level
  const { data: subjectList = [], isLoading: isLoadingSubjects } =
    useProgramAdminSubjects(
      selectedCurriculum || undefined,
      selectedSemester || undefined,
      selectedYearLevel || undefined,
      open
    );

  // Process curriculum options
  const uniqueCurriculumOptions = useMemo(() => {
    if (!curriculumList || !Array.isArray(curriculumList)) {
      console.log("Curriculum list is not an array or is empty");
      return [];
    }

    const seen = new Map();
    const options = curriculumList
      .map((curriculum) => {
        const programName =
          curriculum.programName || curriculum.program?.name || curriculum.name;
        const effectivity = curriculum.effectivity;

        if (!programName || !effectivity) {
          console.warn("Skipping curriculum due to missing data:", curriculum);
          return null;
        }

        const label = `${programName} - ${effectivity}`;
        const option = {
          value: curriculum.id,
          label,
          program: programName,
          effectivity: effectivity,
        };

        if (!seen.has(label)) {
          seen.set(label, option);
          return option;
        }
        return null;
      })
      .filter(Boolean)
      .sort((a, b) => a.label.localeCompare(b.label));

    return options;
  }, [curriculumList]);

  // Process faculty options
  const facultyOptions = useMemo(() => {
    if (!facultyList || !Array.isArray(facultyList)) {
      return [];
    }

    return facultyList.map((faculty) => ({
      value: faculty.id,
      label: faculty.name,
      accountType: faculty.accountType,
      currentLoad: faculty.currentLoadUnits,
      maxLoad: faculty.maxRegularUnits,
      isOverloaded: faculty.isOverloaded,
      overloadUnits: faculty.overloadUnits,
    }));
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
  }, [subjectList]);

  // Helper function to find matching time slot for start time
  const findStartTimeSlot = (time: string): string => {
    // Ensure format like "08:00" and convert to 12-hour format to match TIME_SLOTS
    const targetTime = time.includes(':') ? time : `${time}:00`;
    const [hours, minutes] = targetTime.split(':').map(Number);

    // Convert to 12-hour format with AM/PM
    const period = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours === 0 ? 12 : hours > 12 ? hours - 12 : hours;
    const targetSlot = `${displayHours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')} ${period}`;

    console.log('Finding start time slot for:', time, '-> formatted:', targetSlot);

    return TIME_SLOTS.find(slot => slot === targetSlot) || TIME_SLOTS[0];
  };

  // Helper function to find matching time slot for end time
  const findEndTimeSlot = (time: string): string => {
    // Find the time slot that would END at this time
    // Since each slot is 30 minutes, we need to find the slot that starts 30 minutes before
    const targetTime = time.includes(':') ? time : `${time}:00`;
    const [hours, minutes] = targetTime.split(':').map(Number);
    const totalMinutes = hours * 60 + minutes - 30; // Subtract 30 minutes
    const startHours = Math.floor(totalMinutes / 60);
    const startMins = totalMinutes % 60;

    // Convert to 12-hour format with AM/PM
    const period = startHours >= 12 ? 'PM' : 'AM';
    const displayHours = startHours === 0 ? 12 : startHours > 12 ? startHours - 12 : startHours;
    const targetSlot = `${displayHours.toString().padStart(2, '0')}:${startMins.toString().padStart(2, '0')} ${period}`;

    console.log('Finding end time slot for:', time, '-> formatted:', targetSlot);

    return TIME_SLOTS.find(slot => slot === targetSlot) || TIME_SLOTS[1];
  };

  // Get default academic year from effectivity years
  const defaultAcademicYear = useMemo(() => {
    if (defaultValues?.academicYear) return defaultValues.academicYear;
    const currentYear = effectivityYears.find(year => year.isCurrent);
    return currentYear?.yearRange || effectivityYears[0]?.yearRange || "2025-2026";
  }, [effectivityYears, defaultValues?.academicYear]);

  // Initialize the form with default values
  console.log('Dialog defaultValues:', defaultValues);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      curriculumId: defaultValues?.curriculumId || "",
      academicYear: defaultAcademicYear,
      semester: defaultValues?.semester || "FIRST_SEMESTER",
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

  // Load sections when curriculum, academic year, or semester changes
  useEffect(() => {
    const curriculumId = form.watch("curriculumId");
    const academicYear = form.watch("academicYear");
    const semester = form.watch("semester");
    const yearLevel = form.watch("yearLevel");

    if (curriculumId) {
      setSelectedCurriculum(curriculumId);
      loadSections(curriculumId, academicYear, semester);
    }
    if (semester) {
      setSelectedSemester(semester);
    }
    if (yearLevel) {
      setSelectedYearLevel(yearLevel);
    }
  }, [form.watch("curriculumId"), form.watch("academicYear"), form.watch("semester"), form.watch("yearLevel")]);

  // Pre-fill sections and course data when defaultValues are provided
  useEffect(() => {
    if (open && defaultValues?.curriculumId) {
      setSelectedCurriculum(defaultValues.curriculumId);
      loadSections(defaultValues.curriculumId, defaultValues.academicYear, defaultValues.semester);

    }
  }, [open, defaultValues]);

  // Update form values when defaultValues change (e.g., from drag and drop)
  useEffect(() => {
    if (open && defaultValues) {
      console.log('Updating form with defaultValues:', defaultValues);

      // Update time fields if provided
      if (defaultValues.timeFrom) {
        const startSlot = findStartTimeSlot(defaultValues.timeFrom);
        console.log('Setting timeIn to:', startSlot);
        form.setValue("timeIn", startSlot);
      }

      if (defaultValues.timeTo) {
        const endSlot = findEndTimeSlot(defaultValues.timeTo);
        console.log('Setting timeOut to:', endSlot);
        form.setValue("timeOut", endSlot);
      }

      // Update day if provided
      if (defaultValues.day) {
        form.setValue("dayOfWeek", defaultValues.day.toUpperCase());
      }
    }
  }, [open, defaultValues?.timeFrom, defaultValues?.timeTo, defaultValues?.day]);

  // Reset section selection when academic year or semester changes
  useEffect(() => {
    const currentSectionId = form.getValues("sectionId");
    if (currentSectionId) {
      // Check if the currently selected section is still valid with new filters
      const selectedAcademicYear = form.watch("academicYear");
      const selectedSemester = form.watch("semester");
      const selectedSection = sections.find(s => s.id === currentSectionId);

      if (selectedSection) {
        const matchesYear = !selectedAcademicYear || selectedSection.academicYear === selectedAcademicYear;
        const matchesSemester = !selectedSemester || selectedSection.semester === selectedSemester;

        // Clear section if it no longer matches the filters
        if (!matchesYear || !matchesSemester) {
          form.setValue("sectionId", "");
        }
      }
    }
  }, [form.watch("academicYear"), form.watch("semester"), sections]);

  const loadSections = async (curriculumId: string, academicYear?: string, semester?: string) => {
    setIsLoadingSections(true);
    try {
      // Build query parameters
      const params = new URLSearchParams();
      params.append('curriculumId', curriculumId);
      params.append('status', 'ACTIVE');
      params.append('size', '100');

      if (academicYear) {
        params.append('academicYear', academicYear);
      }
      if (semester) {
        params.append('semester', semester);
      }

      // Fetch sections with proper filters
      const response = await api.get(
        `/program-administrator/sections?${params.toString()}`
      );
      const data = response.data?.data || response.data;
      setSections(Array.isArray(data.content) ? data.content : data);
    } catch (error) {
      console.error("Failed to load sections:", error);
      toast.error("Failed to load sections");
      setSections([]);
    } finally {
      setIsLoadingSections(false);
    }
  };

  // Section options - already filtered by backend based on academic year and semester
  const sectionOptions = useMemo(() => {
    return sections.map((section) => ({
      value: section.id,
      label: `${section.name} - ${YearLevelLabels[section.yearLevel]} (${
        section.academicYear
      } - ${section.semester})`,
      name: section.name,
      yearLevel: section.yearLevel,
      academicYear: section.academicYear,
      semester: section.semester,
    }));
  }, [sections]);

  // Reset form when dialog closes
  useEffect(() => {
    if (!open) {
      form.reset();
      setSections([]);
      setSelectedCurriculum("");
      setSelectedSemester("");
      setSelectedYearLevel("");
      setError(null);
    }
  }, [open, form]);

  // Handle form submission
  async function onSubmit(values: FormValues) {
    setError(null); // Clear any previous errors

    // Parse the time slots to get individual times
    const parsedTimeIn = parseTimeSlot(values.timeIn);
    const parsedTimeOut = parseTimeSlot(values.timeOut);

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
      timeFrom: parsedTimeIn.timeFrom, // Extract just the start time (e.g., "11:00")
      timeTo: parsedTimeOut.timeTo, // Extract just the end time (e.g., "12:30")
      modality: values.modality,
      scheduleStatus: values.status, // Backend expects 'scheduleStatus' not 'status'
      assignedTo: values.facultyId, // Backend expects 'assignedTo' field
      setType: "SET_A", // Add default setType (required field)
    };

    try {
      await onAdd(transformedValues);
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
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add New Schedule</DialogTitle>
          <DialogDescription>
            Create a new class schedule. Only resources from your institute are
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

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Academic Information */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium">Academic Information</h3>
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="curriculumId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Curriculum</FormLabel>
                      <FormControl>
                        <Autocomplete
                          options={uniqueCurriculumOptions}
                          value={field.value}
                          onValueChange={field.onChange}
                          placeholder={
                            isLoadingCurriculum
                              ? "Loading curricula..."
                              : uniqueCurriculumOptions.length > 0
                              ? `Select from ${uniqueCurriculumOptions.length} curriculum(s)...`
                              : "No curricula available"
                          }
                          searchPlaceholder="Type to search curriculum..."
                          emptyText="No curriculum found."
                          disabled={
                            isLoadingCurriculum ||
                            uniqueCurriculumOptions.length === 0
                          }
                          loading={isLoadingCurriculum}
                          renderOption={(option) => (
                            <div className="flex flex-col">
                              <span className="font-medium">
                                {option.program}
                              </span>
                              <span className="text-sm text-muted-foreground">
                                {option.effectivity}
                              </span>
                            </div>
                          )}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="academicYear"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Academic Year</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select academic year" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {effectivityYears.map((year) => (
                            <SelectItem key={year.id} value={year.yearRange}>
                              {year.yearRange}
                              {year.isCurrent && (
                                <Badge variant="default" className="ml-2">
                                  Current
                                </Badge>
                              )}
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
                  name="semester"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Semester</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select semester" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {semesterOptions.map((option) => (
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
                  name="sectionId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Section</FormLabel>
                      <FormControl>
                        <Autocomplete
                          options={sectionOptions}
                          value={field.value}
                          onValueChange={field.onChange}
                          placeholder={
                            !form.watch("curriculumId")
                              ? "Select curriculum first..."
                              : isLoadingSections
                              ? "Loading sections..."
                              : sectionOptions.length > 0
                              ? "Select section..."
                              : "No sections available"
                          }
                          searchPlaceholder="Search sections..."
                          emptyText="No section found."
                          disabled={
                            !form.watch("curriculumId") ||
                            isLoadingSections ||
                            sectionOptions.length === 0
                          }
                          loading={isLoadingSections}
                          renderOption={(option) => (
                            <div className="flex flex-col">
                              <span className="font-medium">{option.name}</span>
                              <span className="text-sm text-muted-foreground">
                                {YearLevelLabels[option.yearLevel]} •{" "}
                                {option.academicYear}
                              </span>
                            </div>
                          )}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <Separator />

            {/* Course and Subject */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium">Course Information</h3>
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="yearLevel"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Year Level</FormLabel>
                      <Select
                        onValueChange={(value) => {
                          field.onChange(value);
                          setSelectedYearLevel(value);
                          // Reset subject when year level changes
                          form.setValue("subjectId", "");
                          setSelectedSubject(null);
                        }}
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select year level" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {Object.entries(YearLevelLabels).map(([value, label]) => (
                            <SelectItem key={value} value={value}>
                              {label}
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
                  name="subjectId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Subject</FormLabel>
                      <FormControl>
                        <Autocomplete
                          options={subjectOptions}
                          value={field.value}
                          onValueChange={(value) => {
                            field.onChange(value);
                            const subject = subjectList?.find(s => s.id === value);
                            setSelectedSubject(subject);
                          }}
                          placeholder={
                            !selectedCurriculum || !selectedSemester || !selectedYearLevel
                              ? "Select curriculum, semester, and year level first..."
                              : isLoadingSubjects
                              ? "Loading subjects..."
                              : subjectOptions.length > 0
                              ? "Select subject..."
                              : "No subjects available"
                          }
                          searchPlaceholder="Search by code or name..."
                          emptyText="No subject found."
                          disabled={
                            !selectedCurriculum || !selectedSemester || !selectedYearLevel ||
                            isLoadingSubjects ||
                            subjectOptions.length === 0
                          }
                          loading={isLoadingSubjects}
                          renderOption={(option) => (
                            <div className="flex flex-col">
                              <span className="font-medium">{option.code}</span>
                              <span className="text-sm text-muted-foreground">
                                {option.name}
                              </span>
                              {option.description && (
                                <span className="text-xs text-muted-foreground line-clamp-1">
                                  {option.description}
                                </span>
                              )}
                              <span className="text-xs text-muted-foreground">
                                {option.units} units • {option.lectureHours}h
                                lecture • {option.labHours}h lab
                              </span>
                            </div>
                          )}
                        />
                      </FormControl>
                      <FormMessage />
                      {selectedSubject && (
                        <FormDescription>
                          {selectedSubject.units} units •{" "}
                          {selectedSubject.lectureHours}h lecture •{" "}
                          {selectedSubject.labHours}h lab
                        </FormDescription>
                      )}
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <Separator />

            {/* Faculty and Room */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium">Assignment</h3>
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="facultyId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Faculty</FormLabel>
                      <FormControl>
                        <Autocomplete
                          options={facultyOptions}
                          value={field.value}
                          onValueChange={field.onChange}
                          placeholder={
                            isLoadingFaculty
                              ? "Loading faculty..."
                              : "Select faculty..."
                          }
                          searchPlaceholder="Search faculty..."
                          emptyText="No faculty found."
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
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <Separator />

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
                        defaultValue={field.value}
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
                        defaultValue={field.value}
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

              {/* Time and Status in 3 columns */}
              <div className="grid grid-cols-3 gap-4">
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
                        defaultValue={field.value}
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
                        defaultValue={field.value}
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
                Add Schedule
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
