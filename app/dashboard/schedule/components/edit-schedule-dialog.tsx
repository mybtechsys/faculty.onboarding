"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useEffect, useState } from "react";
import { Loader2, CheckCircle, AlertCircle, Trash2, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import type { ScheduleData, UpdateScheduleRequest } from "../data/schema";
import { useSchedule } from "../hooks/use-schedules";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, User, BookOpen } from "lucide-react";
import { YearLevelLabels } from "@/lib/constants/enums";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { SearchableSelect, SearchableSelectOption } from "@/components/ui/searchable-select";
import { Autocomplete, AutocompleteOption } from "@/components/ui/autocomplete";
import { Separator } from "@/components/ui/separator";
import { 
  modalityOptions, 
  semesterOptions, 
  dayOfWeekOptions, 
  setTypeOptions,
  scheduleStatusOptions 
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
import { TIME_SLOTS, parseTimeSlot, convertTo12Hour, createTimeSlot } from "@/lib/constants/time-slots";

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
  id: z.string(),
  curriculumId: z.string().min(1, "Curriculum is required"),
  academicYear: z.string().min(1, "Academic year is required"),
  semester: z.string().min(1, "Semester is required"),
  courseId: z.string().min(1, "Course is required"),
  facultyId: z.string().min(1, "Faculty is required"),
  sectionId: z.string().optional(),
  day: z.string().min(1, "Day is required"),
  timeSlotFrom: z.string().min(1, "Time slot from is required"),
  timeSlotTo: z.string().min(1, "Time slot to is required"),
  modality: z.string().min(1, "Modality is required"),
  setType: z.string().min(1, "Set type is required"),
  roomId: z.string().min(1, "Room is required"),
  scheduleStatus: z.string().min(1, "Schedule status is required"),
  units: z.coerce.number().optional(),
  lec: z.coerce.number().optional(),
  lab: z.coerce.number().optional(),
  prep: z.coerce.number().optional(),
}).refine((data) => {
  // Ensure end slot is after start slot
  if (data.timeSlotFrom && data.timeSlotTo) {
    const fromIndex = TIME_SLOTS.indexOf(data.timeSlotFrom);
    const toIndex = TIME_SLOTS.indexOf(data.timeSlotTo);
    return toIndex > fromIndex;
  }
  return true;
}, {
  message: "Time slot to must be after time slot from",
  path: ["timeSlotTo"],
});

type FormValues = z.infer<typeof formSchema>;

interface EditScheduleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  scheduleId: string | null;
  onUpdate: (schedule: UpdateScheduleRequest) => void;
  onDelete?: (id: string) => void;
  isLoading?: boolean;
}

export function EditScheduleDialog({
  open,
  onOpenChange,
  scheduleId,
  onUpdate,
  onDelete,
  isLoading = false,
}: EditScheduleDialogProps) {
  const [selectedCurriculumId, setSelectedCurriculumId] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<{
    type: 'success' | 'error' | null;
    message: string;
  }>({ type: null, message: '' });
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [isInitializing, setIsInitializing] = useState(false);
  
  // Fetch the full schedule data only when dialog is open and scheduleId exists
  const { data: schedule, isLoading: isLoadingSchedule } = useSchedule(
    open && scheduleId ? scheduleId : "",
    { enabled: open && !!scheduleId }
  );
  
  // Initialize the form first
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    mode: "onChange", // Enable real-time validation
    defaultValues: {
      id: "",
      curriculumId: "",
      academicYear: "",
      semester: "",
      courseId: "",
      facultyId: "",
      sectionId: "",
      day: "",
      timeSlotFrom: "08:00 - 08:30 AM",
      timeSlotTo: "08:30 - 09:00 AM",
      modality: "",
      setType: "",
      roomId: "",
      scheduleStatus: "",
      units: undefined,
      lec: undefined,
      lab: undefined,
      prep: undefined,
    },
  });

  // Fetch data for dropdowns
  const { data: curriculums = [], isLoading: curriculumsLoading } = useCurriculumOptions();
  const { data: courses = [], isLoading: coursesLoading } = useCourseOptions(selectedCurriculumId, form.watch("semester"));
  const { data: faculty = [], isLoading: facultyLoading } = useFacultyOptions();
  
  // Get the institute ID from the selected curriculum
  const selectedCurriculum = curriculums.find(c => c.value === selectedCurriculumId);
  const instituteId = selectedCurriculum?.instituteId;
  
  // Filter rooms by institute ID
  const { data: rooms = [], isLoading: roomsLoading } = useRoomOptions(instituteId);
  const { data: sections = [], isLoading: sectionsLoading } = useSectionOptions(
    form.watch("academicYear"),
    form.watch("semester"),
    form.watch("curriculumId")
  );
  const { data: academicYears = [], isLoading: academicYearsLoading } = useAcademicYears();
  const { data: institutes = [], isLoading: institutesLoading } = useInstituteOptions();

  // Update form when schedule changes
  useEffect(() => {
    if (schedule && open && !isInitializing && !isLoadingSchedule) {
      setIsInitializing(true);
      
      // Normalize time format (remove seconds if present)
      const normalizeTime = (time: string) => time.substring(0, 5);
      const scheduleTimeFrom = normalizeTime(schedule.timeFrom);
      const scheduleTimeTo = normalizeTime(schedule.timeTo);
      
      // Find the TIME_SLOT that starts with the schedule's timeFrom
      const fromSlot = TIME_SLOTS.find(slot => {
        const { timeFrom } = parseTimeSlot(slot);
        return timeFrom === scheduleTimeFrom;
      }) || TIME_SLOTS[0];
      
      // Find the TIME_SLOT that ends with the schedule's timeTo
      const toSlot = TIME_SLOTS.find(slot => {
        const { timeTo } = parseTimeSlot(slot);
        return timeTo === scheduleTimeTo;
      }) || TIME_SLOTS[1];
      
      // Fix semester value for edit form
      const fixSemesterValue = (semester: string | undefined) => {
        const validSemesters = ['FIRST_SEMESTER', 'SECOND_SEMESTER', 'SUMMER'];
        if (semester && validSemesters.includes(semester.toUpperCase())) {
          return semester.toUpperCase();
        }
        return 'FIRST_SEMESTER';
      };
      
      // Set the curriculum ID first to trigger course loading
      if (schedule.curriculumId) {
        setSelectedCurriculumId(schedule.curriculumId);
      }
      
      // Function to set form values once options are loaded
      const setFormValues = () => {
        // Check if critical options are loaded
        const curriculumLoaded = !curriculumsLoading && curriculums.length > 0;
        const academicYearsLoaded = !academicYearsLoading && academicYears.length > 0;
        
        // Wait for at least curriculum and academic years to load
        if (!curriculumLoaded || !academicYearsLoaded) {
          // Retry after a short delay
          setTimeout(setFormValues, 50);
          return;
        }
        
        form.reset({
          id: schedule.id || "",
          curriculumId: schedule.curriculumId || "",
          academicYear: schedule.academicYear || new Date().getFullYear().toString(),
          semester: fixSemesterValue(schedule.semester),
          courseId: schedule.courseId || "",
          facultyId: schedule.facultyId || "",
          sectionId: schedule.sectionId || "",
          day: schedule.day || "MONDAY",
          timeSlotFrom: fromSlot,
          timeSlotTo: toSlot,
          modality: schedule.modality || "FACE_TO_FACE",
          setType: schedule.setType || "NA",
          roomId: schedule.roomId || "",
          scheduleStatus: schedule.scheduleStatus || "CREATED",
          units: schedule.units || 0,
          lec: schedule.lec || 0,
          lab: schedule.lab || 0,
          prep: schedule.prep || 0,
        });
        setIsInitializing(false);
      };
      
      // Start the form value setting process
      setFormValues();
    }
  }, [schedule, open, curriculumsLoading, academicYearsLoading, isLoadingSchedule]);

  // Watch curriculum and semester changes
  useEffect(() => {
    const subscription = form.watch((value, { name }) => {
      if (name === "curriculumId" && value.curriculumId) {
        setSelectedCurriculumId(value.curriculumId);
      }
      if (name === "semester") {
        // Don't reset courseId on edit, but trigger course refresh
      }
      if (name === "courseId" && value.courseId) {
        // Auto-populate course units when course is selected
        const selectedCourse = courses.find(c => c.value === value.courseId);
        if (selectedCourse && selectedCourse.units !== undefined) {
          form.setValue("units", selectedCourse.units);
          // Note: lec, lab, prep are not available in CourseOption type
          // They would need to be added to the API response if needed
        }
      }
    });
    return () => subscription.unsubscribe();
  }, [form, courses]);

  // Reset form when dialog closes
  useEffect(() => {
    if (!open) {
      setSubmitStatus({ type: null, message: '' });
      setIsSubmitting(false);
      setDeleteDialogOpen(false);
      setIsInitializing(false);
      setSelectedCurriculumId("");
    }
  }, [open]);

  const handleDeleteClick = () => {
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (scheduleId && onDelete) {
      setDeleteDialogOpen(false);
      // Don't close the edit dialog here - let the parent handle it after delete
      onDelete(scheduleId);
    }
  };

  // Handle form submission
  async function onSubmit(values: FormValues) {
    setSubmitStatus({ type: null, message: '' });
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
      const selectedRoom = rooms.find(
        (r) => r.value === cleanedValues.roomId
      );
      const selectedCourse = courses.find(
        (c) => c.value === cleanedValues.courseId
      );


      const scheduleData: UpdateScheduleRequest = {
        ...cleanedValues,
        // Ensure enum fields are properly formatted
        day: cleanedValues.day?.toString().toUpperCase(),
        modality: cleanedValues.modality?.toString().toUpperCase(),
        semester: cleanedValues.semester?.toString().toUpperCase(),
        setType: cleanedValues.setType?.toString().toUpperCase(),
        scheduleStatus: cleanedValues.scheduleStatus?.toString().toUpperCase(),
        // Set assignedTo based on room's institute or default
        assignedTo: selectedRoom?.institutePrimaryShortName || schedule?.assignedTo || "FACULTY",
        // Entity names - extract the actual name without the load info
        facultyName: selectedFaculty?.label?.split(' (')[0] || "",
        roomName: selectedRoom?.label || "",
        courseName: selectedCourse?.label || "",
        // Course details with fallbacks
        units: selectedCourse?.units || cleanedValues.units || 0,
        lec: cleanedValues.lec || 0,
        lab: cleanedValues.lab || 0,
        prep: cleanedValues.prep || 0,
        // Time slot display fields
        timeSlotFrom: cleanedValues.timeFrom ? convertTo12Hour(cleanedValues.timeFrom) : undefined,
        timeSlotTo: cleanedValues.timeTo ? convertTo12Hour(cleanedValues.timeTo) : undefined,
      };

      // Call the parent's onUpdate function
      await onUpdate(scheduleData);
      setSubmitStatus({ 
        type: 'success', 
        message: 'Schedule updated successfully!' 
      });
      
      // Close dialog after a short delay to show success message
      setTimeout(() => {
        onOpenChange(false);
      }, 1500);
      
    } catch (error) {
      const errorMessage = error.message || "Failed to update schedule";
      
      setSubmitStatus({ 
        type: 'error', 
        message: errorMessage 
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
    badge: c.programName,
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
    badge: f.accountType,
  }));

  const roomOptions: SearchableSelectOption[] = rooms.map((r) => ({
    value: r.value,
    label: r.label,
    description: r.capacity ? `Capacity: ${r.capacity}` : undefined,
    badge: r.institutePrimaryShortName || undefined,
  }));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Schedule</DialogTitle>
          <DialogDescription>
            Update the details for this class schedule.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Loading state while initializing */}
            {(isInitializing || isLoadingSchedule) && (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                <span className="ml-2 text-muted-foreground">
                  {isLoadingSchedule ? "Fetching schedule details..." : "Loading schedule data..."}
                </span>
              </div>
            )}
            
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


            {/* Form fields - hide during initialization */}
            <div className={isInitializing || isLoadingSchedule ? "hidden" : "space-y-6"}>
              {/* Academic Information */}
              <div className="space-y-4">
                <h3 className="text-sm font-medium">Academic Information</h3>
                
                {/* Curriculum - First Row */}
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
                        placeholder={curriculumsLoading ? "Loading..." : "Select curriculum"}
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
                      <FormLabel>Academic Year</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select year" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {academicYears.map((year) => (
                            <SelectItem key={year.toString()} value={year.toString()}>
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
                      <Select onValueChange={field.onChange} value={field.value}>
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

            {/* Course Selection */}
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
                      {!selectedCurriculumId 
                        ? "Showing all courses. Select a curriculum to filter by program."
                        : `Showing courses for selected curriculum${form.watch("semester") ? " and semester" : ""}`}
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <Separator />

            {/* Schedule Details */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium">Schedule Details</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                        <FormLabel>Faculty</FormLabel>
                        <FormControl>
                          <SearchableSelect
                            options={facultyOptions}
                            value={field.value}
                            onValueChange={field.onChange}
                            placeholder={facultyLoading ? "Loading faculty..." : "Select faculty member"}
                            disabled={facultyLoading}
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
                      <FormLabel>Section</FormLabel>
                      <FormControl>
                        <SearchableSelect
                          options={sections.map((section) => ({
                            value: section.value,
                            label: section.label,
                            description: section.yearLevel ? YearLevelLabels[section.yearLevel] || section.yearLevel : undefined,
                            badge: section.scheduleCount !== undefined ? `${section.scheduleCount} schedule${section.scheduleCount === 1 ? '' : 's'}` : undefined,
                          }))}
                          value={field.value}
                          onValueChange={field.onChange}
                          placeholder={sectionsLoading ? "Loading sections..." : "Select section"}
                          disabled={sectionsLoading}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="day"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Day</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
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
                      <Select onValueChange={field.onChange} value={field.value}>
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

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="timeSlotFrom"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Time Slot From</FormLabel>
                      <Select
                        onValueChange={(value) => {
                          field.onChange(value);
                          // Auto-adjust timeSlotTo if needed
                          const fromIndex = TIME_SLOTS.indexOf(value);
                          const toValue = form.getValues("timeSlotTo");
                          const toIndex = TIME_SLOTS.indexOf(toValue);
                          if (toIndex <= fromIndex && fromIndex < TIME_SLOTS.length - 1) {
                            form.setValue("timeSlotTo", TIME_SLOTS[fromIndex + 1]);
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
                    const availableSlots = fromIndex >= 0 ? TIME_SLOTS.slice(fromIndex + 1) : TIME_SLOTS;
                    
                    return (
                      <FormItem>
                        <FormLabel>Time Slot To</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}
                          disabled={!timeSlotFrom}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder={timeSlotFrom ? "Select end time" : "Select start time first"} />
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

                <FormField
                  control={form.control}
                  name="roomId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Room</FormLabel>
                      <FormControl>
                        <SearchableSelect
                          options={roomOptions}
                          value={field.value}
                          onValueChange={field.onChange}
                          placeholder={roomsLoading ? "Loading rooms..." : "Select room"}
                          disabled={roomsLoading}
                        />
                      </FormControl>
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
            </div>
            </div>{/* End of form fields wrapper */}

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

            <DialogFooter className="flex justify-between">
              <div>
                {onDelete && (
                  <Button
                    type="button"
                    variant="destructive"
                    onClick={handleDeleteClick}
                    disabled={isLoading || isSubmitting}
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                  </Button>
                )}
              </div>
              <div className="flex gap-2">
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
                  {isSubmitting ? "Updating..." : "Update Schedule"}
                </Button>
              </div>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the
              schedule for "{schedule?.courseName || 'this course'}".
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete Schedule
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Dialog>
  );
}