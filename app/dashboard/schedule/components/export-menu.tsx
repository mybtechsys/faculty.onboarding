"use client";

import { useRef } from "react";
import { Download, FileText, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  exportScheduleToCSV,
  exportScheduleToPDF,
  generatePrintableSchedule,
} from "@/lib/utils/schedule-export";
import { generateSectionSchedulePDF } from "@/lib/utils/section-schedule-pdf";
import { toast } from "sonner";
import type { ScheduleData } from "../data/schema";
import type { ScheduleView, ScheduleViewItem } from "@/lib/types/schedule";

interface ExportMenuProps {
  schedules: ScheduleData[];
  entityName: string;
  semester?: string;
  gridRef?: React.RefObject<HTMLDivElement>;
  entityType?: "SECTION" | "FACULTY" | "ROOM";
  entityData?: any; // Section, Faculty, or Room data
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
  curriculumDetails
}: ExportMenuProps) {
  const defaultGridRef = useRef<HTMLDivElement>(null);
  const elementRef = gridRef || defaultGridRef;

  const handleExportCSV = () => {
    try {
      // Convert ScheduleData to ScheduleViewItem format for export
      const scheduleViewItems = schedules.map(schedule => ({
        id: schedule.id,
        day: schedule.day,
        startTime: schedule.timeFrom,
        endTime: schedule.timeTo,
        courseCode: schedule.code || "",
        courseName: schedule.courseName || "",
        section: schedule.sectionId || "",
        room: schedule.roomName || "",
        faculty: schedule.facultyName || "",
        deliveryMode: schedule.deliveryMode || "",
        enrolledStudents: 0, // Not available in Schedule interface
        capacity: 0, // Not available in Schedule interface
        units: schedule.units,
        status: schedule.scheduleStatus,
      }));

      exportScheduleToCSV(scheduleViewItems, entityName, semester);
      toast.success("Schedule exported to CSV successfully");
    } catch (error) {
      console.error("Error exporting to CSV:", error);
      toast.error("Failed to export schedule to CSV");
    }
  };

  const handleExportPDF = async () => {
    // Use the new PDF export with organization info
    if (entityType === "SECTION" && entityData) {
      try {
        const scheduleViewItems: ScheduleViewItem[] = schedules.map((schedule) => ({
          id: schedule.id,
          day: schedule.day,
          timeSlot: `${schedule.timeFrom}-${schedule.timeTo}`,
          startTime: schedule.timeFrom,
          endTime: schedule.timeTo,
          courseCode: schedule.code || "",
          courseName: schedule.courseName || "",
          faculty: schedule.facultyName || "TBA",
          room: schedule.roomName || "TBA",
          section: entityName,
          deliveryMode: schedule.deliveryMode || schedule.modality || "Regular",
          enrolledStudents: 0,
          capacity: 40,
          units: schedule.units || 0,
        }));

        const scheduleView: ScheduleView = {
          entityId: entityData.id,
          entityName: entityName,
          entityType: "SECTION",
          semester: `${semester} ${academicYear || new Date().getFullYear()}`,
          schedules: scheduleViewItems,
          metadata: {
            totalClasses: schedules.length,
            totalHours: schedules.reduce((total, s) => {
              const start = new Date(`2000-01-01T${s.timeFrom}`);
              const end = new Date(`2000-01-01T${s.timeTo}`);
              return total + (end.getTime() - start.getTime()) / (1000 * 60 * 60);
            }, 0),
            department: entityData.curriculum?.program?.name || "",
          },
        };

        const instituteName = curriculumDetails?.instituteName || "Institute of Arts and Sciences";

        const pdf = await generateSectionSchedulePDF({
          section: entityData,
          scheduleView,
          institutionName: "Dalubhasaang Politekniko ng Lungsod ng Baliwag",
          departmentName: instituteName,
          programName: curriculumDetails?.programName || entityData.curriculum?.program?.name || "Program Name",
          leftLogo: "/brand/print-logo.png",
          rightLogo: "/brand/btech-logo.png",
        });

        pdf.save(`${entityName}_Schedule_${academicYear}_${semester}.pdf`);
        toast.success("Schedule exported to PDF successfully");
      } catch (error) {
        console.error("Error exporting to PDF:", error);
        toast.error("Failed to export schedule to PDF");
      }
    } else {
      // Fallback to regular PDF export for non-section entities
      if (!elementRef.current) {
        toast.error("Schedule view not available for PDF export");
        return;
      }

      try {
        await exportScheduleToPDF(elementRef, entityName, semester, undefined, "Rizal State University");
        toast.success("Schedule exported to PDF successfully");
      } catch (error) {
        console.error("Error exporting to PDF:", error);
        toast.error("Failed to export schedule to PDF");
      }
    }
  };

  const handlePrint = () => {
    try {
      // Convert ScheduleData to ScheduleViewItem format for export
      const scheduleViewItems = schedules.map(schedule => ({
        id: schedule.id,
        day: schedule.day,
        startTime: schedule.timeFrom,
        endTime: schedule.timeTo,
        courseCode: schedule.code || "",
        courseName: schedule.courseName || "",
        section: schedule.sectionId || "",
        room: schedule.roomName || "",
        faculty: schedule.facultyName || "",
        deliveryMode: schedule.deliveryMode || "",
        enrolledStudents: 0, // Not available in Schedule interface
        capacity: 0, // Not available in Schedule interface
        units: schedule.units,
        status: schedule.scheduleStatus,
      }));

      generatePrintableSchedule(scheduleViewItems, entityName, semester, "Rizal State University");
      toast.success("Opening print preview...");
    } catch (error) {
      console.error("Error generating printable schedule:", error);
      toast.error("Failed to generate printable schedule");
    }
  };

  if (schedules.length === 0) {
    return null;
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm">
          <Download className="mr-2 h-4 w-4" />
          Export
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={handleExportPDF}>
          <FileText className="mr-2 h-4 w-4" />
          Export as PDF (with organization info)
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleExportCSV}>
          <Download className="mr-2 h-4 w-4" />
          Export as CSV
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handlePrint}>
          <Printer className="mr-2 h-4 w-4" />
          Print Schedule
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}