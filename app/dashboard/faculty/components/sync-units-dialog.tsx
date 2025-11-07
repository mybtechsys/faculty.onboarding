"use client";

import { useState, useEffect } from "react";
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
import { useSyncCurrentYearUnits } from "../hooks/use-faculty";
import { useActiveEffectivityYears } from "@/app/dashboard/settings/effectivity-years/hooks/use-effectivity-years";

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
  const [currentYear, setCurrentYear] = useState<string>("");
  const syncMutation = useSyncCurrentYearUnits();
  const { data: effectivityYears = [], isLoading: yearsLoading } = useActiveEffectivityYears();

  // Get current academic year
  useEffect(() => {
    if (effectivityYears.length > 0) {
      const current = effectivityYears.find((year) => year.isCurrent);
      if (current) {
        setCurrentYear(current.yearRange);
      }
    }
  }, [effectivityYears]);

  const handleSync = async () => {
    try {
      await syncMutation.mutateAsync();
      onOpenChange(false);
      onSuccess?.();
    } catch (error) {
      // Error is handled by the hook
    }
  };

  const handleClose = () => {
    if (!syncMutation.isPending) {
      onOpenChange(false);
    }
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
          {/* Current Academic Year Info */}
          {yearsLoading ? (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading academic year...
            </div>
          ) : currentYear ? (
            <Alert>
              <Info className="h-4 w-4" />
              <AlertDescription>
                <strong>Current Academic Year:</strong> {currentYear}
              </AlertDescription>
            </Alert>
          ) : (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                No current academic year is set. Please set a current academic year in the settings before syncing.
              </AlertDescription>
            </Alert>
          )}

          {/* Warning Message */}
          <Alert variant="default">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              <p className="font-medium mb-2">This action will:</p>
              <ul className="list-disc list-inside space-y-1 text-sm">
                <li>Recalculate teaching units for ALL faculty members</li>
                <li>Update current load units based on {currentYear || "current year"} schedules</li>
                <li>Set units to 0 for faculty with no schedules</li>
                <li>Overload status is calculated automatically based on max units</li>
              </ul>
            </AlertDescription>
          </Alert>

          {/* Additional Info */}
          <p className="text-sm text-muted-foreground">
            The sync process will use schedules from the current academic year ({currentYear || "not set"}) to calculate teaching loads.
            This may take a few moments depending on the number of faculty members.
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
            disabled={syncMutation.isPending || !currentYear}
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
