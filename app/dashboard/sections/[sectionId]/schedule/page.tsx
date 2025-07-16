"use client";

import React from "react";
import { useParams, useSearchParams } from "next/navigation";
import { SchedulePageLayout } from "@/components/schedule/schedule-page-layout";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";
import { useScheduleView } from "@/hooks/use-schedule-view";
import { useSection } from "../../hooks/use-sections";
import { generateSectionSchedulePDF } from "@/lib/utils/section-schedule-pdf";

export default function SectionSchedulePage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const sectionId = params.sectionId as string;
  const semester = searchParams.get("semester") || undefined;

  // Fetch section details
  const { data: sectionData } = useSection(sectionId);

  const { data, isLoading, error } = useScheduleView({
    entityType: "section",
    entityId: sectionId,
    semester,
  });

  const handlePrintSchedule = async () => {
    if (!data || !sectionData) return;

    // Get settings from localStorage
    let settings = {
      institutionName: "Dalubhasaang Politekniko ng Lungsod ng Baliwag",
      departmentName: "INSTITUTE OF ARTS AND SCIENCES",
      programName: sectionData.curriculum?.program?.name,
      leftLogo: undefined as string | undefined,
      rightLogo: undefined as string | undefined,
    };

    try {
      const savedSettings = localStorage.getItem("scheduleSettings");
      if (savedSettings) {
        const parsed = JSON.parse(savedSettings);
        settings = {
          ...settings,
          ...parsed,
          programName:
            sectionData.curriculum?.program?.name || parsed.programName,
        };
      }
    } catch (error) {
      console.error("Failed to load settings:", error);
    }

    const pdf = await generateSectionSchedulePDF({
      section: sectionData,
      scheduleView: data,
      ...settings,
    });

    // Open PDF in new window
    const pdfUrl = pdf.output("bloburl");
    window.open(pdfUrl, "_blank");
  };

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
          Failed to load section schedule. Please try again later.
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
    <SchedulePageLayout
      scheduleData={data}
      backUrl="/dashboard/sections"
      customPrintHandler={handlePrintSchedule}
    />
  );
}