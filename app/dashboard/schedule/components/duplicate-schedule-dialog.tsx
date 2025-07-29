"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useEffect, useState } from "react";
import { Loader2, CheckCircle, AlertCircle, Copy } from "lucide-react";
import { toast } from "sonner";
import type { CreateScheduleRequest, ScheduleData } from "../data/schema";
import { useSchedule } from "../hooks/use-schedules";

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
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { dayOfWeekOptions } from "@/components/mappers/enum-mappers";
import {
  TIME_SLOTS,
  parseTimeSlot,
  convertTo12Hour,
} from "@/lib/constants/time-slots";
import { getTimeSlotFromRawTime } from "../utils/time-slot-helper";

// Define the form schema - only day and time fields
const formSchema = z
  .object({
    day: z.string().min(1, "Day is required"),
    timeSlotFrom: z.string().min(1, "Time slot from is required"),
    timeSlotTo: z.string().min(1, "Time slot to is required"),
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

interface DuplicateScheduleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDuplicate?: (schedule: CreateScheduleRequest) => Promise<void> | void;
  isLoading?: boolean;
  originalSchedule: ScheduleData | null;
  scheduleId?: string | null; // Optional: for fetching full data
}

export function DuplicateScheduleDialog({
  open,
  onOpenChange,
  onDuplicate,
  isLoading = false,
  originalSchedule,
  scheduleId,
}: DuplicateScheduleDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<{
    type: "success" | "error" | null;
    message: string;
  }>({ type: null, message: "" });

  // Fetch full schedule data if scheduleId is provided
  const { data: fetchedSchedule, isLoading: isLoadingSchedule } = useSchedule(scheduleId || "");
  
  // Use fetched schedule if available, otherwise use the passed schedule
  const schedule = scheduleId && fetchedSchedule ? fetchedSchedule : originalSchedule;

  // Calculate default values based on schedule
  const getDefaultValues = () => {
    if (!schedule) {
      return {
        day: "MONDAY",
        timeSlotFrom: "08:00 - 08:30 AM",
        timeSlotTo: "08:30 - 09:00 AM",
      };
    }

    let timeSlotFrom = "08:00 - 08:30 AM";
    let timeSlotTo = "08:30 - 09:00 AM";

    // Check if we have timeSlotFrom/To but they might be in wrong format
    if (schedule.timeSlotFrom && schedule.timeSlotTo) {
      // If they're in "08:00 AM" format, we need to find the matching time slot
      if (!schedule.timeSlotFrom.includes(' - ')) {
        // API returns just times, not slot format
        // Use timeFrom and timeTo to calculate proper slots
        if (schedule.timeFrom && schedule.timeTo) {
          const { fromSlot, toSlot } = getTimeSlotFromRawTime(
            schedule.timeFrom.substring(0, 5),
            schedule.timeTo.substring(0, 5)
          );
          timeSlotFrom = fromSlot;
          timeSlotTo = toSlot;
        }
      } else {
        // Already in correct format
        timeSlotFrom = schedule.timeSlotFrom;
        timeSlotTo = schedule.timeSlotTo;
      }
    } else if (schedule.timeFrom && schedule.timeTo) {
      const { fromSlot, toSlot } = getTimeSlotFromRawTime(
        schedule.timeFrom.substring(0, 5),
        schedule.timeTo.substring(0, 5)
      );
      timeSlotFrom = fromSlot;
      timeSlotTo = toSlot;
    }

    return {
      day: schedule.day || "MONDAY",
      timeSlotFrom,
      timeSlotTo,
    };
  };

  // Initialize the form
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    mode: "onChange",
    defaultValues: getDefaultValues(),
  });
  
  // Watch form values for debugging
  const watchedValues = form.watch();
  console.log("Current form values:", watchedValues);
  console.log("Schedule data in dialog:", {
    schedule,
    originalSchedule,
    fetchedSchedule,
    scheduleId,
    isLoadingSchedule
  });

  // Reset form when dialog closes
  useEffect(() => {
    if (!open) {
      form.reset({
        day: "MONDAY",
        timeSlotFrom: "08:00 - 08:30 AM",
        timeSlotTo: "08:30 - 09:00 AM",
      });
      setSubmitStatus({ type: null, message: "" });
      setIsSubmitting(false);
    }
  }, [open, form]);

  // Set form values when schedule data is available
  useEffect(() => {
    if (open && schedule && !isLoadingSchedule) {
      const newValues = getDefaultValues();
      
      console.log("Processing schedule for duplicate:", {
        schedule,
        hasTimeSlotFrom: !!schedule.timeSlotFrom,
        hasTimeSlotTo: !!schedule.timeSlotTo,
        hasTimeFrom: !!schedule.timeFrom,
        hasTimeTo: !!schedule.timeTo,
        timeSlotFromValue: schedule.timeSlotFrom,
        timeSlotToValue: schedule.timeSlotTo,
        timeFromValue: schedule.timeFrom,
        timeToValue: schedule.timeTo,
        timeSlotFromFormat: schedule.timeSlotFrom?.includes(' - ') ? 'slot' : 'time-only',
        calculatedValues: newValues,
        allFields: Object.keys(schedule)
      });
      
      console.log("Setting form values:", newValues);
      console.log("Current form values before reset:", form.getValues());
      
      // Reset the entire form with new values
      form.reset(newValues, {
        keepErrors: false,
        keepDirty: false,
        keepIsSubmitted: false,
        keepTouched: false,
        keepIsValid: false,
        keepSubmitCount: false,
      });
      
      // Force update after a small delay to ensure form is ready
      setTimeout(() => {
        console.log("Form values after reset:", form.getValues());
        // Double-check and force set if needed
        if (form.getValues("timeSlotFrom") !== newValues.timeSlotFrom) {
          form.setValue("timeSlotFrom", newValues.timeSlotFrom, { shouldValidate: true });
        }
        if (form.getValues("timeSlotTo") !== newValues.timeSlotTo) {
          form.setValue("timeSlotTo", newValues.timeSlotTo, { shouldValidate: true });
        }
        console.log("Form values after setValue:", form.getValues());
      }, 100);
    }
  }, [open, schedule, isLoadingSchedule]);

  // Handle form submission
  async function onSubmit(values: FormValues) {
    if (!schedule) return;

    // Check if we have the required IDs
    if (!schedule.courseId || !schedule.curriculumId) {
      setSubmitStatus({ 
        type: "error", 
        message: "Cannot duplicate: Missing course or curriculum information. Please duplicate from the main schedule view instead." 
      });
      return;
    }

    setSubmitStatus({ type: null, message: "" });
    setIsSubmitting(true);

    try {
      // Parse the time slots to get the actual times
      const { timeFrom: startTime } = parseTimeSlot(values.timeSlotFrom);
      const { timeTo: endTime } = parseTimeSlot(values.timeSlotTo);

      // Create the duplicate schedule with new day and time, but keep all other original data
      console.log("=== DUPLICATE SCHEDULE DEBUG ===");
      console.log("Form values:", values);
      console.log("Parsed times:", { startTime, endTime });
      console.log("Day conversion:", {
        original: values.day,
        converted: values.day.toString().toUpperCase(),
      });

      // Fix semester value - convert "Current" or invalid values to valid enum
      const fixSemesterValue = (semester: string | undefined) => {
        const validSemesters = ["FIRST_SEMESTER", "SECOND_SEMESTER", "SUMMER"];
        if (semester && validSemesters.includes(semester.toUpperCase())) {
          return semester.toUpperCase();
        }
        // Default to FIRST_SEMESTER if invalid or missing
        return "FIRST_SEMESTER";
      };

      const duplicateScheduleData: CreateScheduleRequest = {
        // Keep all original data
        curriculumId: schedule.curriculumId || "",
        academicYear: schedule.academicYear || "",
        semester: fixSemesterValue(schedule.semester),
        courseId: schedule.courseId || "",
        facultyId: schedule.facultyId || undefined,
        sectionId: schedule.sectionId || undefined,
        roomId: schedule.roomId || undefined,
        modality: schedule.modality || "FACE_TO_FACE",
        setType: schedule.setType || "NA",
        scheduleStatus: "CREATED", // Always use CREATED for new duplicates
        assignedTo: schedule.assignedTo || "FACULTY",
        units: schedule.units || 0,
        lec: schedule.lec || 0,
        lab: schedule.lab || 0,
        prep: schedule.prep || 0,

        // Use new day and time values
        day: values.day.toString().toUpperCase(),
        timeFrom: startTime,
        timeTo: endTime,

        // Keep original names
        facultyName: schedule.facultyName || "",
        roomName: schedule.roomName || "",
        courseName: schedule.courseName || "",
        sectionName: schedule.sectionName || "",

        // Time slot display fields - these should be the actual time slot strings
        timeSlotFrom: values.timeSlotFrom,
        timeSlotTo: values.timeSlotTo,
      };

      console.log("Final duplicate schedule data:", duplicateScheduleData);
      console.log("Schedule will be positioned on:", duplicateScheduleData.day);
      console.log(
        "Time range:",
        duplicateScheduleData.timeFrom,
        "to",
        duplicateScheduleData.timeTo
      );
      console.log("=== END DUPLICATE SCHEDULE DEBUG ===");

      // Call the parent's onDuplicate function
      if (onDuplicate) {
        await onDuplicate(duplicateScheduleData);
        // Only show success if we get here without errors
        setSubmitStatus({
          type: "success",
          message: "Schedule duplicated successfully!",
        });

        // Close dialog after a short delay to show success message
        setTimeout(() => {
          onOpenChange(false);
        }, 1500);
      }
    } catch (error: any) {
      console.error("Duplicate schedule error:", error);
      const errorMessage = error.message || "Failed to duplicate schedule";

      setSubmitStatus({
        type: "error",
        message: errorMessage,
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  if (!schedule && !isLoadingSchedule) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Copy className="h-5 w-5" />
            Duplicate Schedule
          </DialogTitle>
          <DialogDescription>
            {isLoadingSchedule ? "Loading schedule details..." :
              schedule ? `Choose a new day and time for "${schedule.courseName || schedule.code}". All other information will remain the same.` :
              "Unable to load schedule details."}
          </DialogDescription>
        </DialogHeader>

        {isLoadingSchedule ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            <span className="ml-2 text-muted-foreground">Loading schedule details...</span>
          </div>
        ) : schedule ? (
          <>
            {/* Original Schedule Info */}
            <div className="bg-muted/50 rounded-lg p-4 space-y-2">
              <h4 className="font-medium text-sm">Original Schedule:</h4>
              <div className="text-sm space-y-1">
                <div>
                  <strong>Course:</strong>{" "}
                  {schedule.courseName || schedule.code}
                </div>
                <div>
                  <strong>Faculty:</strong>{" "}
                  {schedule.facultyName || "Not assigned"}
                </div>
                <div>
                  <strong>Room:</strong>{" "}
                  {schedule.roomName || "Not assigned"}
                </div>
                <div>
                  <strong>Section:</strong>{" "}
                  {schedule.sectionName || "Not assigned"}
                </div>
                <div>
                  <strong>Current Day:</strong> {schedule.day}
                </div>
                <div>
                  <strong>Current Time:</strong>{" "}
                  {(() => {
                    if (
                      schedule.timeSlotFrom &&
                      schedule.timeSlotTo
                    ) {
                      // Extract just the start time from the first slot and end time from the second slot
                      const startMatch = schedule.timeSlotFrom.match(/^(\d{1,2}:\d{2})/);
                      const endMatch = schedule.timeSlotTo.match(/(\d{1,2}:\d{2})\s+(AM|PM)$/);
                      if (startMatch && endMatch) {
                        return `${startMatch[1]} - ${endMatch[1]} ${endMatch[2]}`;
                      }
                      // Fallback to showing first slot only if parsing fails
                      return schedule.timeSlotFrom;
                    }
                    if (schedule.timeFrom && schedule.timeTo) {
                      const { fromSlot, toSlot } = getTimeSlotFromRawTime(
                        schedule.timeFrom.substring(0, 5),
                        schedule.timeTo.substring(0, 5)
                      );
                      // Same extraction for calculated slots
                      const startMatch = fromSlot.match(/^(\d{1,2}:\d{2})/);
                      const endMatch = toSlot.match(/(\d{1,2}:\d{2})\s+(AM|PM)$/);
                      if (startMatch && endMatch) {
                        return `${startMatch[1]} - ${endMatch[1]} ${endMatch[2]}`;
                      }
                      return fromSlot;
                    }
                    return "Not set";
                  })()}
                </div>
              </div>
            </div>

            <Form {...form} key={schedule?.id || 'duplicate-form'}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                {/* Warning if missing required data */}
                {(!schedule.courseId || !schedule.curriculumId) && (
              <div className="flex items-center gap-2 p-4 rounded-md bg-yellow-50 text-yellow-800 border border-yellow-200">
                <AlertCircle className="h-5 w-5" />
                <span className="text-sm">
                  This schedule is missing some required information. You may not be able to duplicate it from this view.
                </span>
              </div>
            )}
            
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

            {/* New Schedule Options */}
            <div className="space-y-4">
              <h4 className="font-medium text-sm">New Schedule Options:</h4>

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

              <div className="grid grid-cols-2 gap-4">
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
                        <FormLabel>Time Slot To</FormLabel>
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
            </div>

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
                {(isLoading || isSubmitting) && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                {isSubmitting ? "Duplicating..." : "Duplicate Schedule"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
