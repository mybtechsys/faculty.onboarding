"use client";

import { useRef } from "react";
import { Download, FileText, Printer, Calendar } from "lucide-react";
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
import { generateEntitySchedulePDF } from "@/lib/utils/entity-schedule-pdf";
import { generateRoomSchedulePDF } from "@/lib/utils/room-schedule-pdf";
import { printScheduleBoard } from "@/lib/utils/print-schedule-board";
import { toast } from "sonner";
import type { ScheduleData } from "../data/schema";
import type { ScheduleView, ScheduleViewItem } from "@/lib/types/schedule";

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

  const handleExportRoomPDF = async (format: 'weekly-grid' | 'table') => {
    if (entityData && entityType === "ROOM") {
      try {
        const scheduleViewItems: ScheduleViewItem[] = schedules.map(
          (schedule) => ({
            id: schedule.id,
            day: schedule.day,
            timeSlot: `${schedule.timeFrom}-${schedule.timeTo}`,
            startTime: schedule.timeFrom,
            endTime: schedule.timeTo,
            courseCode: schedule.code || schedule.courseName,
            courseName: schedule.courseName,
            faculty: schedule.facultyName,
            room: schedule.roomName,
            section: schedule.sectionName,
            studentGroup: schedule.studentGroup,
            deliveryMode: schedule.deliveryMode || "Face to Face",
            enrolledStudents: 0,
            capacity: 40,
            units: schedule.units || 0,
          })
        );

        const scheduleView: ScheduleView = {
          entityId: entityData.id,
          entityName: entityData.roomNumber || entityName,
          entityType: "ROOM",
          semester: `${semester.replace(/_/g, " ")} ${academicYear || new Date().getFullYear()}`,
          schedules: scheduleViewItems,
          metadata: {
            totalClasses: schedules.length,
            totalHours: schedules.reduce((total, s) => {
              const start = new Date(`2000-01-01T${s.timeFrom}`);
              const end = new Date(`2000-01-01T${s.timeTo}`);
              return total + (end.getTime() - start.getTime()) / (1000 * 60 * 60);
            }, 0),
            department: "",
          },
        };

        const pdf = await generateRoomSchedulePDF({
          scheduleView,
          roomData: entityData,
          institutionName: "Dalubhasaang Politekniko ng Lungsod ng Baliwag",
          buildingName: entityData.building,
          semester: semester.replace(/_/g, " "),
          academicYear: academicYear || new Date().getFullYear().toString(),
          format: format,
        });

        const filename = `Room_${entityData.roomNumber || entityName}_Schedule_${format}_${academicYear || new Date().getFullYear()}_${semester}.pdf`;
        pdf.save(filename);
        toast.success(`Room schedule exported as PDF (${format === 'weekly-grid' ? 'Weekly Grid' : 'Table'} format)`);
      } catch (error) {
        console.error("Error exporting room schedule:", error);
        toast.error("Failed to export room schedule to PDF");
      }
    }
  };

  const handleExportPDF = async (includeOverload: boolean = true) => {
    // Check if we have entity data for organization header export
    if (entityData && (entityType === "SECTION" || entityType === "FACULTY" || entityType === "ROOM")) {
      try {
        // Filter schedules for faculty if needed
        let filteredSchedules = schedules;
        if (entityType === "FACULTY" && !includeOverload) {
          // Calculate faculty's max regular units based on type
          const maxRegularUnits = entityData.maxRegularUnits || 
            (entityData.type === "PART_TIME" ? 9 : 24);
          
          // Sort schedules by loadSequence or creation date
          const sortedSchedules = [...schedules].sort((a, b) => {
            if (a.loadSequence !== undefined && b.loadSequence !== undefined) {
              return a.loadSequence - b.loadSequence;
            }
            return new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime();
          });
          
          // Keep only regular load schedules (up to max units)
          let totalUnits = 0;
          filteredSchedules = sortedSchedules.filter(schedule => {
            const scheduleUnits = schedule.units || 0;
            if (totalUnits + scheduleUnits <= maxRegularUnits) {
              totalUnits += scheduleUnits;
              return true;
            }
            return false;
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
            deliveryMode: schedule.deliveryMode || schedule.modality || "Regular",
            enrolledStudents: 0,
            capacity: 40,
            units: schedule.units || 0,
          })
        );

        const scheduleView: ScheduleView = {
          entityId: entityData.id,
          entityName: entityName,
          entityType: entityType,
          semester: `${semester.replace(/_/g, " ")} ${academicYear || new Date().getFullYear()}`,
          schedules: scheduleViewItems,
          metadata: {
            totalClasses: filteredSchedules.length,
            totalHours: filteredSchedules.reduce((total, s) => {
              const start = new Date(`2000-01-01T${s.timeFrom}`);
              const end = new Date(`2000-01-01T${s.timeTo}`);
              return total + (end.getTime() - start.getTime()) / (1000 * 60 * 60);
            }, 0),
            department: entityData.curriculum?.program?.name || entityData.department || "",
          },
        };

        // Determine institution and department names based on entity type
        const institutionName = "Dalubhasaang Politekniko ng Lungsod ng Baliwag";
        let departmentName = "";
        let programName = "";

        switch (entityType) {
          case "SECTION":
            departmentName = curriculumDetails?.instituteName || entityData.curriculum?.program?.institute?.name || "Institute of Arts and Sciences";
            programName = curriculumDetails?.programName || entityData.curriculum?.program?.name || "";
            break;
          case "FACULTY":
            departmentName = entityData.department || entityData.institutePrimary?.name || "Department";
            break;
          case "ROOM":
            departmentName = entityData.institutePrimary?.name || "Institute";
            break;
        }

        // Use entity-specific PDF generator for sections, unified for others
        if (entityType === "SECTION") {
          const pdf = await generateSectionSchedulePDF({
            section: entityData,
            scheduleView,
            institutionName,
            departmentName,
            programName,
            leftLogo: "/brand/print-logo.png",
            rightLogo: "/brand/btech-logo.png",
            gridRef: elementRef,
          });
          pdf.save(`${entityName}_Schedule_${academicYear}_${semester}.pdf`);
        } else {
          const pdf = await generateEntitySchedulePDF({
            entityType,
            entityData,
            scheduleView,
            institutionName,
            departmentName,
            programName,
            leftLogo: "/brand/print-logo.png",
            rightLogo: "/brand/btech-logo.png",
            gridRef: elementRef,
          });
          const fileSuffix = entityType === "FACULTY" && !includeOverload ? "_RegularLoad" : "";
          pdf.save(`${entityName}_Schedule_${academicYear || new Date().getFullYear()}_${semester}${fileSuffix}.pdf`);
        }
        
        toast.success("Schedule exported as PDF");
      } catch (error) {
        console.error("Error exporting to PDF:", error);
        toast.error("Failed to export schedule as PDF");
      }
    } else {
      // Fallback to regular PDF export
      if (!elementRef.current) {
        toast.error("Schedule view not available for PDF export");
        return;
      }

      try {
        await exportScheduleToPDF(elementRef, entityName, semester, undefined, "Dalubhasaang Politekniko ng Lungsod ng Baliwag");
        toast.success("Schedule exported to PDF successfully");
      } catch (error) {
        console.error("Error exporting to PDF:", error);
        toast.error("Failed to export schedule to PDF");
      }
    }
  };

  const handlePrintRoom = async (format: 'weekly-grid' | 'table') => {
    if (entityData && entityType === "ROOM") {
      try {
        const scheduleViewItems: ScheduleViewItem[] = schedules.map(
          (schedule) => ({
            id: schedule.id,
            day: schedule.day,
            timeSlot: `${schedule.timeFrom}-${schedule.timeTo}`,
            startTime: schedule.timeFrom,
            endTime: schedule.timeTo,
            courseCode: schedule.code || schedule.courseName,
            courseName: schedule.courseName,
            faculty: schedule.facultyName,
            room: schedule.roomName,
            section: schedule.sectionName,
            studentGroup: schedule.studentGroup,
            deliveryMode: schedule.deliveryMode || "Face to Face",
            enrolledStudents: 0,
            capacity: 40,
            units: schedule.units || 0,
          })
        );

        const scheduleView: ScheduleView = {
          entityId: entityData.id,
          entityName: entityData.roomNumber || entityName,
          entityType: "ROOM",
          semester: `${semester.replace(/_/g, " ")} ${academicYear || new Date().getFullYear()}`,
          schedules: scheduleViewItems,
          metadata: {
            totalClasses: schedules.length,
            totalHours: schedules.reduce((total, s) => {
              const start = new Date(`2000-01-01T${s.timeFrom}`);
              const end = new Date(`2000-01-01T${s.timeTo}`);
              return total + (end.getTime() - start.getTime()) / (1000 * 60 * 60);
            }, 0),
            department: "",
          },
        };

        const pdf = await generateRoomSchedulePDF({
          scheduleView,
          roomData: entityData,
          institutionName: "Dalubhasaang Politekniko ng Lungsod ng Baliwag",
          buildingName: entityData.building,
          semester: semester.replace(/_/g, " "),
          academicYear: academicYear || new Date().getFullYear().toString(),
          format: format,
        });

        // Open print dialog
        const pdfBlob = pdf.output('blob');
        const pdfUrl = URL.createObjectURL(pdfBlob);
        const printWindow = window.open(pdfUrl);
        
        if (printWindow) {
          printWindow.onload = () => {
            printWindow.print();
          };
        }
        
        toast.success(`Preparing room schedule for printing (${format === 'weekly-grid' ? 'Weekly Grid' : 'Table'} format)`);
      } catch (error) {
        console.error("Error printing room schedule:", error);
        toast.error("Failed to print room schedule");
      }
    }
  };

  const handlePrintScheduleBoard = async () => {
    if (entityData && (entityType === "ROOM" || entityType === "FACULTY")) {
      try {
        const scheduleViewItems: ScheduleViewItem[] = schedules.map(
          (schedule) => ({
            id: schedule.id,
            day: schedule.day,
            timeSlot: `${schedule.timeFrom}-${schedule.timeTo}`,
            startTime: schedule.timeFrom,
            endTime: schedule.timeTo,
            courseCode: schedule.code || schedule.courseName,
            courseName: schedule.courseName,
            faculty: schedule.facultyName,
            room: schedule.roomName,
            section: schedule.sectionName,
            studentGroup: schedule.studentGroup,
            deliveryMode: schedule.deliveryMode || "Face to Face",
            enrolledStudents: 0,
            capacity: 40,
            units: schedule.units || 0,
          })
        );

        const scheduleView: ScheduleView = {
          entityId: entityData.id,
          entityName: entityType === "ROOM" ? (entityData.roomNumber || entityName) : entityName,
          entityType: entityType,
          semester: `${semester.replace(/_/g, " ")} ${academicYear || new Date().getFullYear()}`,
          schedules: scheduleViewItems,
          metadata: {
            totalClasses: schedules.length,
            totalHours: schedules.reduce((total, s) => {
              const start = new Date(`2000-01-01T${s.timeFrom}`);
              const end = new Date(`2000-01-01T${s.timeTo}`);
              return total + (end.getTime() - start.getTime()) / (1000 * 60 * 60);
            }, 0),
            department: "",
          },
        };

        await printScheduleBoard({
          scheduleView,
          roomData: entityData,
          semester: semester.replace(/_/g, " "),
          academicYear: academicYear || new Date().getFullYear().toString(),
        });
        
        toast.success("Preparing schedule board for printing (2-page split format)");
      } catch (error) {
        console.error("Error printing schedule board:", error);
        toast.error("Failed to print schedule board");
      }
    }
  };

  const handlePrint = async (includeOverload: boolean = true) => {
    // Use the same logic as Export PDF but open print dialog
    if (entityData && (entityType === "SECTION" || entityType === "FACULTY" || entityType === "ROOM")) {
      try {
        // Filter schedules for faculty if needed (same logic as PDF export)
        let filteredSchedules = schedules;
        if (entityType === "FACULTY" && !includeOverload) {
          const maxRegularUnits = entityData.maxRegularUnits || 
            (entityData.type === "PART_TIME" ? 9 : 24);
          
          const sortedSchedules = [...schedules].sort((a, b) => {
            if (a.loadSequence !== undefined && b.loadSequence !== undefined) {
              return a.loadSequence - b.loadSequence;
            }
            return new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime();
          });
          
          let totalUnits = 0;
          filteredSchedules = sortedSchedules.filter(schedule => {
            const scheduleUnits = schedule.units || 0;
            if (totalUnits + scheduleUnits <= maxRegularUnits) {
              totalUnits += scheduleUnits;
              return true;
            }
            return false;
          });
        }
        
        const scheduleViewItems: ScheduleViewItem[] = filteredSchedules.map((schedule) => ({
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
          deliveryMode: schedule.deliveryMode || schedule.modality || "Regular",
          enrolledStudents: 0,
          capacity: 40,
          units: schedule.units || 0,
        }));

        const scheduleView: ScheduleView = {
          entityId: entityData.id,
          entityName: entityName,
          entityType: entityType,
          semester: `${semester.replace(/_/g, " ")} ${academicYear || new Date().getFullYear()}`,
          schedules: scheduleViewItems,
          metadata: {
            totalClasses: filteredSchedules.length,
            totalHours: filteredSchedules.reduce((total, s) => {
              const start = new Date(`2000-01-01T${s.timeFrom}`);
              const end = new Date(`2000-01-01T${s.timeTo}`);
              return total + (end.getTime() - start.getTime()) / (1000 * 60 * 60);
            }, 0),
            department: entityData.curriculum?.program?.name || entityData.department || "",
          },
        };

        // Determine institution and department names based on entity type
        const institutionName = "Dalubhasaang Politekniko ng Lungsod ng Baliwag";
        let departmentName = "";
        let programName = "";

        switch (entityType) {
          case "SECTION":
            departmentName = curriculumDetails?.instituteName || entityData.curriculum?.program?.institute?.name || "Institute of Arts and Sciences";
            programName = curriculumDetails?.programName || entityData.curriculum?.program?.name || "";
            break;
          case "FACULTY":
            departmentName = entityData.department || entityData.institutePrimary?.name || "Department";
            break;
          case "ROOM":
            departmentName = entityData.institutePrimary?.name || "Institute";
            break;
        }

        let pdf;
        
        // Use entity-specific PDF generator for sections, unified for others
        if (entityType === "SECTION") {
          pdf = await generateSectionSchedulePDF({
            section: entityData,
            scheduleView,
            institutionName,
            departmentName,
            programName,
            leftLogo: "/brand/print-logo.png",
            rightLogo: "/brand/btech-logo.png",
            gridRef: elementRef,
          });
        } else {
          pdf = await generateEntitySchedulePDF({
            entityType,
            entityData,
            scheduleView,
            institutionName,
            departmentName,
            programName,
            leftLogo: "/brand/print-logo.png",
            rightLogo: "/brand/btech-logo.png",
            gridRef: elementRef,
          });
        }

        // Open print dialog directly
        pdf.autoPrint();
        const pdfBlob = pdf.output('blob');
        const pdfUrl = URL.createObjectURL(pdfBlob);
        window.open(pdfUrl, '_blank');
        
        toast.success("Opening print preview...");
      } catch (error) {
        console.error("Error generating printable schedule:", error);
        toast.error("Failed to generate printable schedule");
      }
    } else {
      // Fallback to regular print
      try {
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
          enrolledStudents: 0,
          capacity: 0,
          units: schedule.units,
          status: schedule.scheduleStatus,
        }));

        generatePrintableSchedule(scheduleViewItems, entityName, semester, "Dalubhasaang Politekniko ng Lungsod ng Baliwag");
        toast.success("Opening print preview...");
      } catch (error) {
        console.error("Error generating printable schedule:", error);
        toast.error("Failed to generate printable schedule");
      }
    }
  };

  if (schedules.length === 0) {
    return null;
  }

  // For room or faculty schedules, return both buttons in a fragment
  if (entityType === "ROOM" || entityType === "FACULTY") {
    return (
      <>
        <Button variant="outline" size="sm" onClick={handlePrintScheduleBoard}>
          <Calendar className="mr-2 h-4 w-4" />
          Print Schedule Board
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm">
              <Download className="mr-2 h-4 w-4" />
              Export
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {entityType === "FACULTY" ? (
              <>
                <DropdownMenuItem onClick={() => handleExportPDF(true)}>
                  <FileText className="mr-2 h-4 w-4" />
                  Export Full Schedule PDF (with Overload)
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleExportPDF(false)}>
                  <FileText className="mr-2 h-4 w-4" />
                  Export Regular Load PDF (without Overload)
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleExportCSV}>
                  <Download className="mr-2 h-4 w-4" />
                  Export as CSV
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handlePrint(true)}>
                  <Printer className="mr-2 h-4 w-4" />
                  Print Full Schedule (with Overload)
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handlePrint(false)}>
                  <Printer className="mr-2 h-4 w-4" />
                  Print Regular Load (without Overload)
                </DropdownMenuItem>
              </>
            ) : (
              <>
                <DropdownMenuItem onClick={() => handleExportRoomPDF('weekly-grid')}>
                  <FileText className="mr-2 h-4 w-4" />
                  Export Weekly Grid PDF (for posting)
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleExportRoomPDF('table')}>
                  <FileText className="mr-2 h-4 w-4" />
                  Export Table Format PDF
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleExportCSV}>
                  <Download className="mr-2 h-4 w-4" />
                  Export as CSV
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handlePrintRoom('weekly-grid')}>
                  <Printer className="mr-2 h-4 w-4" />
                  Print Weekly Grid (for posting)
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handlePrintRoom('table')}>
                  <Printer className="mr-2 h-4 w-4" />
                  Print Table Format
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </>
    );
  }

  // For other entity types (SECTION), return the standard dropdown menu
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm">
          <Download className="mr-2 h-4 w-4" />
          Export
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => handleExportPDF(true)}>
          <FileText className="mr-2 h-4 w-4" />
          Export as PDF (with organization info)
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleExportCSV}>
          <Download className="mr-2 h-4 w-4" />
          Export as CSV
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handlePrint(true)}>
          <Printer className="mr-2 h-4 w-4" />
          Print Schedule
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}