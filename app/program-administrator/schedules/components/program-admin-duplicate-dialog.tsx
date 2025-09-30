"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Loader2 } from "lucide-react";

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
import { convertTo12Hour } from "@/lib/constants/time-slots";
import type { ScheduleData } from "@/app/dashboard/schedule/data/schema";

const formSchema = z.object({
  day: z.string().min(1, "Please select a day"),
});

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

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      day: "MONDAY",
    },
  });

  const handleSubmit = async (values: FormValues) => {
    if (!schedule) return;

    setSubmitting(true);
    try {
      // Create the duplicated schedule with the new day
      // CRITICAL: Mark as split schedule to prevent double unit assignment
      const duplicatedSchedule = {
        curriculumId: schedule.curriculumId,
        academicYear: schedule.academicYear,
        semester: schedule.semester,
        yearLevel: schedule.yearLevel,
        subjectId: schedule.subjectId,
        sectionId: schedule.sectionId,
        roomId: schedule.roomId,
        facultyId: schedule.facultyId,
        day: values.day, // Use the selected day
        timeFrom: schedule.timeFrom,
        timeTo: schedule.timeTo,
        modality: schedule.modality,
        scheduleStatus: "CREATED",
        assignedTo: schedule.facultyId,
        setType: schedule.setType || "SET_A",
        // Inherit overload status from parent schedule
        isOverload: schedule.isOverload || false,
        // Split schedule fields - prevents double unit assignment to faculty
        isSplitSchedule: true,
        parentScheduleId: schedule.id,
      };

      await onConfirm(duplicatedSchedule);
      form.reset();
      onOpenChange(false);
    } catch (error) {
      // Error is handled by parent component
    } finally {
      setSubmitting(false);
    }
  };

  if (!schedule) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Duplicate Schedule</DialogTitle>
          <DialogDescription>
            Select a day to duplicate this schedule to. The schedule will be copied with the same time, room, faculty, and other settings.
          </DialogDescription>
        </DialogHeader>

        {/* IMPORTANT INFO BANNER */}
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

        <div className="py-4">
          <div className="space-y-2 text-sm">
            <div>
              <span className="font-medium">Subject:</span> {schedule.code || 'N/A'} - {schedule.subjectName || schedule.courseName || 'N/A'}
              {schedule.units && <span className="text-muted-foreground ml-1">({schedule.units} units)</span>}
            </div>
            <div>
              <span className="font-medium">Time Slot:</span> {convertTo12Hour(schedule.timeFrom)} - {convertTo12Hour(schedule.timeTo)}
            </div>
            <div>
              <span className="font-medium">Room:</span> {schedule.roomName || 'Not specified'}
            </div>
            <div>
              <span className="font-medium">Faculty:</span> {schedule.facultyName || 'Not specified'}
            </div>
            <div>
              <span className="font-medium">Section:</span> {(schedule as any).sectionName || 'Not specified'}
            </div>
            <div>
              <span className="font-medium">Current Day:</span> {schedule.day}
            </div>
          </div>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="day"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Select New Day</FormLabel>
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
                      {dayOfWeekOptions
                        .filter((option) => option.value !== schedule.day) // Exclude current day
                        .map((option) => (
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