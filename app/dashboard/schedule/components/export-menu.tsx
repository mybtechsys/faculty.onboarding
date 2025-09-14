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
import { getProgramAdminForInstitute, getScheduleCreator, getDeanForInstitute } from "@/lib/utils/schedule-creator";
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

        // Get the creator name from the first schedule if available
        // (all schedules in this view should have the same creator)
        console.log("🔍 Checking for creator in schedule data:", {
          firstSchedule: schedules[0],
          createdByName: schedules[0]?.createdByName,
          createdBy: schedules[0]?.createdBy,
          createdById: schedules[0]?.createdById,
          createdByType: schedules[0]?.createdByType
        });

        let creatorName = schedules[0]?.createdByName ||
                         schedules[0]?.createdBy ||
                         "";
        let creatorType = schedules[0]?.createdByType || "PROGRAM_ADMIN";

        // If no creator name in schedule data, try to fetch from the backend
        if (!creatorName && schedules[0]) {
          console.log("📡 Fetching creator from backend with params:", {
            curriculumId: schedules[0].curriculumId,
            academicYear: schedules[0].academicYear,
            semester: schedules[0].semester,
            sectionId: schedules[0].sectionId
          });

          try {
            // For sections, use the entity data ID as sectionId
            const sectionId = entityType === "SECTION" ? entityData.id :
                            schedules[0].sectionId || "";

            const creatorInfo = await getScheduleCreator(
              schedules[0].curriculumId,
              schedules[0].academicYear,
              schedules[0].semester,
              sectionId
            );
            console.log("✅ Creator fetched from backend:", creatorInfo);
            creatorName = creatorInfo.name;
            creatorType = creatorInfo.type as any;
          } catch (error) {
            console.warn("❌ Could not fetch schedule creator:", error);
          }
        }

        // If still no creator name, try to fetch the Program Admin for the institute
        if (!creatorName && entityData?.curriculum?.program?.institute?.id) {
          console.log("🔍 Trying to fetch Program Admin for institute:",
            entityData.curriculum.program.institute.id);
          try {
            creatorName = await getProgramAdminForInstitute(
              entityData.curriculum.program.institute.id
            );
            console.log("✅ Program Admin found:", creatorName);
          } catch (error) {
            console.warn("❌ Could not fetch Program Admin name:", error);
            creatorName = "PROGRAM DIRECTOR";
          }
        } else if (!creatorName) {
          console.log("⚠️ No creator found, using default");
          creatorName = "PROGRAM DIRECTOR";
        }

        console.log("📋 Final creator info for PDF:", {
          creatorName,
          creatorType
        });

        // Fetch Dean for the institute
        let deanName = "REINA T. PAYONGAYONG, MIT";
        let deanTitle = "Dean";

        // Determine the institute ID based on entity type
        let instituteId: string | undefined;

        switch (entityType) {
          case "SECTION":
            // For sections: Section → Curriculum → Program → Institute
            instituteId = entityData?.curriculum?.program?.institute?.id;
            break;
          case "FACULTY":
            // For faculty: Use faculty's primary institute
            instituteId = entityData?.institutePrimary?.id || entityData?.institute?.id;
            break;
          case "ROOM":
            // For rooms: Use room's institute
            instituteId = entityData?.institutePrimary?.id;
            break;
        }

        if (instituteId) {
          console.log("🔍 Fetching Dean for institute:", instituteId);
          try {
            const deanInfo = await getDeanForInstitute(instituteId);
            deanName = deanInfo.name;
            deanTitle = deanInfo.title;
            console.log("✅ Dean found:", deanName);
          } catch (error) {
            console.warn("❌ Could not fetch Dean:", error);
          }
        } else {
          console.log("⚠️ No institute ID found for Dean lookup");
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
            name: creatorName,
            title: creatorType === "PROGRAM_ADMIN" ? "Program Administrator" : "Administrative Assistant",
          },
          endorsedBy: {
            name: deanName,
            title: deanTitle,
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
