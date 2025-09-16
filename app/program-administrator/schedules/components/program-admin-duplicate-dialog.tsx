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
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Duplicate Schedule</DialogTitle>
          <DialogDescription>
            Select a day to duplicate this schedule to. The schedule will be copied with the same time, room, faculty, and other settings.
          </DialogDescription>
        </DialogHeader>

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