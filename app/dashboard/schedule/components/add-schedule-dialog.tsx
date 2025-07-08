"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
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
  facultyId: z.string().optional(),
  sectionId: z.string().optional(),
  day: z.string().min(1, "Day is required"),
  timeFrom: z.string().min(1, "Start time is required"),
  timeTo: z.string().min(1, "End time is required"),
  modality: z.string().min(1, "Modality is required"),
  setType: z.string().min(1, "Set type is required"),
  roomId: z.string().optional(),
  scheduleStatus: z.string().default("CREATED"),
});

type FormValues = z.infer<typeof formSchema>;

interface AddScheduleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (schedule: CreateScheduleRequest) => void;
  isLoading?: boolean;
}

export function AddScheduleDialog({
  open,
  onOpenChange,
  onAdd,
  isLoading = false,
}: AddScheduleDialogProps) {
  const [selectedCurriculumId, setSelectedCurriculumId] = useState<string>("");

  // Initialize the form first
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      curriculumId: "",
      academicYear: "",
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
    });
    return () => subscription.unsubscribe();
  }, [form]);

  // Reset form when dialog closes
  useEffect(() => {
    if (!open) {
      form.reset();
      setSelectedCurriculumId("");
    }
  }, [open, form]);

  // Handle form submission
  function onSubmit(values: FormValues) {
    // Find the names for display
    const selectedFaculty = (faculty as FacultyData[]).find(
      (f) => f.id === values.facultyId
    );
    const selectedRoom = (rooms as RoomData[]).find(
      (r) => r.id === values.roomId
    );

    const scheduleData: CreateScheduleRequest = {
      ...values,
      facultyName: selectedFaculty?.name || "",
      roomName: selectedRoom?.name || "",
    };

    onAdd(scheduleData);
  }

  // Convert options for searchable select
  const curriculumOptions: SearchableSelectOption[] = (
    curriculums as CurriculumData[]
  ).map((c) => {
    const instituteShort = c.program?.institute?.shortName;
    const programName = c.program?.name;
    const effectivity = c.effectivity;
    
    // Debug logging
    console.log('Curriculum data:', {
      id: c.id,
      name: c.name,
      effectivity,
      program: c.program,
      instituteShort,
      programName
    });
    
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

  // Debug the courses array first
  console.log('Raw courses array:', courses);
  console.log('Courses array length:', courses.length);
  console.log('Courses array type:', typeof courses);
  
  const courseOptions: SearchableSelectOption[] = (
    courses as CourseData[]
  ).map((c) => {
    // Debug logging for courses
    console.log('Processing course:', {
      id: c.id,
      name: c.name,
      code: c.code,
      yearLevel: c.yearLevel,
      semester: c.semester,
      programId: c.programId
    });
    
    return {
      value: c.id,
      label: c.name,
      description: c.code,
      badge: c.yearLevel,
    };
  });
  
  console.log('Final courseOptions:', courseOptions);
  console.log('CourseOptions length:', courseOptions.length);

  // Debug the faculty array first
  console.log('Raw faculty array:', faculty);
  console.log('Faculty array length:', faculty.length);
  console.log('Faculty array type:', typeof faculty);
  
  const facultyOptions: SearchableSelectOption[] = (
    faculty as FacultyData[]
  ).map((f) => {
    // Debug logging for faculty
    console.log('Processing faculty:', {
      id: f.id,
      name: f.name,
      employeeId: f.employeeId,
      type: f.type,
      accountType: f.accountType
    });
    
    return {
      value: f.id,
      label: f.name,
      description: f.employeeId,
      badge: f.type,
    };
  });
  
  console.log('Final facultyOptions:', facultyOptions);
  console.log('FacultyOptions length:', facultyOptions.length);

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
                      {/* Temporary fallback to regular Select for debugging */}
                      <Select onValueChange={field.onChange} value={field.value}>
                        <SelectTrigger>
                          <SelectValue placeholder={coursesLoading ? "Loading courses..." : "Select course..."} />
                        </SelectTrigger>
                        <SelectContent>
                          {courseOptions.map((course) => (
                            <SelectItem key={course.value} value={course.value}>
                              {course.label} {course.description && `(${course.description})`}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </FormControl>
                    <FormDescription>
                      Select semester first to load courses
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Only show Schedule Details if curriculum is selected, semester is selected, and courses are available */}
            {selectedCurriculumId && form.watch("semester") && courses.length > 0 && (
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
                      <FormControl>
                        {/* Temporary fallback to regular Select for debugging */}
                        <Select onValueChange={field.onChange} value={field.value}>
                          <SelectTrigger>
                            <SelectValue placeholder={facultyLoading ? "Loading faculty..." : "Select faculty..."} />
                          </SelectTrigger>
                          <SelectContent>
                            {facultyOptions.map((faculty) => (
                              <SelectItem key={faculty.value} value={faculty.value}>
                                {faculty.label} {faculty.description && `(${faculty.description})`}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </FormControl>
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
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select section" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {(sections as SectionData[]).map((section) => (
                            <SelectItem key={section.id} value={section.id}>
                              {section.name}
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
