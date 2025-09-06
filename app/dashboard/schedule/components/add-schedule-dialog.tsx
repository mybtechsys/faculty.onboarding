"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useEffect, useState } from "react";
import {
  Loader2,
  CheckCircle,
  AlertCircle,
  Calendar,
  Clock,
  AlertTriangle,
  Plus,
} from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { OverloadConfirmationDialog } from "./overload-confirmation-dialog";
import api from "@/lib/api";
import type {
  CreateScheduleRequest,
  CurriculumOption,
  CourseOption,
  FacultyOption,
  RoomOption,
  SectionOption,
} from "../data/schema";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, User, BookOpen } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { YearLevelLabels, FacultyTypeLabels } from "@/lib/constants/enums";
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
import { Autocomplete, AutocompleteOption } from "@/components/ui/autocomplete";
import { Separator } from "@/components/ui/separator";
import {
  modalityOptions,
  semesterOptions,
  dayOfWeekOptions,
  setTypeOptions,
  scheduleStatusOptions,
} from "@/components/mappers/enum-mappers";
import {
  useCurriculumOptions,
  useCourseOptions,
  useFacultyOptions,
  useRoomOptions,
  useSectionOptions,
  useInstituteOptions,
} from "../hooks/use-dropdown-options";
import { useAcademicYears } from "../hooks/use-academic-years";
import {
  TIME_SLOTS,
  parseTimeSlot,
  convertTo12Hour,
} from "@/lib/constants/time-slots";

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
const formSchema = z
  .object({
    curriculumId: z.string().min(1, "Curriculum is required"),
    academicYear: z.string().min(1, "Academic year is required"),
    semester: z.string().min(1, "Semester is required"),
    courseId: z.string().min(1, "Course is required"),
    subjectId: z.string().min(1, "Subject is required"),
    facultyId: z.string().min(1, "Faculty is required"),
    sectionId: z.string().min(1, "Section is required"),
    day: z.string().min(1, "Day is required"),
    timeSlotFrom: z.string().min(1, "Time slot from is required"),
    timeSlotTo: z.string().min(1, "Time slot to is required"),
    modality: z.string().min(1, "Modality is required"),
    setType: z.string().min(1, "Set type is required"),
    roomId: z.string().optional(),
    scheduleStatus: z.string().min(1, "Status is required"),
    units: z.coerce.number().optional(),
    lec: z.coerce.number().optional(),
    lab: z.coerce.number().optional(),
    prep: z.coerce.number().optional(),
  })
  .refine(
    (data) => {
      // Ensure end slot is after start slot
      if (data.timeSlotFrom && data.timeSlotTo) {
        const fromIndex = TIME_SLOTS.indexOf(data.timeSlotFrom);
        const toIndex = TIME_SLOTS.indexOf(data.timeSlotTo);
        return toIndex > fromIndex;
      }
      return true;
    },
    {
      message: "Time slot to must be after time slot from",
      path: ["timeSlotTo"],
    }
  );

type FormValues = z.infer<typeof formSchema>;

interface AddScheduleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd?: (schedule: CreateScheduleRequest) => Promise<void> | void;
  isLoading?: boolean;
  defaultValues?: {
    curriculumId?: string;
    academicYear?: string;
    semester?: string;
    sectionId?: string;
    facultyId?: string;
    day?: string;
    timeFrom?: string;
    timeTo?: string;
    roomId?: string;
  };
}

export function AddScheduleDialog({
  open,
  onOpenChange,
  onAdd,
  isLoading = false,
  defaultValues,
}: AddScheduleDialogProps) {
  const [selectedCurriculumId, setSelectedCurriculumId] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<{
    type: "success" | "error" | null;
    message: string;
  }>({ type: null, message: "" });
  const [showNoSectionsDialog, setShowNoSectionsDialog] = useState(false);
  const [hasShownNoSectionsDialog, setHasShownNoSectionsDialog] =
    useState(false);
  const [showOverloadDialog, setShowOverloadDialog] = useState(false);
  const [pendingScheduleData, setPendingScheduleData] = useState<CreateScheduleRequest | null>(null);
  const [overloadInfo, setOverloadInfo] = useState<{
    facultyName: string;
    currentLoad: number;
    maxLoad: number;
    additionalUnits: number;
  } | null>(null);
  const router = useRouter();

  // Debug logging

  // Initialize the form first
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    mode: "onChange", // Enable real-time validation
    defaultValues: {
      curriculumId: defaultValues?.curriculumId || "",
      academicYear: defaultValues?.academicYear || "",
      semester: defaultValues?.semester || "",
      courseId: "",
      facultyId: defaultValues?.facultyId || "",
      sectionId: defaultValues?.sectionId || "",
      day: defaultValues?.day || "MONDAY",
      timeSlotFrom: defaultValues?.timeFrom || "08:00 - 08:30 AM",
      timeSlotTo: defaultValues?.timeTo || "08:30 - 09:00 AM",
      modality: "FACE_TO_FACE",
      setType: "NA",
      roomId: defaultValues?.roomId || "",
      scheduleStatus: "CREATED",
      units: undefined,
      lec: undefined,
      lab: undefined,
      prep: undefined,
    },
  });

  // Fetch data for dropdowns
  const { data: curriculums = [], isLoading: curriculumsLoading } =
    useCurriculumOptions();
  const { data: courses = [], isLoading: coursesLoading } = useCourseOptions(
    selectedCurriculumId,
    form.watch("semester")
  );

  const { data: faculty = [], isLoading: facultyLoading } = useFacultyOptions();
  
  // Get the institute ID from selected curriculum
  const selectedCurriculum = curriculums.find(c => c.value === form.watch("curriculumId"));
  const curriculumInstituteId = selectedCurriculum?.instituteId;
  
  // Filter rooms by curriculum's institute
  const { data: rooms = [], isLoading: roomsLoading } = useRoomOptions(curriculumInstituteId);
  const { data: sections = [], isLoading: sectionsLoading } = useSectionOptions(
    form.watch("academicYear"),
    form.watch("semester"),
    form.watch("curriculumId")
  );
  const { data: academicYears = [], isLoading: academicYearsLoading } =
    useAcademicYears();
  const { data: institutes = [], isLoading: institutesLoading } =
    useInstituteOptions();
  
  // State for subjects of selected course
  const [courseSubjects, setCourseSubjects] = useState<SearchableSelectOption[]>([]);
  const [subjectsLoading, setSubjectsLoading] = useState(false);

  // Debug logging for faculty
  useEffect(() => {
    if (faculty) {
    }
    if (facultyLoading) {
    }
  }, [faculty, facultyLoading]);

  // Debug logging for sections
  useEffect(() => {
    if (sections) {
    }
    if (sectionsLoading) {
    }
  }, [sections, sectionsLoading]);
  
  // Fetch subjects when course is selected
  useEffect(() => {
    const selectedCourseId = form.watch("courseId");
    if (selectedCourseId) {
      setSubjectsLoading(true);
      // Fetch course details with subjects
      api.get(`/courses/${selectedCourseId}`)
        .then((response) => {
          const courseData = response.data?.data || response.data;
          if (courseData?.subjects && Array.isArray(courseData.subjects)) {
            const subjectOptions = courseData.subjects.map((subject: any) => ({
              value: subject.id,
              label: `${subject.code || ''} - ${subject.name || 'Unknown Subject'} (${subject.units || 0} units)`,
              units: subject.units || 0,
              lec: subject.lec || 0,
              lab: subject.lab || 0,
              prep: subject.prep || 0,
            }));
            setCourseSubjects(subjectOptions);
            
            // If only one subject, auto-select it
            if (subjectOptions.length === 1) {
              form.setValue("subjectId", subjectOptions[0].value);
            }
          } else {
            setCourseSubjects([]);
          }
        })
        .catch((error) => {
          console.error("Failed to fetch course subjects:", error);
          setCourseSubjects([]);
        })
        .finally(() => {
          setSubjectsLoading(false);
        });
    } else {
      setCourseSubjects([]);
      form.setValue("subjectId", "");
    }
  }, [form.watch("courseId")]);

  // Check for no sections when all three fields are selected
  const watchedCurriculumId = form.watch("curriculumId");
  const watchedAcademicYear = form.watch("academicYear");
  const watchedSemester = form.watch("semester");

  useEffect(() => {
    // Only show the dialog once per combination
    if (
      watchedCurriculumId &&
      watchedAcademicYear &&
      watchedSemester &&
      !sectionsLoading &&
      sections.length === 0 &&
      !hasShownNoSectionsDialog
    ) {
      setShowNoSectionsDialog(true);
      setHasShownNoSectionsDialog(true);
    }
    // Reset the flag when any of the fields change
    if (!watchedCurriculumId || !watchedAcademicYear || !watchedSemester) {
      setHasShownNoSectionsDialog(false);
    }
  }, [
    watchedCurriculumId,
    watchedAcademicYear,
    watchedSemester,
    sections,
    sectionsLoading,
    hasShownNoSectionsDialog,
  ]);

  // Watch curriculum and semester changes
  useEffect(() => {
    const subscription = form.watch((value, { name }) => {
      if (name === "curriculumId" && value.curriculumId) {
        setSelectedCurriculumId(value.curriculumId);
        form.setValue("courseId", ""); // Reset course when curriculum changes
        form.setValue("roomId", ""); // Reset room when curriculum changes (institute filter changes)
      }
      if (name === "semester") {
        form.setValue("courseId", ""); // Reset course when semester changes
      }
      if (name === "courseId" && value.courseId) {
        // Clear subject when course changes
        form.setValue("subjectId", "");
      }
      if (name === "subjectId" && value.subjectId) {
        // Auto-populate units, lec, lab, prep when subject is selected
        const selectedSubject = courseSubjects.find((s) => s.value === value.subjectId);
        if (selectedSubject) {
          if (selectedSubject.units !== undefined)
            form.setValue("units", selectedSubject.units);
          if (selectedSubject.lec !== undefined)
            form.setValue("lec", selectedSubject.lec);
          if (selectedSubject.lab !== undefined)
            form.setValue("lab", selectedSubject.lab);
          if (selectedSubject.prep !== undefined)
            form.setValue("prep", selectedSubject.prep);
        }
      }
    });
    return () => subscription.unsubscribe();
  }, [form, courses, courseSubjects]);

  // Reset form when dialog closes
  useEffect(() => {
    if (!open) {
      form.reset();
      setSelectedCurriculumId("");
      setSubmitStatus({ type: null, message: "" });
      setIsSubmitting(false);
      setHasShownNoSectionsDialog(false);
      setShowNoSectionsDialog(false);
    } else if (defaultValues?.curriculumId) {
      // Set the selected curriculum ID when dialog opens with default values
      setSelectedCurriculumId(defaultValues.curriculumId);
    }
  }, [open, form, defaultValues]);

  // Update form when prefilled data changes (from calendar click)
  useEffect(() => {
    if (open && defaultValues?.timeFrom) {

      // Set the day
      if (defaultValues.day) {
        form.setValue("day", defaultValues.day.toUpperCase());
      }

      // Find the matching TIME_SLOTS entry for timeFrom
      const fromSlot =
        TIME_SLOTS.find((slot) => {
          const { timeFrom } = parseTimeSlot(slot);
          return timeFrom === defaultValues.timeFrom;
        }) || "08:00 - 08:30 AM";

      // If timeTo is provided, find its matching slot; otherwise use fromSlot
      let toSlot = fromSlot; // Default to same as fromSlot
      if (defaultValues.timeTo) {
        const foundToSlot = TIME_SLOTS.find((slot) => {
          const { timeFrom } = parseTimeSlot(slot);
          return timeFrom === defaultValues.timeTo;
        });
        if (foundToSlot) {
          toSlot = foundToSlot;
        }
      }


      form.setValue("timeSlotFrom", fromSlot);
      form.setValue("timeSlotTo", toSlot);
    }
  }, [open, defaultValues, form]);

  // Handle overload confirmation
  const handleOverloadConfirm = async () => {
    setShowOverloadDialog(false);
    if (!pendingScheduleData) return;

    setIsSubmitting(true);
    try {
      await onAdd(pendingScheduleData);
      setSubmitStatus({
        type: "success",
        message: "Schedule created successfully (tagged as overload)",
      });
      form.reset();
      setTimeout(() => {
        onOpenChange(false);
        setSubmitStatus({ type: null, message: "" });
      }, 1500);
    } catch (error: any) {
      console.error("Failed to create schedule:", error);
      setSubmitStatus({
        type: "error",
        message: error.message || "Failed to create schedule",
      });
    } finally {
      setIsSubmitting(false);
      setPendingScheduleData(null);
    }
  };

  // Handle form submission
  async function onSubmit(values: FormValues) {
    setSubmitStatus({ type: null, message: "" });
    setIsSubmitting(true);

    try {
      // Parse the time slots to get the actual times
      const { timeFrom: startTime } = parseTimeSlot(values.timeSlotFrom);
      const { timeTo: endTime } = parseTimeSlot(values.timeSlotTo);

      // Clean up optional fields - convert empty strings to undefined
      const cleanedValues = {
        ...values,
        timeFrom: startTime,
        timeTo: endTime,
        facultyId: values.facultyId === "" ? undefined : values.facultyId,
        sectionId: values.sectionId === "" ? undefined : values.sectionId,
        roomId: values.roomId === "" ? undefined : values.roomId,
      };


      // Find the names for display
      const selectedFaculty = faculty.find(
        (f) => f.value === cleanedValues.facultyId
      );
      const selectedRoom = rooms.find((r) => r.value === cleanedValues.roomId);
      const selectedCourse = courses.find(
        (c) => c.value === cleanedValues.courseId
      );

      const selectedSubject = courseSubjects.find((s) => s.value === cleanedValues.subjectId);

      const scheduleData: CreateScheduleRequest = {
        ...cleanedValues,
        // Ensure enum fields are properly formatted
        day: cleanedValues.day?.toString().toUpperCase(),
        modality: cleanedValues.modality?.toString().toUpperCase(),
        semester: cleanedValues.semester?.toString().toUpperCase(),
        setType: cleanedValues.setType?.toString().toUpperCase(),
        scheduleStatus: cleanedValues.scheduleStatus?.toString().toUpperCase(),
        // Entity names - extract the actual name without the load info
        facultyName: selectedFaculty?.label?.split(" (")[0] || "",
        roomName: selectedRoom?.label || "",
        courseName: selectedCourse?.label || "",
        // Subject details - use values from selected subject if available
        units: selectedSubject?.units || cleanedValues.units || 0,
        lec: selectedSubject?.lec || cleanedValues.lec || 0,
        lab: selectedSubject?.lab || cleanedValues.lab || 0,
        prep: selectedSubject?.prep || cleanedValues.prep || 0,
        // Time slot display fields
        timeSlotFrom: cleanedValues.timeFrom
          ? convertTo12Hour(cleanedValues.timeFrom)
          : undefined,
        timeSlotTo: cleanedValues.timeTo
          ? convertTo12Hour(cleanedValues.timeTo)
          : undefined,
        // Set assignedTo based on room's institute or default
        assignedTo: selectedRoom?.institutePrimaryShortName || "FACULTY",
      };

      // Check for faculty overload if faculty is selected
      if (scheduleData.facultyId && scheduleData.units) {
        try {
          console.log("Checking for overload:", { 
            facultyId: scheduleData.facultyId, 
            units: scheduleData.units,
            currentLoad: selectedFaculty?.currentLoadUnits,
            maxLoad: selectedFaculty?.maxRegularUnits
          });
          
          const checkResponse = await api.post("/schedule/check-overload", {
            facultyId: scheduleData.facultyId,
            units: scheduleData.units,
          });

          console.log("Overload check response:", checkResponse.data);

          if (checkResponse.data?.data === true) {
            // Will cause overload - show confirmation dialog
            console.log("Schedule will cause overload - showing confirmation dialog");
            setPendingScheduleData(scheduleData);
            setOverloadInfo({
              facultyName: selectedFaculty?.label?.split(" (")[0] || "Faculty",
              currentLoad: selectedFaculty?.currentLoadUnits || 0,
              maxLoad: selectedFaculty?.maxRegularUnits || 24,
              additionalUnits: scheduleData.units,
            });
            setShowOverloadDialog(true);
            setIsSubmitting(false);
            return; // Don't proceed with submission yet
          } else {
            console.log("No overload detected - proceeding with normal save");
          }
        } catch (error) {
          console.error("Failed to check overload:", error);
          // Continue with submission if check fails
          console.log("Overload check failed - proceeding anyway");
        }
      }

      const validDays = [
        "MONDAY",
        "TUESDAY",
        "WEDNESDAY",
        "THURSDAY",
        "FRIDAY",
        "SATURDAY",
        "SUNDAY",
      ];
      const validModalities = [
        "MODULAR",
        "ONLINE",
        "FACE_TO_FACE",
        "BLENDED_FLEXIBLE",
        "HYBRID",
      ];
      const validSemesters = ["FIRST_SEMESTER", "SECOND_SEMESTER", "SUMMER"];
      const validSetTypes = ["NA", "SET_A", "SET_B"];
      const validStatuses = [
        "CREATED",
        "CANCELLED",
        "FORWARDED",
        "DISSOLVED",
        "FINAL",
      ];

      // Check for invalid enum values
      if (!validDays.includes(scheduleData.day)) {
        throw new Error(
          `Invalid day value: "${
            scheduleData.day
          }". Must be one of: ${validDays.join(", ")}`
        );
      }
      if (!validModalities.includes(scheduleData.modality)) {
        throw new Error(
          `Invalid modality value: "${
            scheduleData.modality
          }". Must be one of: ${validModalities.join(", ")}`
        );
      }
      if (!validSemesters.includes(scheduleData.semester)) {
        throw new Error(
          `Invalid semester value: "${
            scheduleData.semester
          }". Must be one of: ${validSemesters.join(", ")}`
        );
      }


      // Call the parent's onAdd function
      if (onAdd) {
        await onAdd(scheduleData);
      }
      setSubmitStatus({
        type: "success",
        message: "Schedule created successfully!",
      });

      // Close dialog after a short delay to show success message
      setTimeout(() => {
        onOpenChange(false);
      }, 1500);
    } catch (error) {
      const errorMessage = error.message || "Failed to create schedule";

      setSubmitStatus({
        type: "error",
        message: errorMessage,
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  // Convert options for autocomplete
  const curriculumOptions: AutocompleteOption[] = curriculums.map((c) => ({
    value: c.value,
    label: c.label,
    description: c.effectivity,
    badge: c.programShortName,
  }));

  const academicYearOptions = academicYears.map((year) => ({
    value: year.toString(),
    label: year.toString(),
  }));

  const courseOptions: SearchableSelectOption[] = courses.map((c) => ({
    value: c.value,
    label: c.label,
    description: c.code,
    badge: c.units ? `${c.units} units` : undefined,
  }));

  const facultyOptions: SearchableSelectOption[] = faculty.map((f) => ({
    value: f.value,
    label: f.label,
    badge: f.accountType ? (FacultyTypeLabels[f.accountType] || f.accountType) : undefined,
  }));

  const roomOptions: SearchableSelectOption[] = rooms.map((r) => ({
    value: r.value,
    label: r.label,
    description: r.capacity ? `Capacity: ${r.capacity}` : undefined,
  }));

  return (
    <>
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
                <div
                  className={`flex items-center gap-2 p-4 rounded-md ${
                    submitStatus.type === "success"
                      ? "bg-green-50 text-green-800 border border-green-200"
                      : "bg-red-50 text-red-800 border border-red-200"
                  }`}
                >
                  {submitStatus.type === "success" ? (
                    <CheckCircle className="h-5 w-5" />
                  ) : (
                    <AlertCircle className="h-5 w-5" />
                  )}
                  <span className="font-medium">{submitStatus.message}</span>
                </div>
              )}

              {/* Academic Information */}
              <div className="space-y-4">
                <h3 className="text-sm font-medium">Academic Information</h3>

                {/* Curriculum - First Row */}
                <FormField
                  control={form.control}
                  name="curriculumId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Curriculum *</FormLabel>
                      <FormControl>
                        <SearchableSelect
                          options={curriculumOptions}
                          value={field.value}
                          onValueChange={field.onChange}
                          placeholder={
                            curriculumsLoading
                              ? "Loading..."
                              : "Select curriculum"
                          }
                          disabled={curriculumsLoading}
                        />
                      </FormControl>
                      <FormDescription>
                        Optional: Filter courses by program
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Academic Year and Semester - Second Row */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="academicYear"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Academic Year *</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="e.g. 2024-2025" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="placeholder-year" disabled>
                              e.g. 2024-2025
                            </SelectItem>
                            {academicYearOptions.map((option) => (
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
                    name="semester"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Semester *</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="e.g. First Semester" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="placeholder-semester" disabled>
                              e.g. First Semester
                            </SelectItem>
                            {semesterOptions.map((option) => (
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

              {/* Course Selection */}
              <div className="space-y-4">
                <FormField
                  control={form.control}
                  name="courseId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Course *</FormLabel>
                      <FormControl>
                        <SearchableSelect
                          options={courseOptions}
                          value={field.value}
                          onValueChange={field.onChange}
                          placeholder={
                            coursesLoading
                              ? "Loading courses..."
                              : "Select course..."
                          }
                          disabled={coursesLoading}
                        />
                      </FormControl>
                      <FormDescription>
                        {!selectedCurriculumId
                          ? "Showing all courses. Select a curriculum to filter by program."
                          : `Showing courses for selected curriculum${
                              form.watch("semester") ? " and semester" : ""
                            }`}
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                {/* Subject Selection */}
                <FormField
                  control={form.control}
                  name="subjectId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Subject *</FormLabel>
                      <FormControl>
                        <SearchableSelect
                          options={courseSubjects}
                          value={field.value}
                          onValueChange={field.onChange}
                          placeholder={
                            subjectsLoading
                              ? "Loading subjects..."
                              : courseSubjects.length === 0
                              ? "Select a course first..."
                              : "Select subject..."
                          }
                          disabled={subjectsLoading || !form.watch("courseId") || courseSubjects.length === 0}
                        />
                      </FormControl>
                      <FormDescription>
                        {form.watch("courseId") && courseSubjects.length > 0
                          ? `${courseSubjects.length} subject${courseSubjects.length > 1 ? 's' : ''} available for this course`
                          : "Select a course to see available subjects"}
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Show Schedule Details - always show some fields, conditionally show others */}
              <Separator />

              {/* Time Slot Preview - Show when prefilled from calendar */}
              {defaultValues?.timeFrom && defaultValues?.timeTo && (
                <>
                  <div className="flex items-center gap-4 p-4 bg-muted/50 rounded-lg">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">{form.watch("day")}</span>
                    </div>
                    <Separator orientation="vertical" className="h-4" />
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">
                        {form.watch("timeSlotFrom")} -{" "}
                        {form.watch("timeSlotTo")}
                      </span>
                    </div>
                  </div>
                  <Separator />
                </>
              )}

              {/* Schedule Details */}
              <div className="space-y-4">
                <h3 className="text-sm font-medium">Schedule Details</h3>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="facultyId"
                    render={({ field }) => {
                      // Check if selected faculty is at capacity or overloaded
                      const selectedFaculty = faculty.find(f => f.value === field.value);
                      const isAtCapacity = selectedFaculty && 
                        selectedFaculty.currentLoadUnits >= selectedFaculty.maxRegularUnits;
                      const isOverloaded = selectedFaculty?.isOverloaded;
                      
                      return (
                        <FormItem>
                          <FormLabel>Faculty *</FormLabel>
                          <FormControl>
                            <SearchableSelect
                              options={facultyOptions}
                              value={field.value}
                              onValueChange={field.onChange}
                              placeholder={
                                facultyLoading
                                  ? "Loading faculty..."
                                  : "Select faculty member..."
                              }
                              disabled={facultyLoading || !!defaultValues?.facultyId}
                            />
                          </FormControl>
                          <FormMessage />
                          {field.value && (isAtCapacity || isOverloaded) && (
                            <div className="mt-2">
                              <Badge 
                                variant={isOverloaded ? "destructive" : "warning"}
                                className="flex items-center gap-1"
                              >
                                <AlertTriangle className="h-3 w-3" />
                                Schedule Overload Warning
                              </Badge>
                              <p className="text-xs text-muted-foreground mt-1">
                                {isOverloaded 
                                  ? `Faculty is already overloaded by ${selectedFaculty.overloadUnits} units.`
                                  : `Faculty is at maximum capacity (${selectedFaculty.maxRegularUnits} units).`}
                                {' '}This schedule will be tagged as <strong className="text-red-600 dark:text-red-500">OVERLOAD SCHEDULE</strong>.
                              </p>
                            </div>
                          )}
                        </FormItem>
                      );
                    }}
                  />

                  <FormField
                    control={form.control}
                    name="sectionId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Section *</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}
                          disabled={sectionsLoading || !form.watch("academicYear") || !form.watch("semester") || !form.watch("curriculumId")}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue
                                placeholder={
                                  !form.watch("academicYear") || !form.watch("semester") || !form.watch("curriculumId")
                                    ? "Select curriculum, academic year, and semester first"
                                    : sectionsLoading
                                    ? "Loading sections..."
                                    : sections && sections.length === 0
                                    ? "No sections available"
                                    : "Select a section"
                                }
                              >
                                {field.value && sections && (
                                  <span>
                                    {sections.find(s => s.value === field.value)?.label || field.value}
                                  </span>
                                )}
                              </SelectValue>
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {sections && sections.length > 0 ? (
                              sections.map((section) => (
                                <SelectItem
                                  key={section.value}
                                  value={section.value}
                                  className="cursor-pointer"
                                >
                                  <TooltipProvider>
                                    <Tooltip>
                                      <TooltipTrigger asChild>
                                        <div className="flex items-center justify-between w-full">
                                          <div className="flex items-center gap-2">
                                            <span className="font-medium">
                                              {section.label}
                                            </span>
                                            {section.yearLevel && (
                                              <Badge variant="outline" className="text-xs">
                                                {YearLevelLabels[section.yearLevel] || section.yearLevel}
                                              </Badge>
                                            )}
                                          </div>
                                          {section.scheduleCount !== undefined && section.scheduleCount > 0 && (
                                            <Badge variant="secondary" className="text-xs">
                                              {section.scheduleCount}
                                            </Badge>
                                          )}
                                        </div>
                                      </TooltipTrigger>
                                      <TooltipContent side="right" className="max-w-xs">
                                        <div className="space-y-2">
                                          <div className="font-semibold">{section.label}</div>
                                          {(section.room || section.faculty || section.course) && (
                                            <div className="space-y-1 text-xs">
                                              {section.room && (
                                                <div className="flex items-center gap-1">
                                                  <MapPin className="h-3 w-3" />
                                                  <span>Room: {section.room.roomNumber || "Not assigned"}</span>
                                                </div>
                                              )}
                                              {section.faculty && (
                                                <div className="flex items-center gap-1">
                                                  <User className="h-3 w-3" />
                                                  <span>Faculty: {section.faculty.name || "Not assigned"}</span>
                                                </div>
                                              )}
                                              {section.course && (
                                                <div className="flex items-center gap-1">
                                                  <BookOpen className="h-3 w-3" />
                                                  <span>Course: {section.course.code || section.course.name || "Not assigned"}</span>
                                                </div>
                                              )}
                                            </div>
                                          )}
                                          {section.scheduleCount !== undefined && (
                                            <div className="text-xs text-muted-foreground">
                                              {section.scheduleCount} {section.scheduleCount === 1 ? "schedule" : "schedules"} assigned
                                            </div>
                                          )}
                                        </div>
                                      </TooltipContent>
                                    </Tooltip>
                                  </TooltipProvider>
                                </SelectItem>
                              ))
                            ) : (
                              <SelectItem
                                key="no-sections"
                                value="no-sections"
                                disabled
                              >
                                {sectionsLoading
                                  ? "Loading..."
                                  : "No sections found"}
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
                        <FormLabel>Day *</FormLabel>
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
                    name="setType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Set *</FormLabel>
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

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="timeSlotFrom"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Time From *</FormLabel>
                        <Select
                          onValueChange={(value) => {
                            field.onChange(value);
                            // Auto-adjust timeSlotTo if needed
                            const fromIndex = TIME_SLOTS.indexOf(value);
                            const toValue = form.getValues("timeSlotTo");
                            const toIndex = TIME_SLOTS.indexOf(toValue);
                            if (
                              toIndex <= fromIndex &&
                              fromIndex < TIME_SLOTS.length - 1
                            ) {
                              form.setValue(
                                "timeSlotTo",
                                TIME_SLOTS[fromIndex + 1]
                              );
                            }
                          }}
                          value={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select start time" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {TIME_SLOTS.slice(0, -1).map((slot) => (
                              <SelectItem key={slot} value={slot}>
                                {slot}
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
                    name="timeSlotTo"
                    render={({ field }) => {
                      const timeSlotFrom = form.watch("timeSlotFrom");
                      const fromIndex = TIME_SLOTS.indexOf(timeSlotFrom);
                      const availableSlots =
                        fromIndex >= 0
                          ? TIME_SLOTS.slice(fromIndex + 1)
                          : TIME_SLOTS;

                      return (
                        <FormItem>
                          <FormLabel>Time To *</FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            value={field.value}
                            disabled={!timeSlotFrom}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue
                                  placeholder={
                                    timeSlotFrom
                                      ? "Select end time"
                                      : "Select start time first"
                                  }
                                />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {availableSlots.map((slot) => (
                                <SelectItem key={slot} value={slot}>
                                  {slot}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      );
                    }}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="roomId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Room</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}
                          disabled={roomsLoading || !form.watch("curriculumId")}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue 
                                placeholder={
                                  !form.watch("curriculumId")
                                    ? "Select curriculum first"
                                    : roomsLoading
                                    ? "Loading rooms..."
                                    : rooms.length === 0
                                    ? "No rooms available for this institute"
                                    : "Select room"
                                }
                              />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {rooms.length > 0 ? (
                              rooms.map((room) => (
                                <SelectItem key={room.value} value={room.value}>
                                  {room.label}
                                  {room.capacity && ` (Capacity: ${room.capacity})`}
                                </SelectItem>
                              ))
                            ) : (
                              <SelectItem value="no-rooms" disabled>
                                {!form.watch("curriculumId")
                                  ? "Select curriculum first"
                                  : "No rooms available"}
                              </SelectItem>
                            )}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                        {form.watch("curriculumId") && curriculumInstituteId && (
                          <FormDescription>
                            Showing rooms for {selectedCurriculum?.instituteName || "selected institute"}
                          </FormDescription>
                        )}
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="modality"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Modality *</FormLabel>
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

              {/* Form Validation Errors Debug */}
              {Object.keys(form.formState.errors).length > 0 && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-md">
                  <h4 className="text-sm font-medium text-red-800 mb-2">
                    Form Validation Errors:
                  </h4>
                  <ul className="text-sm text-red-700 space-y-1">
                    {Object.entries(form.formState.errors).map(
                      ([field, error]) => (
                        <li key={field}>
                          <strong>{field}:</strong> {error?.message}
                        </li>
                      )
                    )}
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
                  disabled={
                    isLoading || isSubmitting || !form.formState.isValid
                  }
                >
                  {(isLoading || isSubmitting) && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  {isSubmitting ? "Creating..." : "Add Schedule"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={showNoSectionsDialog}
        onOpenChange={setShowNoSectionsDialog}
      >
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-yellow-600" />
              No Sections Found
            </DialogTitle>
            <DialogDescription className="pt-2">
              No sections are available for the selected criteria. A section is
              required to create a schedule.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="rounded-lg bg-muted p-4">
              <p className="text-sm text-muted-foreground mb-2">
                Selected criteria:
              </p>
              <ul className="text-sm space-y-1">
                <li>
                  <strong>Curriculum:</strong>{" "}
                  {curriculums.find(
                    (c) => c.value === form.watch("curriculumId")
                  )?.label || "Not selected"}
                </li>
                <li>
                  <strong>Academic Year:</strong>{" "}
                  {form.watch("academicYear") || "Not selected"}
                </li>
                <li>
                  <strong>Semester:</strong>{" "}
                  {semesterOptions.find(
                    (s) => s.value === form.watch("semester")
                  )?.label || "Not selected"}
                </li>
              </ul>
            </div>

            <div className="rounded-lg bg-yellow-50 border border-yellow-200 p-4">
              <p className="text-sm text-yellow-800">
                <strong>Note:</strong> You need to create a section first before
                you can add a schedule.
              </p>
            </div>
          </div>

          <DialogFooter className="flex gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => setShowNoSectionsDialog(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                // Navigate to sections page with pre-filled parameters
                const params = new URLSearchParams({
                  curriculumId: form.watch("curriculumId") || "",
                  academicYear: form.watch("academicYear") || "",
                  semester: form.watch("semester") || "",
                });
                router.push(`/dashboard/sections?${params.toString()}`);
                onOpenChange(false); // Close the main dialog
              }}
            >
              <Plus className="mr-2 h-4 w-4" />
              Create Section
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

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
