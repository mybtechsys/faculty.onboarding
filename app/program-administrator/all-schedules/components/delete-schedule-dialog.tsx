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
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

interface DeleteScheduleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  schedule: any | null;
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
          <AlertDialogDescription asChild>
            <div>
              <p>Are you sure you want to delete this schedule?</p>
              <div className="mt-4 p-4 bg-muted rounded-md space-y-1">
                <div className="font-medium">{schedule.subjectName || schedule.code}</div>
                <div className="text-sm">
                  {schedule.day} • {schedule.timeFrom} - {schedule.timeTo}
                </div>
                {schedule.roomName && <div className="text-sm">Room: {schedule.roomName}</div>}
                {schedule.facultyName && <div className="text-sm">Faculty: {schedule.facultyName}</div>}
                {schedule.sectionName && <div className="text-sm">Section: {schedule.sectionName}</div>}
              </div>
              <p className="mt-4 text-sm text-destructive">
                This action cannot be undone. The schedule will be permanently removed.
              </p>
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isLoading}>Cancel</AlertDialogCancel>
          <Button
            onClick={onConfirm}
            disabled={isLoading}
            variant="destructive"
          >
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isLoading ? "Deleting..." : "Delete Schedule"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}