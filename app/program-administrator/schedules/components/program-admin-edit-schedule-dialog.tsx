"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import React, { useEffect, useState, useMemo } from "react";
import { Loader2, AlertCircle } from "lucide-react";
import {
  useProgramAdminCurriculums,
  useProgramAdminFaculty,
  useProgramAdminRooms,
  useProgramAdminCourses,
  useProgramAdminSubjects,
} from "../../hooks/use-program-admin-options";
import { toast } from "sonner";
import api from "@/lib/api";
import type { ScheduleData } from "@/app/dashboard/schedule/data/schema";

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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Autocomplete } from "@/components/ui/autocomplete";
import { Alert, AlertDescription } from "@/components/ui/alert";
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
    courseId: z.string().min(1, "Course is required"),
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
  // Use the hooks to fetch data
  const { data: curriculumList = [], isLoading: isLoadingCurriculum } =
    useProgramAdminCurriculums(open);
  const { data: facultyList = [], isLoading: isLoadingFaculty } =
    useProgramAdminFaculty(open);
  const { data: roomList = [], isLoading: isLoadingRooms } =
    useProgramAdminRooms(open);
  const { data: courseList = [], isLoading: isLoadingCourses } =
    useProgramAdminCourses(open);

  const [sections, setSections] = useState<any[]>([]);
  const [isLoadingSections, setIsLoadingSections] = useState(false);
  const [selectedCurriculum, setSelectedCurriculum] = useState<string>("");
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Fetch subjects when a course is selected
  const { data: subjectList = [], isLoading: isLoadingSubjects } =
    useProgramAdminSubjects(selectedCourseId, open);

  // Helper function to find matching time slot
  const findTimeSlot = (time: string): string => {
    // Convert time to 24-hour format if needed
    const targetTime = time.padStart(5, "0"); // Ensure format like "08:00"

    // Find the closest matching time slot
    for (let i = 0; i < TIME_SLOTS.length; i++) {
      const parsed = parseTimeSlot(TIME_SLOTS[i]);
      if (parsed.timeFrom === targetTime || parsed.timeTo === targetTime) {
        return TIME_SLOTS[i];
      }
    }

    // If no exact match, find the closest slot
    return TIME_SLOTS[0];
  };

  // Initialize the form with schedule data
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      curriculumId: "",
      academicYear: academicYears[1],
      semester: "FIRST_SEMESTER",
      courseId: "",
      subjectId: "",
      sectionId: "",
      roomId: "",
      facultyId: "",
      dayOfWeek: "MONDAY",
      timeIn: "07:00 - 07:30 AM",
      timeOut: "08:00 - 08:30 AM",
      modality: "FACE_TO_FACE",
      status: "CREATED",
    },
  });

  // Load sections when curriculum, academic year, or semester changes
  useEffect(() => {
    const curriculumId = form.watch("curriculumId");
    const academicYear = form.watch("academicYear");
    const semester = form.watch("semester");

    if (curriculumId) {
      setSelectedCurriculum(curriculumId);
      loadSections(curriculumId, academicYear, semester);
    }
  }, [form.watch("curriculumId"), form.watch("academicYear"), form.watch("semester")]);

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

  // Set form values when schedule changes
  useEffect(() => {
    if (schedule && open) {
      // Set curriculum first
      const curriculumId = schedule.curriculumId || "";

      form.reset({
        curriculumId: curriculumId,
        academicYear: schedule.academicYear || academicYears[1],
        semester: schedule.semester || "FIRST_SEMESTER",
        courseId: schedule.courseId || "",
        subjectId: schedule.subjectId || "",
        sectionId: schedule.sectionId || "",
        roomId: schedule.roomId || "",
        facultyId: schedule.facultyId || "",
        dayOfWeek: schedule.day || "MONDAY",
        timeIn: findTimeSlot(schedule.timeFrom || "07:00"),
        timeOut: findTimeSlot(schedule.timeTo || "08:00"),
        modality: schedule.modality || "FACE_TO_FACE",
        status: schedule.scheduleStatus || schedule.status || "CREATED",
      });

      // Load sections if curriculum is set
      if (curriculumId) {
        setSelectedCurriculum(curriculumId);
        loadSections(curriculumId, schedule.academicYear, schedule.semester);
      }

      // Set selected course for subject loading
      if (schedule.courseId) {
        setSelectedCourseId(schedule.courseId);
      }
    }
  }, [schedule, open]);

  // Process curriculum options
  const curriculumOptions = useMemo(() => {
    if (!curriculumList || !Array.isArray(curriculumList)) {
      return [];
    }

    return curriculumList
      .map((curriculum) => {
        const programName =
          curriculum.programName || curriculum.program?.name || curriculum.name;
        const effectivity = curriculum.effectivity;

        return {
          value: curriculum.id,
          label: `${programName} - ${effectivity}`,
          program: programName,
          effectivity: effectivity,
        };
      })
      .filter(Boolean)
      .sort((a, b) => a.label.localeCompare(b.label));
  }, [curriculumList]);

  // Process other options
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

  const courseOptions = useMemo(() => {
    if (!courseList || !Array.isArray(courseList)) {
      return [];
    }

    return courseList.map((course) => ({
      value: course.id,
      label: `${course.code} - ${course.name}`,
      code: course.code,
      name: course.name,
      units: course.units,
      lectureHours: course.lectureHours,
      labHours: course.labHours,
    }));
  }, [courseList]);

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

  const sectionOptions = useMemo(() => {
    // Sections are already filtered by backend based on academic year and semester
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

  // Handle form submission
  async function onSubmit(values: FormValues) {
    setError(null);

    // Parse the time slots to get individual times
    const parsedTimeIn = parseTimeSlot(values.timeIn);
    const parsedTimeOut = parseTimeSlot(values.timeOut);

    // Transform the values to match backend expectations
    const transformedValues = {
      id: schedule?.id,
      curriculumId: values.curriculumId,
      academicYear: values.academicYear,
      semester: values.semester,
      courseId: values.courseId,
      subjectId: values.subjectId,
      sectionId: values.sectionId,
      roomId: values.roomId,
      facultyId: values.facultyId,
      day: values.dayOfWeek,
      timeFrom: parsedTimeIn.timeFrom,
      timeTo: parsedTimeOut.timeTo,
      modality: values.modality,
      scheduleStatus: values.status,
      assignedTo: values.facultyId,
      setType: schedule?.setType || "SET_A",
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

  if (!schedule) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Schedule</DialogTitle>
          <DialogDescription>
            Update the schedule details. Only resources from your institute are available.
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
                          options={curriculumOptions}
                          value={field.value}
                          onValueChange={field.onChange}
                          placeholder={
                            isLoadingCurriculum
                              ? "Loading curricula..."
                              : "Select curriculum..."
                          }
                          searchPlaceholder="Type to search curriculum..."
                          emptyText="No curriculum found."
                          disabled={isLoadingCurriculum}
                          loading={isLoadingCurriculum}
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
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select academic year" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {academicYears.map((year) => (
                            <SelectItem key={year} value={year}>
                              {year}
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
                        value={field.value}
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
                              ? "Select curriculum first"
                              : isLoadingSections
                              ? "Loading sections..."
                              : "Select section..."
                          }
                          searchPlaceholder="Search sections..."
                          emptyText="No section found."
                          disabled={
                            !form.watch("curriculumId") || isLoadingSections
                          }
                          loading={isLoadingSections}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Course and Subject */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium">Course Information</h3>
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="courseId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Course</FormLabel>
                      <FormControl>
                        <Autocomplete
                          options={courseOptions}
                          value={field.value}
                          onValueChange={(value) => {
                            field.onChange(value);
                            setSelectedCourseId(value);
                            // Reset subject when course changes
                            form.setValue("subjectId", "");
                          }}
                          placeholder={
                            isLoadingCourses
                              ? "Loading courses..."
                              : "Select course..."
                          }
                          searchPlaceholder="Search by code or name..."
                          emptyText="No course found."
                          disabled={isLoadingCourses}
                          loading={isLoadingCourses}
                        />
                      </FormControl>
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
                          onValueChange={field.onChange}
                          placeholder={
                            !selectedCourseId
                              ? "Select course first"
                              : isLoadingSubjects
                              ? "Loading subjects..."
                              : "Select subject..."
                          }
                          searchPlaceholder="Search by code or name..."
                          emptyText="No subject found."
                          disabled={!selectedCourseId || isLoadingSubjects}
                          loading={isLoadingSubjects}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Resources */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium">Resources</h3>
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
                        />
                      </FormControl>
                      <FormMessage />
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