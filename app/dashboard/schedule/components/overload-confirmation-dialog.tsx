"use client";

import { AlertCircle } from "lucide-react";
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

interface OverloadConfirmationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  facultyName?: string;
  currentLoad?: number;
  maxLoad?: number;
  additionalUnits?: number;
}

export function OverloadConfirmationDialog({
  open,
  onOpenChange,
  onConfirm,
  facultyName = "the selected faculty",
  currentLoad = 0,
  maxLoad = 24,
  additionalUnits = 0,
}: OverloadConfirmationDialogProps) {
  const newTotal = currentLoad + additionalUnits;
  const overloadUnits = newTotal - maxLoad;

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-amber-500" />
            Faculty Overload Warning
          </AlertDialogTitle>
          <AlertDialogDescription className="space-y-3">
            <p>
              Adding this schedule will cause <strong>{facultyName}</strong> to exceed their
              maximum regular load capacity.
            </p>
            <div className="bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-700 p-4 rounded-lg space-y-3 text-sm">
              <div className="flex justify-between items-center">
                <span className="text-gray-700 dark:text-gray-300">Current Load:</span>
                <span className="font-semibold text-gray-900 dark:text-white">{currentLoad} units</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-700 dark:text-gray-300">Schedule Units:</span>
                <span className="font-semibold text-gray-900 dark:text-white">+{additionalUnits} units</span>
              </div>
              <div className="border-t border-gray-200 dark:border-gray-700 pt-3 flex justify-between items-center">
                <span className="text-gray-700 dark:text-gray-300">New Total:</span>
                <span className="font-semibold text-amber-600 dark:text-amber-400 text-base">
                  {newTotal} units
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-700 dark:text-gray-300">Maximum Regular:</span>
                <span className="font-semibold text-gray-900 dark:text-white">{maxLoad} units</span>
              </div>
              <div className="border-t border-gray-200 dark:border-gray-700 pt-3 flex justify-between items-center">
                <span className="font-semibold text-red-600 dark:text-red-400">Overload:</span>
                <span className="font-bold text-red-600 dark:text-red-400 text-base">{overloadUnits} units</span>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              This schedule will be automatically tagged as an <strong className="text-red-600 dark:text-red-500">OVERLOAD SCHEDULE</strong> in the system.
              Do you want to proceed?
            </p>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            className="bg-amber-600 hover:bg-amber-700"
          >
            Proceed with Overload
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}