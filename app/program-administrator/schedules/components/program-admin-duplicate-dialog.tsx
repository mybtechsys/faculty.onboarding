"use client";

import { useState, useMemo, useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Loader2 } from "lucide-react";
import { useSchedule } from "@/app/dashboard/schedule/hooks/use-schedules";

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
import { dayOfWeekOptions, modalityOptions } from "@/components/mappers/enum-mappers";
import { convertTo12Hour, TIME_SLOTS } from "@/lib/constants/time-slots";
import type { ScheduleData } from "@/app/dashboard/schedule/data/schema";
import { useProgramAdminRooms } from "../../hooks/use-program-admin-options";
import { Autocomplete } from "@/components/ui/autocomplete";
import { Badge } from "@/components/ui/badge";
import { FormDescription } from "@/components/ui/form";
import { Checkbox } from "@/components/ui/checkbox";

const formSchema = z
  .object({
    day: z.string().min(1, "Please select a day"),
    timeFrom: z.string().min(1, "Start time is required"),
    timeTo: z.string().min(1, "End time is required"),
    roomId: z.string().min(1, "Room is required"),
    modality: z.string().min(1, "Please select a modality"),
    countUnits: z.boolean().default(false),
  })
  .refine(
    (data) => {
      const startIdx = TIME_SLOTS.indexOf(data.timeFrom);
      const endIdx = TIME_SLOTS.indexOf(data.timeTo);
      return startIdx < endIdx;
    },
    {
      message: "End time must be after start time",
      path: ["timeTo"],
    }
  )
  .refine(
    (data) => {
      const startIdx = TIME_SLOTS.indexOf(data.timeFrom);
      const endIdx = TIME_SLOTS.indexOf(data.timeTo);
      // Each slot is 30 minutes, so minimum 2 slots for 1 hour
      return endIdx - startIdx >= 2;
    },
    {
      message: "Schedule duration must be at least 1 hour",
      path: ["timeTo"],
    }
  );

type FormValues = z.infer<typeof formSchema>;

interface ProgramAdminDuplicateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  schedule: ScheduleData | null;
  onConfirm: (schedule: any) => Promise<void>;
  isLoading?: boolean;
}

export function ProgramAdminDuplicateDialog({
  open,
  onOpenChange,
  schedule,
  onConfirm,
  isLoading = false,
}: ProgramAdminDuplicateDialogProps) {
  const [submitting, setSubmitting] = useState(false);

  // Fetch full schedule details to get semester, academicYear, yearLevel
  const { data: fullScheduleData } = useSchedule(schedule?.id || "", {
    enabled: !!schedule?.id && open
  });

  // Merge the view data with full schedule data
  const mergedSchedule = useMemo(() => {
    if (!schedule) return null;
    if (!fullScheduleData) return schedule;

    // Merge data, prioritizing fullScheduleData for fields like semester, academicYear, yearLevel
    return {
      ...schedule,
      semester: fullScheduleData.semester || schedule.semester,
      academicYear: fullScheduleData.academicYear || schedule.academicYear,
      yearLevel: fullScheduleData.yearLevel || schedule.yearLevel,
      curriculumId: fullScheduleData.curriculumId || schedule.curriculumId,
    };
  }, [schedule, fullScheduleData]);

  // Load room options
  const { data: roomList = [], isLoading: isLoadingRooms } = useProgramAdminRooms(open);

  // Process room options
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

  // Helper function to convert 24-hour time to TIME_SLOTS format (12-hour with AM/PM)
  const convertToTimeSlot = (time24: string): string => {
    if (!time24) return "07:00 AM";
    return convertTo12Hour(time24);
  };

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      day: mergedSchedule?.day || "MONDAY",
      timeFrom: mergedSchedule?.timeFrom ? convertToTimeSlot(mergedSchedule.timeFrom) : "07:00 AM",
      timeTo: mergedSchedule?.timeTo ? convertToTimeSlot(mergedSchedule.timeTo) : "08:00 AM",
      roomId: mergedSchedule?.roomId || "",
      modality: mergedSchedule?.modality || "FACE_TO_FACE",
      countUnits: false,
    },
  });

  // Helper function to convert 12-hour format back to 24-hour format
  const convertTo24Hour = (time12: string): string => {
    // If it's already in 24-hour format (HH:MM or HH:MM:SS), return it normalized to HH:MM:SS
    if (!time12.includes("AM") && !time12.includes("PM")) {
      const parts = time12.split(":");
      if (parts.length === 2) {
        // HH:MM format - add seconds
        return `${parts[0].padStart(2, "0")}:${parts[1].padStart(2, "0")}:00`;
      } else if (parts.length === 3) {
        // HH:MM:SS format - return as is (already has seconds)
        return `${parts[0].padStart(2, "0")}:${parts[1].padStart(2, "0")}:${parts[2].padStart(2, "0")}`;
      }
      return time12; // Return as is if unexpected format
    }

    // Convert from 12-hour format
    const match = time12.match(/(\d{1,2}):(\d{2}) (AM|PM)/);
    if (!match) return time12;

    const [, hours, minutes, period] = match;
    let hour24 = parseInt(hours, 10);

    if (period === "PM" && hour24 !== 12) {
      hour24 += 12;
    } else if (period === "AM" && hour24 === 12) {
      hour24 = 0;
    }

    return `${hour24.toString().padStart(2, "0")}:${minutes}:00`;
  };

  // Calculate duration
  const calculateDuration = (timeFrom: string, timeTo: string) => {
    const startIdx = TIME_SLOTS.indexOf(timeFrom);
    const endIdx = TIME_SLOTS.indexOf(timeTo);
    if (startIdx >= 0 && endIdx > startIdx) {
      return (endIdx - startIdx) * 0.5; // Each slot is 30 minutes
    }
    return 0;
  };

  const duration = calculateDuration(
    form.watch("timeFrom"),
    form.watch("timeTo")
  );

  // Reset form values when dialog opens with schedule data
  useEffect(() => {
    if (open && mergedSchedule) {
      form.reset({
        day: mergedSchedule.day || "MONDAY",
        timeFrom: mergedSchedule.timeFrom ? convertToTimeSlot(mergedSchedule.timeFrom) : "07:00 AM",
        timeTo: mergedSchedule.timeTo ? convertToTimeSlot(mergedSchedule.timeTo) : "08:00 AM",
        roomId: mergedSchedule.roomId || "",
        modality: mergedSchedule.modality || "FACE_TO_FACE",
        countUnits: false,
      });
    }
  }, [open, mergedSchedule, form]);

  const handleSubmit = async (values: FormValues) => {
    if (!mergedSchedule) return;

    setSubmitting(true);
    try {
      // Create the duplicated schedule with the selected values
      // CRITICAL: isSplitSchedule is the INVERSE of countUnits
      // - countUnits = false (default) → isSplitSchedule = true (units NOT counted)
      // - countUnits = true → isSplitSchedule = false (units counted)
      const duplicatedSchedule = {
        curriculumId: mergedSchedule.curriculumId,
        academicYear: mergedSchedule.academicYear,
        semester: mergedSchedule.semester,
        yearLevel: mergedSchedule.yearLevel,
        subjectId: mergedSchedule.subjectId,
        sectionId: mergedSchedule.sectionId,
        roomId: values.roomId, // Use selected room
        facultyId: mergedSchedule.facultyId,
        day: values.day, // Use the selected day
        timeFrom: convertTo24Hour(values.timeFrom), // Use selected start time
        timeTo: convertTo24Hour(values.timeTo), // Use selected end time
        modality: values.modality, // Use selected modality
        scheduleStatus: "CREATED",
        assignedTo: mergedSchedule.facultyId,
        setType: mergedSchedule.setType || "SET_A",
        // Inherit overload status from parent schedule
        isOverload: mergedSchedule.isOverload || false,
        // Split schedule logic: inverse of countUnits checkbox
        // If countUnits=false (default), this is a split schedule (units not counted)
        // If countUnits=true, this is an independent schedule (units counted)
        isSplitSchedule: !values.countUnits,
        parentScheduleId: values.countUnits ? null : mergedSchedule.id, // Only set parent if it's a split schedule
      };

      await onConfirm(duplicatedSchedule);
      // Parent component controls dialog closing on success
      // Form will auto-reset when dialog reopens (via useEffect)
    } catch (error) {
      // Error is handled by parent component with toast
      // Dialog stays open so user can adjust values and retry
    } finally {
      setSubmitting(false);
    }
  };

  if (!mergedSchedule) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Duplicate Schedule</DialogTitle>
          <DialogDescription>
            Customize the day, time, room, and modality for the duplicated schedule. Other details will be copied from the original.
          </DialogDescription>
        </DialogHeader>

        {/* IMPORTANT INFO BANNER - Dynamic based on countUnits checkbox */}
        {!form.watch("countUnits") ? (
          <div className="bg-blue-50 border border-blue-200 rounded-md p-3 mb-2">
            <div className="flex items-start gap-2">
              <div className="text-blue-600 mt-0.5">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="flex-1 text-sm">
                <p className="font-semibold text-blue-900 mb-1">Split Schedule Information</p>
                <p className="text-blue-800">
                  This duplicate schedule will <strong>NOT add additional units</strong> to the faculty's load.
                  The subject units are only counted once from the primary schedule.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-amber-50 border border-amber-200 rounded-md p-3 mb-2">
            <div className="flex items-start gap-2">
              <div className="text-amber-600 mt-0.5">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="flex-1 text-sm">
                <p className="font-semibold text-amber-900 mb-1">Independent Schedule</p>
                <p className="text-amber-800">
                  This duplicate will <strong>ADD units</strong> to the faculty's load.
                  Use this when teaching the same subject to different sections.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Original Schedule Info */}
        <div className="bg-muted/50 p-3 rounded-lg space-y-1 text-sm">
          <h3 className="font-medium mb-2">Original Schedule</h3>
          <div className="grid grid-cols-2 gap-x-4 gap-y-1">
            <div>
              <span className="text-muted-foreground">Subject:</span>
              <span className="ml-2 font-medium">
                {mergedSchedule.code || 'N/A'} - {mergedSchedule.subjectName || mergedSchedule.courseName || 'N/A'}
              </span>
              {mergedSchedule.units && <span className="text-muted-foreground ml-1">({mergedSchedule.units} units)</span>}
            </div>
            <div>
              <span className="text-muted-foreground">Faculty:</span>
              <span className="ml-2 font-medium">{mergedSchedule.facultyName || 'Not specified'}</span>
            </div>
            <div>
              <span className="text-muted-foreground">Section:</span>
              <span className="ml-2 font-medium">{(mergedSchedule as any).sectionName || 'Not specified'}</span>
            </div>
          </div>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            {/* Day Selection */}
            <FormField
              control={form.control}
              name="day"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Day of Week</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a day" />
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

            {/* Time Selection */}
            <div className="grid grid-cols-2 gap-3">
              <FormField
                control={form.control}
                name="timeFrom"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Start Time</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Start time" />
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
                name="timeTo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>End Time</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="End time" />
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
                      <FormDescription className="text-xs">
                        {duration} hour{duration !== 1 ? "s" : ""}
                      </FormDescription>
                    )}
                  </FormItem>
                )}
              />
            </div>

            {/* Room Selection */}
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
                        isLoadingRooms ? "Loading rooms..." : "Select room..."
                      }
                      searchPlaceholder="Search rooms..."
                      emptyText="No room found."
                      disabled={isLoadingRooms}
                      loading={isLoadingRooms}
                      renderOption={(option) => (
                        <div className="flex flex-col">
                          <div className="flex items-center gap-2">
                            <span className="font-medium">
                              {option.roomNumber}
                            </span>
                            <Badge
                              variant={
                                option.isLaboratory
                                  ? "secondary"
                                  : option.isLecture
                                  ? "outline"
                                  : "default"
                              }
                              className="text-xs"
                            >
                              {option.roomType}
                            </Badge>
                          </div>
                          <span className="text-sm text-muted-foreground">
                            {option.locationInfo} • Capacity: {option.capacity}
                          </span>
                        </div>
                      )}
                    />
                  </FormControl>
                  <FormMessage />
                  {field.value && (
                    <div className="mt-1">
                      <a
                        href={`/program-administrator/rooms/${field.value}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-primary hover:underline inline-flex items-center gap-1"
                      >
                        View room schedules
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="12"
                          height="12"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                          <polyline points="15 3 21 3 21 9" />
                          <line x1="10" y1="14" x2="21" y2="3" />
                        </svg>
                      </a>
                    </div>
                  )}
                </FormItem>
              )}
            />

            {/* Modality Selection */}
            <FormField
              control={form.control}
              name="modality"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Modality</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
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

            {/* Count Units Checkbox */}
            <FormField
              control={form.control}
              name="countUnits"
              render={({ field }) => (
                <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel className="cursor-pointer">
                      Count units toward faculty load
                    </FormLabel>
                  </div>
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={submitting || isLoading}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={submitting || isLoading}>
                {(submitting || isLoading) && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Duplicate Schedule
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}