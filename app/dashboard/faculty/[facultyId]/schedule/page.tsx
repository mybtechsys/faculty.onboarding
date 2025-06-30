"use client";

import React from "react";
import { useParams, useSearchParams } from "next/navigation";
import { SchedulePageLayout } from "@/components/schedule/schedule-page-layout";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";
import { useScheduleView } from "@/hooks/use-schedule-view";

export default function FacultySchedulePage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const facultyId = params.facultyId as string;
  const semester = searchParams.get("semester") || undefined;

  const { data, isLoading, error } = useScheduleView({
    entityType: "faculty",
    entityId: facultyId,
    semester,
  });

  if (isLoading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          Failed to load faculty schedule. Please try again later.
        </AlertDescription>
      </Alert>
    );
  }

  if (!data) {
    return (
      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>No schedule data available.</AlertDescription>
      </Alert>
    );
  }

  return (
    <SchedulePageLayout scheduleData={data} backUrl="/dashboard/faculty" />
  );
}