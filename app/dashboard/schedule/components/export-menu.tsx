"use client";

import { useRef } from "react";
import { Download, FileDown, Printer } from "lucide-react";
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
import { toast } from "sonner";
import type { ScheduleData } from "../data/schema";

interface ExportMenuProps {
  schedules: ScheduleData[];
  entityName: string;
  semester?: string;
  gridRef?: React.RefObject<HTMLDivElement>;
}

export function ExportMenu({ 
  schedules, 
  entityName, 
  semester = "Current", 
  gridRef 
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
        <DropdownMenuItem onClick={handleExportCSV}>
          <FileDown className="mr-2 h-4 w-4" />
          Export as CSV
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleExportPDF}>
          <FileDown className="mr-2 h-4 w-4" />
          Export as PDF
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handlePrint}>
          <Printer className="mr-2 h-4 w-4" />
          Print Schedule
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}