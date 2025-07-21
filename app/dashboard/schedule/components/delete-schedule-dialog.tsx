"use client";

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
import { ScheduleData } from "../data/schema";

interface DeleteScheduleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  schedule: ScheduleData | null;
  onConfirm: () => void;
  isLoading?: boolean;
}

export function DeleteScheduleDialog({
  open,
  onOpenChange,
  schedule,
  onConfirm,
  isLoading = false,
}: DeleteScheduleDialogProps) {
  if (!schedule) return null;

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete Schedule</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to delete this schedule?
            <div className="mt-4 p-4 bg-muted rounded-md space-y-1">
              <p className="font-medium">{schedule.courseName || schedule.code}</p>
              <p className="text-sm">
                {schedule.day} • {schedule.timeFrom} - {schedule.timeTo}
              </p>
              <p className="text-sm">Room: {schedule.roomName}</p>
              <p className="text-sm">Faculty: {schedule.facultyName}</p>
            </div>
            <p className="mt-4 text-sm text-destructive">
              This action cannot be undone. The schedule will be permanently removed.
            </p>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isLoading}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            disabled={isLoading}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {isLoading ? "Deleting..." : "Delete Schedule"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}