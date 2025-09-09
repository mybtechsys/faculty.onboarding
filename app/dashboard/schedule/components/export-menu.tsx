"use client";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { ScheduleView, ScheduleViewItem } from "@/lib/types/schedule";
import { generateEntitySchedulePDF } from "@/lib/utils/entity-schedule-pdf";
import {
  exportScheduleToCSV,
  generatePrintableSchedule,
} from "@/lib/utils/schedule-export";
import { Printer } from "lucide-react";
import { toast } from "sonner";
import type { ScheduleData } from "../data/schema";

interface ExportMenuProps {
  schedules: ScheduleData[];
  entityName: string;
  semester?: string;
  gridRef?: React.RefObject<HTMLDivElement>;
  entityType?: "SECTION" | "FACULTY" | "ROOM";
  entityData?: Record<string, any>; // Section, Faculty, or Room data
  academicYear?: string;
  curriculumDetails?: {
    programName?: string;
    instituteName?: string;
  };
}

export function ExportMenu({
  schedules,
  entityName,
  semester = "Current",
  gridRef,
  entityType = "SECTION",
  entityData,
  academicYear,
  curriculumDetails,
}: ExportMenuProps) {
  const handleExportPDF = async (includeOverload: boolean = true) => {
    console.log(
      `🖨️ Print Schedule clicked - ${entityType}: ${entityName} (${
        includeOverload ? "with" : "without"
      } overload)`
    );

    if (
      entityData &&
      (entityType === "SECTION" ||
        entityType === "FACULTY" ||
        entityType === "ROOM")
    ) {
      try {
        // Filter schedules for faculty if needed
        let filteredSchedules = schedules;
        if (entityType === "FACULTY" && !includeOverload) {
          // Simply filter out schedules marked as overload by the backend
          filteredSchedules = schedules.filter(
            (schedule) => !schedule.isOverload
          );
          console.log(`🔍 Filtered schedules for "without overload" export:`, {
            originalCount: schedules.length,
            filteredCount: filteredSchedules.length,
            removedOverload: schedules.filter((s) => s.isOverload).length,
          });
        }

        const scheduleViewItems: ScheduleViewItem[] = filteredSchedules.map(
          (schedule) => ({
            id: schedule.id,
            day: schedule.day,
            timeSlot: `${schedule.timeFrom}-${schedule.timeTo}`,
            startTime: schedule.timeFrom,
            endTime: schedule.timeTo,
            courseCode: schedule.code || "",
            courseName: schedule.courseName || "",
            faculty: schedule.facultyName || "TBA",
            room: schedule.roomName || "TBA",
            section: schedule.sectionName || entityName,
            deliveryMode:
              schedule.deliveryMode || schedule.modality || "Regular",
            enrolledStudents: 0,
            capacity: 40,
            units: schedule.units || 0,
            isOverload: schedule.isOverload || false,
          })
        );

        const scheduleView: ScheduleView = {
          entityId: entityData.id,
          entityName: entityName,
          entityType: entityType,
          semester: `${semester.replace(/_/g, " ")} ${
            academicYear || new Date().getFullYear()
          }`,
          schedules: scheduleViewItems,
          metadata: {
            totalClasses: filteredSchedules.length,
            totalHours: filteredSchedules.reduce((total, s) => {
              const start = new Date(`2000-01-01T${s.timeFrom}`);
              const end = new Date(`2000-01-01T${s.timeTo}`);
              return (
                total + (end.getTime() - start.getTime()) / (1000 * 60 * 60)
              );
            }, 0),
            department:
              entityData.curriculum?.program?.name ||
              entityData.department ||
              "",
          },
        };

        // Determine institution and department names based on entity type
        const institutionName =
          "Dalubhasaang Politekniko ng Lungsod ng Baliwag";
        let departmentName = "";
        let programName = "";

        switch (entityType) {
          case "SECTION":
            departmentName =
              curriculumDetails?.instituteName ||
              entityData.curriculum?.program?.institute?.name ||
              "Institute of Arts and Sciences";
            programName =
              curriculumDetails?.programName ||
              entityData.curriculum?.program?.name ||
              "";
            break;
          case "FACULTY":
            departmentName =
              entityData.department ||
              entityData.institutePrimary?.name ||
              "Department";
            break;
          case "ROOM":
            departmentName = entityData.institutePrimary?.name || "Institute";
            break;
        }

        // Use unified PDF generator for all entity types
        const pdf = await generateEntitySchedulePDF({
          entityType,
          entityData,
          scheduleView,
          institutionName,
          departmentName,
          programName,
          leftLogo: "/brand/print-logo.png",
          rightLogo: "/brand/btech-logo.png",
          gridRef: null, // Don't include DOM grid - use only programmatic grid
          preparedBy: {
            name: "PROGRAM DIRECTOR NAME",
            title: "Administrative Assistant",
          },
          endorsedBy: {
            name: "REINA T. PAYONGAYONG, MIT",
            title: "Dean",
          },
        });

        // Open in new window for print preview instead of downloading
        const pdfBlob = pdf.output("blob");
        const pdfUrl = URL.createObjectURL(pdfBlob);
        const printWindow = window.open(pdfUrl, "_blank");

        if (printWindow) {
          printWindow.addEventListener("load", () => {
            // Automatically trigger print dialog after PDF loads
            setTimeout(() => {
              printWindow.print();
            }, 100);
          });
        }

        console.log(
          `✅ Print completed - ${filteredSchedules.length} schedules printed`
        );

        const overloadText =
          entityType === "FACULTY" && !includeOverload
            ? " (Regular Load Only)"
            : "";
        toast.success(`Print preview opened${overloadText}`);
      } catch (error) {
        console.error("❌ Main PDF export failed", {
          operation: "MAIN_PDF_EXPORT",
          entityName,
          entityType,
          includeOverload,
          error: error instanceof Error ? error.message : "Unknown error",
          status: "ERROR",
        });
        toast.error("Failed to export schedule as PDF");
      }
    } else {
      // No entity data provided - cannot generate PDF
      toast.error("Entity data not available for PDF export");
    }
  };

  if (schedules.length === 0) {
    return null;
  }

  // Simplified menu for all entity types
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm">
          <Printer className="mr-2 h-4 w-4" />
          Print Schedule
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => handleExportPDF(true)}>
          <Printer className="mr-2 h-4 w-4" />
          Print Schedule (with Overload)
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleExportPDF(false)}>
          <Printer className="mr-2 h-4 w-4" />
          Print Schedule (without Overload)
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
