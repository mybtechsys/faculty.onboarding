"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useEffect, useState } from "react";
import { Loader2, CheckCircle, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import type {
  CreateScheduleRequest,
  CurriculumOption,
  CourseOption,
  FacultyOption,
  RoomOption,
  SectionOption,
} from "../data/schema";

import { Button } from "@/components/ui/button";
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
import {
  SearchableSelect,
  SearchableSelectOption,
} from "@/components/ui/searchable-select";
import { Separator } from "@/components/ui/separator";
import {
  modalityOptions,
  semesterOptions,
  dayOfWeekOptions,
  setTypeOptions,
  scheduleStatusOptions,
} from "@/components/mappers/enum-mappers";
import {
  useCurriculums,
  useCurriculumsForSchedule,
  useCourses,
  useCoursesForSchedule,
  useFaculty,
  useFacultyForSchedule,
  useRooms,
  useSections,
} from "../hooks/use-schedule-options";
import { useAcademicYears } from "../hooks/use-academic-years";
import { useInstitutes } from "@/app/dashboard/institutes/hooks/use-institutes";
import type { InstituteData } from "@/app/dashboard/institutes/data/schema";
import { TIME_OPTIONS } from "@/lib/constants/time-slots";

// Local type definitions for the data returned by hooks
interface CurriculumData {
  id: string;
  name: string;
  code?: string;
  effectivity?: string;
  yearLevel?: string;
  program?: {
    shortName?: string;
    institute?: {
      shortName?: string;
    };
  };
}

interface CourseData {
  id: string;
  name: string;
  code?: string;
  yearLevel?: string;
  units?: number;
  lec?: number;
  lab?: number;
  prep?: number;
  curriculumId?: string;
}

interface FacultyData {
  id: string;
  name: string;
  accountType?: string;
  employeeId?: string;
  type?: string;
}

interface RoomData {
  id: string;
  name: string;
  capacity?: number;
  roomNumber?: string;
  type?: string;
}

interface SectionData {
  id: string;
  name: string;
  academicYear?: string;
  semester?: string;
  yearLevel?: string;
}

// Define the form schema
const formSchema = z.object({
  curriculumId: z.string().min(1, "Curriculum is required"),
  academicYear: z.string().min(1, "Academic year is required"),
  semester: z.string().min(1, "Semester is required"),
  courseId: z.string().min(1, "Course is required"),
  facultyId: z.string().optional().or(z.literal("")),
  sectionId: z.string().optional().or(z.literal("")),
  day: z.string().min(1, "Day is required"),
  timeFrom: z.string().min(1, "Start time is required"),
  timeTo: z.string().min(1, "End time is required"),
  modality: z.string().min(1, "Modality is required"),
  setType: z.string().min(1, "Set type is required"),
  roomId: z.string().optional().or(z.literal("")),
  scheduleStatus: z.string().min(1, "Status is required"),
  assignedTo: z.string().min(1, "Assigned to is required"),
  units: z.coerce.number().optional(),
  lec: z.coerce.number().optional(),
  lab: z.coerce.number().optional(),
  prep: z.coerce.number().optional(),
}).refine((data) => {
  // Custom validation to ensure time ranges are valid
  if (data.timeFrom && data.timeTo) {
    return data.timeFrom < data.timeTo;
  }
  return true;
}, {
  message: "End time must be after start time",
  path: ["timeTo"],
});

type FormValues = z.infer<typeof formSchema>;

interface AddScheduleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (schedule: CreateScheduleRequest) => Promise<void> | void;
  isLoading?: boolean;
}

export function AddScheduleDialog({
  open,
  onOpenChange,
  onAdd,
  isLoading = false,
}: AddScheduleDialogProps) {
  const [selectedCurriculumId, setSelectedCurriculumId] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<{
    type: 'success' | 'error' | null;
    message: string;
  }>({ type: null, message: '' });

  // Initialize the form first
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    mode: "onChange", // Enable real-time validation
    defaultValues: {
      curriculumId: "",
      academicYear: new Date().getFullYear().toString(),
      semester: "FIRST_SEMESTER",
      courseId: "",
      facultyId: "",
      sectionId: "",
      day: "MONDAY",
      timeFrom: "08:00",
      timeTo: "08:30",
      modality: "FACE_TO_FACE",
      setType: "NA",
      roomId: "",
      scheduleStatus: "CREATED",
      assignedTo: "",
      units: undefined,
      lec: undefined,
      lab: undefined,
      prep: undefined,
    },
  });

  // Fetch data for dropdowns
  const { data: curriculums = [], isLoading: curriculumsLoading } =
    useCurriculumsForSchedule();
  const { data: courses = [], isLoading: coursesLoading } =
    useCoursesForSchedule(selectedCurriculumId, form.watch("semester"));
    
  // Debug logging for course query
  console.log('Course query params:', {
    selectedCurriculumId,
    semester: form.watch("semester"),
    coursesLength: courses.length,
    coursesLoading
  });
  const { data: faculty = [], isLoading: facultyLoading } = useFacultyForSchedule();
  const { data: rooms = [], isLoading: roomsLoading } = useRooms();
  const { data: sections = [], isLoading: sectionsLoading } = useSections(
    form.watch("academicYear"),
    form.watch("semester")
  );
  const { data: academicYears = [], isLoading: academicYearsLoading } =
    useAcademicYears();
  const { data: institutes = [], isLoading: institutesLoading } = useInstitutes();

  // Debug logging for faculty
  useEffect(() => {
    if (faculty) {
      console.log("Faculty data in component:", faculty);
    }
    if (facultyLoading) {
      console.log("Faculty loading...");
    }
  }, [faculty, facultyLoading]);

  // Debug logging for sections
  useEffect(() => {
    if (sections) {
      console.log("Sections data in component:", sections);
    }
    if (sectionsLoading) {
      console.log("Sections loading...");
    }
  }, [sections, sectionsLoading]);

  // Watch curriculum and semester changes
  useEffect(() => {
    const subscription = form.watch((value, { name }) => {
      if (name === "curriculumId" && value.curriculumId) {
        setSelectedCurriculumId(value.curriculumId);
        form.setValue("courseId", ""); // Reset course when curriculum changes
      }
      if (name === "semester") {
        form.setValue("courseId", ""); // Reset course when semester changes
      }
      if (name === "courseId" && value.courseId) {
        // Auto-populate course units when course is selected
        const selectedCourse = (courses as CourseData[]).find(c => c.id === value.courseId);
        if (selectedCourse) {
          if (selectedCourse.units !== undefined) form.setValue("units", selectedCourse.units);
          if (selectedCourse.lec !== undefined) form.setValue("lec", selectedCourse.lec);
          if (selectedCourse.lab !== undefined) form.setValue("lab", selectedCourse.lab);
          if (selectedCourse.prep !== undefined) form.setValue("prep", selectedCourse.prep);
        }
      }
    });
    return () => subscription.unsubscribe();
  }, [form, courses]);

  // Reset form when dialog closes
  useEffect(() => {
    if (!open) {
      form.reset();
      setSelectedCurriculumId("");
      setSubmitStatus({ type: null, message: '' });
      setIsSubmitting(false);
    }
  }, [open, form]);

  // Handle form submission
  async function onSubmit(values: FormValues) {
    console.log("Form submission started with values:", values);
    console.log("Form validation state:", {
      isValid: form.formState.isValid,
      errors: form.formState.errors,
      isDirty: form.formState.isDirty
    });
    
    setSubmitStatus({ type: null, message: '' });
    setIsSubmitting(true);
    
    try {
      // Clean up optional fields - convert empty strings to undefined
      const cleanedValues = {
        ...values,
        facultyId: values.facultyId === "" ? undefined : values.facultyId,
        sectionId: values.sectionId === "" ? undefined : values.sectionId,
        roomId: values.roomId === "" ? undefined : values.roomId,
      };
      
      console.log("Cleaned values:", cleanedValues);
      
      // Find the names for display
      const selectedFaculty = (faculty as FacultyData[]).find(
        (f) => f.id === cleanedValues.facultyId
      );
      const selectedRoom = (rooms as RoomData[]).find(
        (r) => r.id === cleanedValues.roomId
      );
      const selectedCourse = (courses as CourseData[]).find(
        (c) => c.id === cleanedValues.courseId
      );

      console.log("Selected entities:", {
        faculty: selectedFaculty,
        room: selectedRoom,
        course: selectedCourse
      });

      const scheduleData: CreateScheduleRequest = {
        ...cleanedValues,
        // Ensure enum fields are properly formatted
        day: cleanedValues.day?.toString().toUpperCase(),
        modality: cleanedValues.modality?.toString().toUpperCase(),
        semester: cleanedValues.semester?.toString().toUpperCase(),
        setType: cleanedValues.setType?.toString().toUpperCase(),
        scheduleStatus: cleanedValues.scheduleStatus?.toString().toUpperCase(),
        // Entity names
        facultyName: selectedFaculty?.name || "",
        roomName: selectedRoom?.name || "",
        courseName: selectedCourse?.name || "",
        // Course details with fallbacks
        units: selectedCourse?.units || cleanedValues.units || 0,
        lec: selectedCourse?.lec || cleanedValues.lec || 0,
        lab: selectedCourse?.lab || cleanedValues.lab || 0,
        prep: selectedCourse?.prep || cleanedValues.prep || 0,
      };

      console.log("=== FORM SUBMISSION DEBUG ===");
      console.log("Raw form values:", values);
      console.log("Cleaned values:", cleanedValues);
      console.log("Day field transformation:", {
        original: cleanedValues.day,
        transformed: cleanedValues.day?.toString().toUpperCase(),
        type: typeof cleanedValues.day,
        isString: typeof cleanedValues.day === 'string',
        length: cleanedValues.day?.length,
        isEmpty: cleanedValues.day === '',
        isUndefined: cleanedValues.day === undefined,
        isNull: cleanedValues.day === null
      });
      console.log("Final schedule data being sent:", scheduleData);
      
      // Validate enum fields before sending
      const validDays = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'];
      const validModalities = ['MODULAR', 'ONLINE', 'FACE_TO_FACE', 'BLENDED_FLEXIBLE', 'HYBRID'];
      const validSemesters = ['FIRST_SEMESTER', 'SECOND_SEMESTER', 'SUMMER'];
      const validSetTypes = ['NA', 'SET_A', 'SET_B'];
      const validStatuses = ['CREATED', 'CANCELLED', 'FORWARDED', 'DISSOLVED', 'FINAL'];
      
      console.log("Enum validation results:", {
        day: { value: scheduleData.day, valid: validDays.includes(scheduleData.day) },
        modality: { value: scheduleData.modality, valid: validModalities.includes(scheduleData.modality) },
        semester: { value: scheduleData.semester, valid: validSemesters.includes(scheduleData.semester) },
        setType: { value: scheduleData.setType, valid: validSetTypes.includes(scheduleData.setType) },
        scheduleStatus: { value: scheduleData.scheduleStatus, valid: validStatuses.includes(scheduleData.scheduleStatus) }
      });
      
      // Check for invalid enum values
      if (!validDays.includes(scheduleData.day)) {
        throw new Error(`Invalid day value: "${scheduleData.day}". Must be one of: ${validDays.join(', ')}`);
      }
      if (!validModalities.includes(scheduleData.modality)) {
        throw new Error(`Invalid modality value: "${scheduleData.modality}". Must be one of: ${validModalities.join(', ')}`);
      }
      if (!validSemesters.includes(scheduleData.semester)) {
        throw new Error(`Invalid semester value: "${scheduleData.semester}". Must be one of: ${validSemesters.join(', ')}`);
      }
      
      console.log("All enum validations passed!");
      console.log("============================");

      // Call the parent's onAdd function
      await onAdd(scheduleData);
      setSubmitStatus({ 
        type: 'success', 
        message: 'Schedule created successfully!' 
      });
      toast.success("Schedule created successfully!");
      
      // Close dialog after a short delay to show success message
      setTimeout(() => {
        onOpenChange(false);
      }, 1500);
      
    } catch (error: any) {
      console.error("Form submission error:", error);
      const errorMessage = error.message || "Failed to create schedule";
      
      setSubmitStatus({ 
        type: 'error', 
        message: errorMessage 
      });
      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  }

  // Convert options for searchable select
  const curriculumOptions: SearchableSelectOption[] = (
    curriculums as CurriculumData[]
  ).map((c) => {
    const instituteShort = c.program?.institute?.shortName;
    const programName = c.program?.shortName;
    
    // Build label with proper spacing and fallbacks
    let label = "";
    if (instituteShort && programName) {
      label = `(${instituteShort}) ${programName}`;
    } else if (programName) {
      label = `${programName}`;
    } else {
      // Fallback to curriculum name if program data is not available
      label = c.name || `Curriculum ${c.id}`;
    }
    
    return {
      value: c.id,
      label: label,
      description: c.effectivity,
      badge: c.yearLevel,
    };
  });

  const courseOptions: SearchableSelectOption[] = (
    courses as CourseData[]
  ).map((c) => ({
    value: c.id,
    label: c.name,
    description: c.code,
    badge: c.yearLevel,
  }));

  const facultyOptions: SearchableSelectOption[] = (
    faculty as FacultyData[]
  ).map((f) => ({
    value: f.id,
    label: f.name,
    description: f.employeeId,
    badge: f.type,
  }));

  const roomOptions: SearchableSelectOption[] = (rooms as RoomData[]).map(
    (r) => ({
      value: r.id,
      label: r.name,
      description: r.roomNumber,
      badge: r.type,
    })
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add New Schedule</DialogTitle>
          <DialogDescription>
            Enter the details for the new class schedule.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Status Alert */}
            {submitStatus.type && (
              <div className={`flex items-center gap-2 p-4 rounded-md ${
                submitStatus.type === 'success' 
                  ? 'bg-green-50 text-green-800 border border-green-200' 
                  : 'bg-red-50 text-red-800 border border-red-200'
              }`}>
                {submitStatus.type === 'success' ? (
                  <CheckCircle className="h-5 w-5" />
                ) : (
                  <AlertCircle className="h-5 w-5" />
                )}
                <span className="font-medium">{submitStatus.message}</span>
              </div>
            )}

            {/* Top Level Selection */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium">Academic Information</h3>

              <FormField
                control={form.control}
                name="curriculumId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Curriculum</FormLabel>
                    <FormControl>
                      <SearchableSelect
                        options={curriculumOptions}
                        value={field.value}
                        onValueChange={field.onChange}
                        placeholder="Select curriculum..."
                        disabled={curriculumsLoading}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-4">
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
              </div>
            </div>

            <Separator />

            {/* Course Information */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium">Course Information</h3>

              <FormField
                control={form.control}
                name="courseId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Course</FormLabel>
                    <FormControl>
                      <SearchableSelect
                        options={courseOptions}
                        value={field.value}
                        onValueChange={field.onChange}
                        placeholder={coursesLoading ? "Loading courses..." : "Select course..."}
                        disabled={coursesLoading}
                      />
                    </FormControl>
                    <FormDescription>
                      Select curriculum and semester first to load courses
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Show Schedule Details - always show some fields, conditionally show others */}
            {(
              <>
                <Separator />

                {/* Schedule Details */}
                <div className="space-y-4">
                  <h3 className="text-sm font-medium">Schedule Details</h3>

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="facultyId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Faculty</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                        disabled={facultyLoading}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue 
                              placeholder={
                                facultyLoading 
                                  ? "Loading faculty..." 
                                  : faculty && faculty.length === 0
                                  ? "No faculty available"
                                  : "Select a faculty member"
                              } 
                            />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {faculty && faculty.length > 0 ? (
                            (faculty as FacultyData[]).map((f) => (
                              <SelectItem key={f.id} value={f.id}>
                                {f.name}
                              </SelectItem>
                            ))
                          ) : (
                            <SelectItem key="no-faculty" value="no-faculty" disabled>
                              {facultyLoading ? "Loading..." : "No faculty found"}
                            </SelectItem>
                          )}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                      {facultyLoading && (
                        <p className="text-sm text-gray-500 mt-1">
                          Loading faculty members...
                        </p>
                      )}
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="sectionId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Section</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                        disabled={sectionsLoading}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue 
                              placeholder={
                                sectionsLoading 
                                  ? "Loading sections..." 
                                  : sections && sections.length === 0
                                  ? "No sections available"
                                  : "Select a section"
                              } 
                            />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {sections && sections.length > 0 ? (
                            (sections as SectionData[]).map((section) => (
                              <SelectItem key={section.id} value={section.id}>
                                {section.name}
                              </SelectItem>
                            ))
                          ) : (
                            <SelectItem key="no-sections" value="no-sections" disabled>
                              {sectionsLoading ? "Loading..." : "No sections found"}
                            </SelectItem>
                          )}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                      {sectionsLoading && (
                        <p className="text-sm text-gray-500 mt-1">
                          Loading sections...
                        </p>
                      )}
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="day"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Day</FormLabel>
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
                  name="setType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Set</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select set" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {setTypeOptions.map((option) => (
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

              <div className="grid grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="timeFrom"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Time From</FormLabel>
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
                          {TIME_OPTIONS.map((time) => (
                            <SelectItem key={time.value} value={time.value}>
                              {time.label}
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
                  name="timeTo"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Time To</FormLabel>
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
                          {TIME_OPTIONS.map((time) => (
                            <SelectItem key={time.value} value={time.value}>
                              {time.label}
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
                  name="roomId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Room</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select room" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {(rooms as RoomData[]).map((room) => (
                            <SelectItem key={room.id} value={room.id}>
                              {room.name} ({room.roomNumber})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="modality"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Modality</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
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

                <FormField
                control={form.control}
                name="assignedTo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Assigned To</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select institute" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {institutesLoading ? (
                          <SelectItem value="loading" disabled>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin inline" />
                            Loading institutes...
                          </SelectItem>
                        ) : institutes.length > 0 ? (
                          (institutes as InstituteData[]).map((institute) => (
                            <SelectItem key={institute.id} value={institute.shortName}>
                              {institute.shortName} - {institute.name}
                            </SelectItem>
                          ))
                        ) : (
                          <SelectItem value="no-institutes" disabled>
                            No institutes available
                          </SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="scheduleStatus"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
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
              </>
            )}

            {/* Form Validation Errors Debug */}
            {Object.keys(form.formState.errors).length > 0 && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-md">
                <h4 className="text-sm font-medium text-red-800 mb-2">Form Validation Errors:</h4>
                <ul className="text-sm text-red-700 space-y-1">
                  {Object.entries(form.formState.errors).map(([field, error]) => (
                    <li key={field}>
                      <strong>{field}:</strong> {error?.message}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isLoading || isSubmitting}
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={isLoading || isSubmitting || !form.formState.isValid}
              >
                {(isLoading || isSubmitting) && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isSubmitting ? "Creating..." : "Add Schedule"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
