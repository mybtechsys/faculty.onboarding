"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import type { ScheduleData, UpdateScheduleRequest } from "../data/schema";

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
import { SearchableSelect, SearchableSelectOption } from "@/components/ui/searchable-select";
import { Separator } from "@/components/ui/separator";
import { 
  modalityOptions, 
  semesterOptions, 
  dayOfWeekOptions, 
  setTypeOptions,
  scheduleStatusOptions 
} from "@/components/mappers/enum-mappers";
import { 
  useCurriculums, 
  useCourses, 
  useFaculty, 
  useRooms, 
  useSections 
} from "../hooks/use-schedule-options";
import { useAcademicYears } from "../hooks/use-academic-years";
import { TIME_OPTIONS } from "@/lib/constants/time-slots";

// Define the form schema
const formSchema = z.object({
  id: z.string(),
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
  scheduleStatus: z.string().min(1, "Schedule status is required"),
});

type FormValues = z.infer<typeof formSchema>;

interface EditScheduleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  schedule: ScheduleData | null;
  onUpdate: (schedule: UpdateScheduleRequest) => void;
  isLoading?: boolean;
}

export function EditScheduleDialog({
  open,
  onOpenChange,
  schedule,
  onUpdate,
  isLoading = false,
}: EditScheduleDialogProps) {
  const [selectedCurriculumId, setSelectedCurriculumId] = useState<string>("");
  
  // Initialize the form first
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      id: "",
      curriculumId: "",
      academicYear: "",
      semester: "",
      courseId: "",
      facultyId: "",
      sectionId: "",
      day: "",
      timeFrom: "",
      timeTo: "",
      modality: "",
      setType: "",
      roomId: "",
      scheduleStatus: "",
    },
  });

  // Fetch data for dropdowns
  const { data: curriculums = [], isLoading: curriculumsLoading } = useCurriculums();
  const { data: courses = [], isLoading: coursesLoading } = useCourses(selectedCurriculumId);
  const { data: faculty = [], isLoading: facultyLoading } = useFaculty();
  const { data: rooms = [], isLoading: roomsLoading } = useRooms();
  const { data: sections = [], isLoading: sectionsLoading } = useSections(
    form.watch("academicYear"),
    form.watch("semester")
  );
  const { data: academicYears = [], isLoading: academicYearsLoading } = useAcademicYears();

  // Update form when schedule changes
  useEffect(() => {
    if (schedule && open) {
      form.reset({
        id: schedule.id,
        curriculumId: schedule.curriculumId,
        academicYear: schedule.academicYear,
        semester: schedule.semester,
        courseId: schedule.courseId,
        facultyId: schedule.facultyId || "",
        sectionId: schedule.sectionId || "",
        day: schedule.day,
        timeFrom: schedule.timeFrom,
        timeTo: schedule.timeTo,
        modality: schedule.modality,
        setType: schedule.setType,
        roomId: schedule.roomId || "",
        scheduleStatus: schedule.scheduleStatus,
      });
      setSelectedCurriculumId(schedule.curriculumId);
    }
  }, [schedule, open, form]);

  // Watch curriculum changes
  useEffect(() => {
    const subscription = form.watch((value, { name }) => {
      if (name === "curriculumId" && value.curriculumId) {
        setSelectedCurriculumId(value.curriculumId);
        // Don't reset courseId on edit
      }
    });
    return () => subscription.unsubscribe();
  }, [form]);

  // Handle form submission
  function onSubmit(values: FormValues) {
    // Find the names for display
    const selectedFaculty = faculty.find(f => f.id === values.facultyId);
    const selectedRoom = rooms.find(r => r.id === values.roomId);
    
    const scheduleData: UpdateScheduleRequest = {
      ...values,
      facultyName: selectedFaculty?.name || "",
      roomName: selectedRoom?.name || "",
    };
    
    onUpdate(scheduleData);
  }

  // Convert options for searchable select
  const curriculumOptions: SearchableSelectOption[] = curriculums.map(c => ({
    value: c.id,
    label: c.name,
    description: c.effectivity,
    badge: c.yearLevel,
  }));

  const courseOptions: SearchableSelectOption[] = courses.map(c => ({
    value: c.id,
    label: c.name,
    description: c.code,
    badge: c.yearLevel,
  }));

  const facultyOptions: SearchableSelectOption[] = faculty.map(f => ({
    value: f.id,
    label: f.name,
    description: f.employeeId,
    badge: f.type,
  }));

  const roomOptions: SearchableSelectOption[] = rooms.map(r => ({
    value: r.id,
    label: r.name,
    description: r.roomNumber,
    badge: r.type,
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
                      <Select onValueChange={field.onChange} value={field.value}>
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
                        placeholder="Select course..."
                        disabled={!selectedCurriculumId || coursesLoading}
                      />
                    </FormControl>
                    <FormDescription>
                      Select curriculum first to load courses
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

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="facultyId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Faculty</FormLabel>
                      <FormControl>
                        <SearchableSelect
                          options={facultyOptions}
                          value={field.value}
                          onValueChange={field.onChange}
                          placeholder="Select faculty..."
                          disabled={facultyLoading}
                        />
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
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select section" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {sections.map((section) => (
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

              <div className="grid grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="timeFrom"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Time From</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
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
                      <Select onValueChange={field.onChange} value={field.value}>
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
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select room" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {rooms.map((room) => (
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