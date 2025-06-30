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

// Define the form schema
const formSchema = z.object({
  id: z.string(),
  curriculumId: z.string().min(1, "Curriculum is required"),
  academicYear: z.string().min(1, "Academic year is required"),
  semester: z.string().min(1, "Semester is required"),
  courseId: z.string().min(1, "Course is required"),
  code: z.string().min(1, "Code is required"),
  assignedTo: z.string().min(1, "Assigned to is required"),
  facultyId: z.string().optional(),
  sectionId: z.string().optional(),
  day: z.string().min(1, "Day is required"),
  timeFrom: z.string().min(1, "Start time is required"),
  timeTo: z.string().min(1, "End time is required"),
  modality: z.string().min(1, "Modality is required"),
  setType: z.string().min(1, "Set type is required"),
  roomId: z.string().optional(),
  units: z.coerce.number().optional(),
  lec: z.coerce.number().optional(),
  lab: z.coerce.number().optional(),
  prep: z.coerce.number().optional(),
  studentGroup: z.string().optional(),
  deliveryMode: z.string().optional(),
  tag: z.string().optional(),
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
  
  // Fetch data for dropdowns
  const { data: curriculums = [], isLoading: curriculumsLoading } = useCurriculums();
  const { data: courses = [], isLoading: coursesLoading } = useCourses(selectedCurriculumId);
  const { data: faculty = [], isLoading: facultyLoading } = useFaculty();
  const { data: rooms = [], isLoading: roomsLoading } = useRooms();
  const { data: sections = [], isLoading: sectionsLoading } = useSections();

  // Initialize the form
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      id: "",
      curriculumId: "",
      academicYear: "",
      semester: "",
      courseId: "",
      code: "",
      assignedTo: "",
      facultyId: "",
      sectionId: "",
      day: "",
      timeFrom: "",
      timeTo: "",
      modality: "",
      setType: "",
      roomId: "",
      units: 0,
      lec: 0,
      lab: 0,
      prep: 0,
      studentGroup: "",
      deliveryMode: "",
      tag: "",
      scheduleStatus: "",
    },
  });

  // Update form when schedule changes
  useEffect(() => {
    if (schedule && open) {
      form.reset({
        id: schedule.id,
        curriculumId: schedule.curriculumId,
        academicYear: schedule.academicYear,
        semester: schedule.semester,
        courseId: schedule.courseId,
        code: schedule.code,
        assignedTo: schedule.assignedTo,
        facultyId: schedule.facultyId || "",
        sectionId: schedule.sectionId || "",
        day: schedule.day,
        timeFrom: schedule.timeFrom,
        timeTo: schedule.timeTo,
        modality: schedule.modality,
        setType: schedule.setType,
        roomId: schedule.roomId || "",
        units: schedule.units || 0,
        lec: schedule.lec || 0,
        lab: schedule.lab || 0,
        prep: schedule.prep || 0,
        studentGroup: schedule.studentGroup || "",
        deliveryMode: schedule.deliveryMode || "",
        tag: schedule.tag || "",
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
    description: c.yearLevel,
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
                      <FormControl>
                        <Input placeholder="2024" {...field} />
                      </FormControl>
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

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="code"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Code</FormLabel>
                      <FormControl>
                        <Input placeholder="CS101" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="assignedTo"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Assigned To (Institute)</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter institute code" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-4 gap-4">
                <FormField
                  control={form.control}
                  name="units"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Units</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="lec"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Lec</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="lab"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Lab</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="prep"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Prep</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} />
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
                      <FormLabel>Start Time</FormLabel>
                      <FormControl>
                        <Input type="time" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="timeTo"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>End Time</FormLabel>
                      <FormControl>
                        <Input type="time" {...field} />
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
            </div>

            <Separator />

            {/* Additional Information */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium">Additional Information</h3>

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="studentGroup"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Student Group</FormLabel>
                      <FormControl>
                        <Input placeholder="Group A" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="deliveryMode"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Delivery Mode</FormLabel>
                      <FormControl>
                        <Input placeholder="Synchronous" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="tag"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tag</FormLabel>
                    <FormControl>
                      <Input placeholder="Optional tag" {...field} />
                    </FormControl>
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