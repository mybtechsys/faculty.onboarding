"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useEffect, useState } from "react";
import { Loader2, CheckCircle, AlertCircle, Copy } from "lucide-react";
import { toast } from "sonner";
import type { CreateScheduleRequest, ScheduleData } from "../data/schema";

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
import { TIME_SLOTS, parseTimeSlot, convertTo12Hour } from "@/lib/constants/time-slots";
import { getTimeSlotFromRawTime } from "../utils/time-slot-helper";

// Define the form schema - only day and time fields
const formSchema = z.object({
  day: z.string().min(1, "Day is required"),
  timeSlotFrom: z.string().min(1, "Time slot from is required"),
  timeSlotTo: z.string().min(1, "Time slot to is required"),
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

interface DuplicateScheduleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDuplicate?: (schedule: CreateScheduleRequest) => Promise<void> | void;
  isLoading?: boolean;
  originalSchedule: ScheduleData | null;
}

export function DuplicateScheduleDialog({
  open,
  onOpenChange,
  onDuplicate,
  isLoading = false,
  originalSchedule,
}: DuplicateScheduleDialogProps) {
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
      day: "MONDAY",
      timeSlotFrom: "08:00 - 08:30 AM",
      timeSlotTo: "08:30 - 09:00 AM",
    },
  });

  // Reset form when dialog closes
  useEffect(() => {
    if (!open) {
      form.reset();
      setSubmitStatus({ type: null, message: '' });
      setIsSubmitting(false);
    } else if (open && originalSchedule) {
      // Set default values based on original schedule
      const { fromSlot, toSlot } = getTimeSlotFromRawTime(originalSchedule.timeFrom, originalSchedule.timeTo);
      form.reset({
        day: originalSchedule.day,
        timeSlotFrom: fromSlot,
        timeSlotTo: toSlot,
      });
    }
  }, [open, form, originalSchedule]);

  // Handle form submission
  async function onSubmit(values: FormValues) {
    if (!originalSchedule) return;
    
    setSubmitStatus({ type: null, message: '' });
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
        converted: values.day.toString().toUpperCase()
      });
      
      // Fix semester value - convert "Current" or invalid values to valid enum
      const fixSemesterValue = (semester: string | undefined) => {
        const validSemesters = ['FIRST_SEMESTER', 'SECOND_SEMESTER', 'SUMMER'];
        if (semester && validSemesters.includes(semester.toUpperCase())) {
          return semester.toUpperCase();
        }
        // Default to FIRST_SEMESTER if invalid or missing
        return 'FIRST_SEMESTER';
      };
      
      const duplicateScheduleData: CreateScheduleRequest = {
        // Keep all original data
        curriculumId: originalSchedule.curriculumId || "",
        academicYear: originalSchedule.academicYear || "",
        semester: fixSemesterValue(originalSchedule.semester),
        courseId: originalSchedule.courseId || "",
        facultyId: originalSchedule.facultyId || undefined,
        sectionId: originalSchedule.sectionId || undefined,
        roomId: originalSchedule.roomId || undefined,
        modality: originalSchedule.modality || "FACE_TO_FACE",
        setType: originalSchedule.setType || "NA",
        scheduleStatus: originalSchedule.scheduleStatus || "CREATED",
        assignedTo: originalSchedule.assignedTo || "FACULTY",
        units: originalSchedule.units || 0,
        lec: originalSchedule.lec || 0,
        lab: originalSchedule.lab || 0,
        prep: originalSchedule.prep || 0,
        
        // Use new day and time values
        day: values.day.toString().toUpperCase(),
        timeFrom: startTime,
        timeTo: endTime,
        
        // Keep original names
        facultyName: originalSchedule.facultyName || "",
        roomName: originalSchedule.roomName || "",
        courseName: originalSchedule.courseName || "",
        sectionName: originalSchedule.sectionName || "",
        
        // Time slot display fields - these should be the actual time slot strings
        timeSlotFrom: values.timeSlotFrom,
        timeSlotTo: values.timeSlotTo,
      };

      console.log("Final duplicate schedule data:", duplicateScheduleData);
      console.log("Schedule will be positioned on:", duplicateScheduleData.day);
      console.log("Time range:", duplicateScheduleData.timeFrom, "to", duplicateScheduleData.timeTo);
      console.log("=== END DUPLICATE SCHEDULE DEBUG ===");

      // Call the parent's onDuplicate function
      if (onDuplicate) {
        await onDuplicate(duplicateScheduleData);
        // Only show success if we get here without errors
        setSubmitStatus({ 
          type: 'success', 
          message: 'Schedule duplicated successfully!' 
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
        type: 'error', 
        message: errorMessage 
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  if (!originalSchedule) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Copy className="h-5 w-5" />
            Duplicate Schedule
          </DialogTitle>
          <DialogDescription>
            Choose a new day and time for "{originalSchedule.courseName || originalSchedule.code}". 
            All other information will remain the same.
          </DialogDescription>
        </DialogHeader>

        {/* Original Schedule Info */}
        <div className="bg-muted/50 rounded-lg p-4 space-y-2">
          <h4 className="font-medium text-sm">Original Schedule:</h4>
          <div className="text-sm space-y-1">
            <div><strong>Course:</strong> {originalSchedule.courseName || originalSchedule.code}</div>
            <div><strong>Faculty:</strong> {originalSchedule.facultyName || "Not assigned"}</div>
            <div><strong>Room:</strong> {originalSchedule.roomName || "Not assigned"}</div>
            <div><strong>Section:</strong> {originalSchedule.sectionName || "Not assigned"}</div>
            <div><strong>Current Day:</strong> {originalSchedule.day}</div>
            <div><strong>Current Time:</strong> {(() => {
              if (originalSchedule.timeSlotFrom && originalSchedule.timeSlotTo) {
                return `${originalSchedule.timeSlotFrom} - ${originalSchedule.timeSlotTo}`;
              }
              const { fromSlot, toSlot } = getTimeSlotFromRawTime(originalSchedule.timeFrom, originalSchedule.timeTo);
              return `${fromSlot} - ${toSlot}`;
            })()}</div>
          </div>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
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

            {/* New Schedule Options */}
            <div className="space-y-4">
              <h4 className="font-medium text-sm">New Schedule Options:</h4>
              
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
                {(isLoading || isSubmitting) && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isSubmitting ? "Duplicating..." : "Duplicate Schedule"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}