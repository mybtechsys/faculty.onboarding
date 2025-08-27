"use client";

import { Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { printScheduleBoard } from "@/lib/utils/print-schedule-board";
import { toast } from "sonner";
import type { ScheduleData } from "../../data/schema";
import type { ScheduleView, ScheduleViewItem } from "@/lib/types/schedule";

interface PrintScheduleBoardProps {
  schedules: ScheduleData[];
  entityName: string;
  semester?: string;
  entityType?: "SECTION" | "FACULTY" | "ROOM";
  entityData?: Record<string, any>;
  academicYear?: string;
}

export function PrintScheduleBoard({ 
  schedules, 
  entityName, 
  semester = "Current",
  entityType = "ROOM",
  entityData,
  academicYear
}: PrintScheduleBoardProps) {
  
  const handlePrintScheduleBoard = async () => {
    if (!entityData) {
      toast.error("Entity data not available for printing");
      return;
    }

    if (entityType !== "ROOM" && entityType !== "FACULTY") {
      toast.error("Schedule board printing is only available for rooms and faculty");
      return;
    }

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
          isOverload: schedule.isOverload || false,
          modality: schedule.modality || "FACE_TO_FACE",
          setType: schedule.setType,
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
  };

  // Only show the button for ROOM or FACULTY entity types
  if (entityType !== "ROOM" && entityType !== "FACULTY") {
    return null;
  }

  // Don't show if no schedules
  if (schedules.length === 0) {
    return null;
  }

  return (
    <Button variant="outline" size="sm" onClick={handlePrintScheduleBoard}>
      <Calendar className="mr-2 h-4 w-4" />
      Print Schedule Board
    </Button>
  );
}