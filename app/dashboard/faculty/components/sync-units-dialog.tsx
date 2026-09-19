"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, RefreshCw, AlertTriangle, Info } from "lucide-react";
import { useSyncCurrentTermUnits } from "../hooks/use-faculty";
import { useCurrentEffectivityYear } from "@/app/dashboard/settings/effectivity-years/hooks/use-effectivity-years";
import { termSemesterLabel } from "@/app/dashboard/settings/effectivity-years/types";

interface SyncUnitsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function SyncUnitsDialog({
  open,
  onOpenChange,
  onSuccess,
}: SyncUnitsDialogProps) {
  const syncMutation = useSyncCurrentTermUnits();
  const { data: currentYear, isLoading: yearLoading, isError: yearError } = useCurrentEffectivityYear();

  const semesterLabel = termSemesterLabel(currentYear?.currentSemester);
  // A year alone is not a term: syncing without the semester is what summed both semesters together.
  const term = currentYear && semesterLabel ? `${currentYear.yearRange} ${semesterLabel}` : null;

  const handleSync = async () => {
    try {
      await syncMutation.mutateAsync();
      onOpenChange(false);
      onSuccess?.();
    } catch {
      // Error toast is shown by the hook; the dialog stays open so the admin sees it failed.
    }
  };

  const handleClose = () => {
    if (!syncMutation.isPending) {
      onOpenChange(false);
    }
  };

  const renderTermStatus = () => {
    if (yearLoading) {
      return (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading current term...
        </div>
      );
    }

    if (yearError) {
      return (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            Could not load the current academic year. Close this dialog and try again.
          </AlertDescription>
        </Alert>
      );
    }

    if (!term) {
      return (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            {currentYear
              ? `No current semester is set for ${currentYear.yearRange}.`
              : "No current academic year is set."}{" "}
            Set it in{" "}
            <Link href="/dashboard/settings/effectivity-years" className="font-medium underline">
              Settings &gt; Academic Years
            </Link>{" "}
            before syncing.
          </AlertDescription>
        </Alert>
      );
    }

    return (
      <Alert>
        <Info className="h-4 w-4" />
        <AlertDescription>
          <strong>Current Term:</strong> {term}
        </AlertDescription>
      </Alert>
    );
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <RefreshCw className="h-5 w-5" />
            Sync Teaching Units
          </DialogTitle>
          <DialogDescription>
            Recalculate teaching load units for all faculty members
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {renderTermStatus()}

          <Alert variant="default">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              <p className="font-medium mb-2">This action will:</p>
              <ul className="list-disc list-inside space-y-1 text-sm">
                <li>Recalculate teaching units for ALL faculty members</li>
                <li>Count only {term ?? "current term"} schedules - other semesters are not added</li>
                <li>Set units to 0 for faculty with no schedules this semester</li>
                <li>Recheck overload flags on this semester&apos;s schedules</li>
              </ul>
            </AlertDescription>
          </Alert>

          <p className="text-sm text-muted-foreground">
            Units are also recalculated automatically when the current semester is changed in
            Settings &gt; Academic Years. Use this to repair counts in between.
          </p>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            disabled={syncMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleSync}
            disabled={syncMutation.isPending || !term}
          >
            {syncMutation.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Syncing...
              </>
            ) : (
              <>
                <RefreshCw className="mr-2 h-4 w-4" />
                Sync Units
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
