"use client";

import React from "react";
import { AddScheduleDialog } from "@/app/dashboard/schedule/components/add-schedule-dialog";
import type { ScheduleData } from "@/app/dashboard/schedule/data/schema";

interface ProgramAdminAddScheduleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (schedule: any) => void;
  isLoading?: boolean;
}

export function ProgramAdminAddScheduleDialog({
  open,
  onOpenChange,
  onAdd,
  isLoading = false,
}: ProgramAdminAddScheduleDialogProps) {
  // For now, reuse the existing AddScheduleDialog
  // TODO: Implement institute-aware faculty filtering for schedules
  return (
    <AddScheduleDialog
      open={open}
      onOpenChange={onOpenChange}
      onAdd={onAdd}
      isLoading={isLoading}
    />
  );
}