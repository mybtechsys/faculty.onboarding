"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useEffect, useState } from "react";
import { Loader2, CheckCircle, AlertCircle, Calendar, Clock } from "lucide-react";
import { toast } from "sonner";
import type { CreateScheduleRequest } from "../data/schema";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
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
import {
  SearchableSelect,
  SearchableSelectOption,
} from "@/components/ui/searchable-select";
import { Separator } from "@/components/ui/separator";
import {
  modalityOptions,
  setTypeOptions,
  scheduleStatusOptions,
  dayOfWeekOptions,
} from "@/components/mappers/enum-mappers";
import {
  useCourseOptions,
  useFacultyOptions,
  useRoomOptions,
  useInstituteOptions,
} from "../hooks/use-dropdown-options";
import { TIME_SLOTS, parseTimeSlot, convertTo12Hour, createTimeSlot } from "@/lib/constants/time-slots";

// Form schema matching AddScheduleDialog (without section since it's pre-filled)
const formSchema = z.object({
  courseId: z.string().min(1, "Course is required"),
  facultyId: z.string().optional().or(z.literal("")),
  day: z.string().min(1, "Day is required"),
  timeSlotFrom: z.string().min(1, "Time slot from is required"),
  timeSlotTo: z.string().min(1, "Time slot to is required"),
  modality: z.string().min(1, "Modality is required"),
  setType: z.string().min(1, "Set type is required"),
  roomId: z.string().optional().or(z.literal("")),
  scheduleStatus: z.string().min(1, "Status is required"),
  assignedTo: z.string().min(1, "Assigned to is required"),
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

interface QuickAddScheduleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd?: (schedule: CreateScheduleRequest) => Promise<void> | void;
  isLoading?: boolean;
  prefilledData: {
    curriculumId: string;
    academicYear: string;
    semester: string;
    sectionId: string;
    day: string;
    timeFrom: string;
    timeTo: string;
  };
}

export function QuickAddScheduleDialog({
  open,
  onOpenChange,
  onAdd,
  isLoading = false,
  prefilledData,
}: QuickAddScheduleDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<{
    type: 'success' | 'error' | null;
    message: string;
  }>({ type: null, message: '' });

  // Initialize the form
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    mode: "onChange",
    defaultValues: {
      courseId: "",
      facultyId: "",
      day: prefilledData.day.toUpperCase() || "MONDAY",
      timeSlotFrom: "08:00 - 08:30 AM",
      timeSlotTo: "08:30 - 09:00 AM",
      modality: "FACE_TO_FACE",
      setType: "NA",
      roomId: "",
      scheduleStatus: "CREATED",
      assignedTo: "",
    },
  });

  // Fetch data for dropdowns
  const { data: courses = [], isLoading: coursesLoading } =
    useCourseOptions(prefilledData.curriculumId, prefilledData.semester);
  const { data: faculty = [], isLoading: facultyLoading } = useFacultyOptions();
  const { data: rooms = [], isLoading: roomsLoading } = useRoomOptions();
  const { data: institutes = [], isLoading: institutesLoading } = useInstituteOptions();


  // Update form when prefilled data changes
  useEffect(() => {
    if (open && prefilledData) {
      form.setValue("day", prefilledData.day.toUpperCase());
      
      // Find the matching TIME_SLOTS entries
      const fromSlot = TIME_SLOTS.find(slot => {
        const { timeFrom } = parseTimeSlot(slot);
        return timeFrom === prefilledData.timeFrom;
      }) || "08:00 - 08:30 AM";
      
      const toSlot = TIME_SLOTS.find(slot => {
        const { timeFrom } = parseTimeSlot(slot);
        return timeFrom === prefilledData.timeTo;
      }) || "08:30 - 09:00 AM";
      
      form.setValue("timeSlotFrom", fromSlot);
      form.setValue("timeSlotTo", toSlot);
    }
  }, [open, prefilledData, form]);

  // Reset form when dialog closes
  useEffect(() => {
    if (!open) {
      form.reset();
      setSubmitStatus({ type: null, message: '' });
      setIsSubmitting(false);
    }
  }, [open, form]);

  // Handle form submission
  async function onSubmit(values: FormValues) {
    setSubmitStatus({ type: null, message: '' });
    setIsSubmitting(true);
    
    try {
      // Parse the time slots to get the actual times
      const { timeFrom: startTime } = parseTimeSlot(values.timeSlotFrom);
      const { timeTo: endTime } = parseTimeSlot(values.timeSlotTo);
      
      // Clean up optional fields
      const cleanedValues = {
        ...values,
        timeFrom: startTime,
        timeTo: endTime,
        facultyId: values.facultyId === "" ? undefined : values.facultyId,
        roomId: values.roomId === "" ? undefined : values.roomId,
      };
      
      // Find the names for display
      const selectedFaculty = faculty.find(f => f.value === cleanedValues.facultyId);
      const selectedRoom = rooms.find(r => r.value === cleanedValues.roomId);
      const selectedCourse = courses.find(c => c.value === cleanedValues.courseId);

      const scheduleData: CreateScheduleRequest = {
        ...cleanedValues,
        // Add prefilled data
        curriculumId: prefilledData.curriculumId,
        academicYear: prefilledData.academicYear,
        semester: prefilledData.semester,
        sectionId: prefilledData.sectionId,
        // Ensure enum fields are properly formatted
        day: cleanedValues.day?.toString().toUpperCase(),
        modality: cleanedValues.modality?.toString().toUpperCase(),
        setType: cleanedValues.setType?.toString().toUpperCase(),
        scheduleStatus: cleanedValues.scheduleStatus?.toString().toUpperCase(),
        // Entity names
        facultyName: selectedFaculty?.label || "",
        roomName: selectedRoom?.label || "",
        courseName: selectedCourse?.label || "",
        // Course details with fallbacks
        units: selectedCourse?.units || 0,
        lec: 0,
        lab: 0,
        prep: 0,
        // Time slot display fields
        timeSlotFrom: cleanedValues.timeFrom ? convertTo12Hour(cleanedValues.timeFrom) : undefined,
        timeSlotTo: cleanedValues.timeTo ? convertTo12Hour(cleanedValues.timeTo) : undefined,
      };

      if (onAdd) {
        await onAdd(scheduleData);
      }
      
      setSubmitStatus({ 
        type: 'success', 
        message: 'Schedule created successfully!' 
      });
      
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
  const courseOptions: SearchableSelectOption[] = courses.map((c) => ({
    value: c.value,
    label: c.label,
    description: c.code,
    badge: c.units ? `${c.units} units` : undefined,
  }));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Quick Add Schedule</DialogTitle>
          <DialogDescription>
            Add a new schedule for {prefilledData.day} {" "}
            {createTimeSlot(prefilledData.timeFrom, prefilledData.timeTo)}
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

            {/* Time slot preview */}
            <div className="flex items-center gap-4 p-4 bg-muted/50 rounded-lg">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">{prefilledData.day}</span>
              </div>
              <Separator orientation="vertical" className="h-4" />
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">
                  {createTimeSlot(prefilledData.timeFrom, prefilledData.timeTo)}
                </span>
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
                            <SelectValue placeholder={facultyLoading ? "Loading faculty..." : "Select faculty"} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {faculty.map((f) => (
                            <SelectItem key={f.value} value={f.value}>
                              {f.label}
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
                        disabled={roomsLoading}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder={roomsLoading ? "Loading rooms..." : "Select room"} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {rooms.map((room) => (
                            <SelectItem key={room.value} value={room.value}>
                              {room.label}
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
                          institutes.map((institute) => (
                            <SelectItem key={institute.value} value={institute.shortName || institute.value}>
                              {institute.label}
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