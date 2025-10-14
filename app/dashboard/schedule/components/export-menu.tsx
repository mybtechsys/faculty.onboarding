"use client";

import { useEffect, useState } from "react";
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
import { getProgramAdminForInstitute, getScheduleCreator, getDeanForInstitute, getSectionCreator } from "@/lib/utils/schedule-creator";
import { Printer, Loader2 } from "lucide-react";
import { toast } from "sonner";
import type { ScheduleData } from "../data/schema";
import { useSettingsStore } from "@/lib/store/settings-store";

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
  scheduleViewMetadata?: {
    createdById?: string;
    createdByName?: string;
    createdByType?: string;
    [key: string]: any;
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
  scheduleViewMetadata,
}: ExportMenuProps) {
  // Get logo and VP settings from the store (right logo comes from program)
  const { leftLogoUrl, institutionName, vpName, vpTitle, loadSettings } = useSettingsStore();
  const [isProcessing, setIsProcessing] = useState(false);

  // Load settings on mount
  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const handleExportPDF = async (includeOverload: boolean = true) => {
    setIsProcessing(true);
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
        // DEBUG: Log original schedules data
        console.log("🔍 ORIGINAL SCHEDULES FROM PROPS:", schedules.map(s => ({
          id: s.id,
          code: s.code,
          day: s.day,
          isSplitSchedule: s.isSplitSchedule,
          parentScheduleId: s.parentScheduleId
        })));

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
            courseName: schedule.subjectName || schedule.courseName || "",
            faculty: schedule.facultyName || "TBA",
            room: schedule.roomName || "TBA",
            section: schedule.sectionName || entityName,
            deliveryMode:
              schedule.deliveryMode || schedule.modality || "Regular",
            modality: schedule.modality, // Pass modality field for PDF generation
            enrolledStudents: 0,
            capacity: 40,
            units: schedule.units || 0,
            lec: schedule.lec || 0,  // CRITICAL: Map lecture hours for contact hours calculation
            lab: schedule.lab || 0,  // CRITICAL: Map laboratory hours for contact hours calculation
            prep: schedule.prep || 0, // CRITICAL: Map preparation hours for contact hours calculation
            isOverload: schedule.isOverload === true,
            isSplitSchedule: schedule.isSplitSchedule === true,
            parentScheduleId: schedule.parentScheduleId,
          })
        );

        // DEBUG: Log mapped schedules before passing to PDF
        console.log("🔍 MAPPED SCHEDULES FOR PDF:", scheduleViewItems.map(s => ({
          id: s.id,
          courseCode: s.courseCode,
          day: s.day,
          isSplitSchedule: s.isSplitSchedule,
          units: s.units
        })));

        const scheduleView: ScheduleView = {
          entityId: entityData.id,
          entityName: entityName,
          entityType: entityType,
          semester: semester?.toLowerCase() === "current" || !semester
            ? `${academicYear || `${new Date().getFullYear()}-${new Date().getFullYear() + 1}`}`
            : `${semester.replace(/_/g, " ")} ${academicYear || `${new Date().getFullYear()}-${new Date().getFullYear() + 1}`}`,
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

        // Determine department name based on entity type (institution name comes from settings)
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

        // Get the creator name from metadata if available (from schedule view API)
        // This avoids N+1 queries as backend only fetches creator from first schedule
        let creatorName = scheduleViewMetadata?.createdByName || "";
        let creatorType = scheduleViewMetadata?.createdByType || "PROGRAM_ADMIN";
        let creatorInstituteId: string | undefined;

        console.log("🔍 INITIAL CREATOR CHECK:", {
          fromMetadata: creatorName || "none",
          creatorType,
          metadataAvailable: !!scheduleViewMetadata,
          entityType,
          entityName: entityData?.name,
          sectionId: entityData?.id
        });

        // For sections, ALWAYS fetch the section creator directly (ignore metadata)
        if (entityType === "SECTION" && entityData?.id) {
          console.log("🎯 SECTION CREATOR FETCH - Overriding metadata for section:", {
            sectionId: entityData.id,
            sectionName: entityData.name,
            oldCreatorFromMetadata: creatorName,
            entityType,
            hasEntityData: !!entityData
          });

          try {
            const creatorInfo = await getSectionCreator(entityData.id);
            console.log("✅ SECTION CREATOR FETCHED SUCCESSFULLY:", {
              creatorName: creatorInfo.name,
              creatorType: creatorInfo.type,
              creatorInstituteId: creatorInfo.instituteId,
              sectionName: entityData.name,
              replacedMetadata: creatorName !== creatorInfo.name
            });
            creatorName = creatorInfo.name;
            creatorType = creatorInfo.type as any;
            creatorInstituteId = creatorInfo.instituteId;
          } catch (error) {
            console.error("❌ SECTION CREATOR FETCH FAILED:", {
              error,
              sectionId: entityData.id,
              sectionName: entityData.name,
              keepingMetadata: creatorName
            });
          }
        }
        // If no creator name in other cases, try to fetch from the backend
        else if (!creatorName) {
          // For other entity types or if section fetch fails, use schedule creator
          if (schedules[0]) {
            console.log("📡 Fetching creator from schedule with params:", {
              curriculumId: schedules[0].curriculumId,
              academicYear: schedules[0].academicYear,
              semester: schedules[0].semester,
              sectionId: schedules[0].sectionId
            });

            try {
              const sectionId = entityType === "SECTION" ? entityData.id :
                              schedules[0].sectionId || "";

              const creatorInfo = await getScheduleCreator(
                schedules[0].curriculumId,
                schedules[0].academicYear,
                schedules[0].semester,
                sectionId
              );
              console.log("✅ Creator fetched from schedule:", creatorInfo);
              creatorName = creatorInfo.name;
              creatorType = creatorInfo.type as any;
              creatorInstituteId = creatorInfo.instituteId;
            } catch (error) {
              console.warn("❌ Could not fetch schedule creator:", error);
            }
          }
        }

        // If still no creator name, try to fetch the Program Admin for the institute
        if (!creatorName && entityData?.curriculum?.program?.institute?.id) {
          const institute = entityData.curriculum.program.institute;
          console.log("🔍 Trying to fetch Program Admin for institute:",
            institute.id, "shortName:", institute.shortName);
          try {
            creatorName = await getProgramAdminForInstitute(
              institute.id,
              institute.shortName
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

        // Determine the institute ID and logo based on entity type
        let instituteIdForLogo: string | undefined;
        let instituteLogo: string | undefined;
        let instituteIdForDean: string | undefined;
        let instituteShortName: string | undefined;

        switch (entityType) {
          case "SECTION":
            // For sections: Section → Curriculum → Program → Institute (for logo)
            const sectionInstitute = entityData?.curriculum?.program?.institute;
            console.log("🔍 Section entity data:", {
              curriculum: entityData?.curriculum,
              program: entityData?.curriculum?.program,
              institute: sectionInstitute,
              instituteShortName: sectionInstitute?.shortName,
              creatorInstituteId
            });
            instituteIdForLogo = sectionInstitute?.id;
            instituteLogo = sectionInstitute?.logoUrl;
            instituteShortName = sectionInstitute?.shortName;
            // For SECTION: Use creator's institute for Dean lookup
            instituteIdForDean = creatorInstituteId || instituteIdForLogo;
            console.log("🎯 Section Dean lookup - using creator's institute:", {
              creatorInstituteId,
              fallbackInstituteId: instituteIdForLogo,
              instituteShortName,
              finalInstituteId: instituteIdForDean
            });
            break;
          case "FACULTY":
            // For faculty: Use faculty's primary institute for logo
            const facultyInstitute = entityData?.institutePrimary || entityData?.institute;
            instituteIdForLogo = facultyInstitute?.id;
            instituteLogo = facultyInstitute?.logoUrl;
            instituteShortName = facultyInstitute?.shortName;
            // For FACULTY: Also use creator's institute for Dean lookup
            instituteIdForDean = creatorInstituteId || instituteIdForLogo;
            console.log("🎯 Faculty Dean lookup - using creator's institute:", {
              creatorInstituteId,
              fallbackInstituteId: instituteIdForLogo,
              instituteShortName,
              finalInstituteId: instituteIdForDean
            });
            break;
          case "ROOM":
            // For rooms: Use room's institute (no creator logic for rooms)
            const roomInstitute = entityData?.institutePrimary;
            instituteIdForLogo = roomInstitute?.id;
            instituteLogo = roomInstitute?.logoUrl;
            instituteShortName = roomInstitute?.shortName;
            instituteIdForDean = instituteIdForLogo;
            break;
        }

        if (instituteIdForDean && instituteShortName) {
          console.log("🎓 === DEAN RESOLUTION FOR PDF ===");
          console.log("🎓 Entity Type:", entityType);
          console.log("🎓 Entity Name:", entityName);
          console.log("🎓 Creator Name:", creatorName);
          console.log("🎓 Creator Institute ID:", creatorInstituteId);
          console.log("🎓 Entity Institute ID:", instituteIdForLogo);
          console.log("🎓 Institute Short Name:", instituteShortName);
          console.log("🎓 Final Institute ID for Dean:", instituteIdForDean);

          try {
            // Pass both institute ID and short name for proper lookup
            const deanInfo = await getDeanForInstitute(instituteIdForDean, instituteShortName);
            deanName = deanInfo.name;
            deanTitle = deanInfo.title;
            console.log("✅ Dean resolved for PDF:", {
              name: deanName,
              title: deanTitle,
              forEntity: entityName,
              instituteUsed: instituteIdForDean,
              instituteShortName
            });
          } catch (error) {
            console.warn("❌ Could not fetch Dean:", error);
          }
        } else {
          console.log("⚠️ No institute ID or short name found for Dean lookup");
        }

        // Use unified PDF generator for all entity types with dynamic logos
        console.log("🎯 Generating PDF with parameters:", {
          entityType,
          hasEntityData: !!entityData,
          scheduleViewItems: scheduleViewItems.length,
          leftLogo: leftLogoUrl || "/brand/print-logo.png",
          rightLogo: instituteLogo || leftLogoUrl || "/brand/print-logo.png"
        });

        // CRITICAL LOG - Final Dean being passed to PDF
        console.log("🚨🚨🚨 FINAL DEAN FOR PDF 🚨🚨🚨", {
          entityType,
          entityName,
          deanName,
          deanTitle,
          instituteIdUsed: instituteIdForDean,
          creatorInstituteId,
          timestamp: new Date().toISOString()
        });

        const pdf = await generateEntitySchedulePDF({
          entityType,
          entityData,
          scheduleView,
          institutionName: institutionName || "Dalubhasaang Politekniko ng Lungsod ng Baliwag",
          departmentName,
          programName,
          leftLogo: leftLogoUrl || "/brand/print-logo.png",
          rightLogo: instituteLogo || leftLogoUrl || "/brand/print-logo.png", // Use institute logo with fallback to same as left
          gridRef: null, // Don't include DOM grid - use only programmatic grid
          preparedBy: {
            name: creatorName,
            title: creatorType === "PROGRAM_ADMIN" ? "Program Administrator" : "Administrative Assistant",
          },
          endorsedBy: {
            name: deanName,
            title: deanTitle,
          },
          approvedBy: {
            name: vpName || "DR. AIDA S. RAMOS",
            title: vpTitle || "VP for Academic Affairs and Research",
          },
        });

        console.log("📄 PDF generated successfully, creating blob...");

        // Open in new window for print preview instead of downloading
        const pdfBlob = pdf.output("blob");
        const pdfUrl = URL.createObjectURL(pdfBlob);

        console.log("🔗 PDF URL created:", pdfUrl);

        const printWindow = window.open(pdfUrl, "_blank");

        if (printWindow) {
          console.log("✅ Print window opened successfully");
          printWindow.addEventListener("load", () => {
            // Automatically trigger print dialog after PDF loads
            setTimeout(() => {
              printWindow.print();
            }, 100);
          });
        } else {
          console.error("❌ Failed to open print window - popup may be blocked");
          // Fallback: download the PDF
          const link = document.createElement("a");
          link.href = pdfUrl;
          link.download = `${entityName.replace(/\s+/g, "_")}_schedule.pdf`;
          link.click();
          toast.info("Popup was blocked. Downloading PDF instead.");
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
      } finally {
        setIsProcessing(false);
      }
    } else {
      // No entity data provided - cannot generate PDF
      toast.error("Entity data not available for PDF export");
      setIsProcessing(false);
    }
  };

  if (schedules.length === 0) {
    return null;
  }

  // Simplified menu for all entity types
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" disabled={isProcessing}>
          {isProcessing ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Printing...
            </>
          ) : (
            <>
              <Printer className="mr-2 h-4 w-4" />
              Print Schedule
            </>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => handleExportPDF(true)} disabled={isProcessing}>
          <Printer className="mr-2 h-4 w-4" />
          Print Schedule (with Overload)
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleExportPDF(false)} disabled={isProcessing}>
          <Printer className="mr-2 h-4 w-4" />
          Print Schedule (without Overload)
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
