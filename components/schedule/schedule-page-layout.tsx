"use client";

import React, { useRef, useState } from "react";
import { WeeklyScheduleGrid, ScheduleItem } from "./weekly-schedule-grid";
import { Button } from "@/components/ui/button";
import {
  ArrowLeft,
  FileText,
  Printer,
  Hash,
  Clock,
  Calendar,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { ScheduleView } from "@/lib/types/schedule";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  exportScheduleToCSV,
  exportScheduleToPDF,
  generatePrintableSchedule,
} from "@/lib/utils/schedule-export";
import {
  ScheduleSettingsDialog,
  ScheduleSettings,
} from "./schedule-settings-dialog";

interface SchedulePageLayoutProps {
  scheduleData: ScheduleView;
  backUrl: string;
  customPrintHandler?: () => void;
}

export function SchedulePageLayout({
  scheduleData,
  backUrl,
  customPrintHandler,
}: SchedulePageLayoutProps) {
  const router = useRouter();
  const tableRef = useRef<HTMLDivElement>(null);
  const scheduleGridRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = React.useState(false);
  const [scheduleSettings, setScheduleSettings] =
    React.useState<ScheduleSettings | null>(null);

  const getEntityTypeLabel = () => {
    switch (scheduleData.entityType) {
      case "FACULTY":
        return "Faculty";
      case "ROOM":
        return "Room";
      case "SECTION":
        return "Section";
      default:
        return "Entity";
    }
  };

  const transformSchedulesToGridFormat = (): ScheduleItem[] => {
    const colors = [
      "bg-blue-50 border-blue-500 text-blue-900",
      "bg-emerald-50 border-emerald-500 text-emerald-900",
      "bg-purple-50 border-purple-500 text-purple-900",
      "bg-amber-50 border-amber-500 text-amber-900",
      "bg-rose-50 border-rose-500 text-rose-900",
      "bg-cyan-50 border-cyan-500 text-cyan-900",
      "bg-indigo-50 border-indigo-500 text-indigo-900",
      "bg-teal-50 border-teal-500 text-teal-900",
    ];

    const courseColorMap = new Map<string, string>();
    let colorIndex = 0;

    return scheduleData.schedules.map((schedule, index) => {
      const courseKey = schedule.courseCode || schedule.courseName || "";

      if (!courseColorMap.has(courseKey)) {
        courseColorMap.set(courseKey, colors[colorIndex % colors.length]);
        colorIndex++;
      }

      return {
        id: schedule.id || `${schedule.day}-${schedule.startTime}-${index}`,
        day: schedule.day as ScheduleItem["day"],
        startTime: schedule.startTime,
        endTime: schedule.endTime,
        title: schedule.courseCode || schedule.courseName || "Class",
        subtitle: schedule.section,
        location: schedule.room,
        color: courseColorMap.get(courseKey),
        // Additional data for popover
        courseName: schedule.courseName,
        faculty: schedule.faculty,
        enrolledStudents: schedule.enrolledStudents,
        capacity: schedule.capacity,
        deliveryMode: schedule.deliveryMode,
      } as ScheduleItem & any;
    });
  };

  const handleExportCSV = () => {
    exportScheduleToCSV(
      scheduleData.schedules,
      scheduleData.entityName,
      scheduleData.semester
    );
  };

  const handleExportPDF = async () => {
    try {
      setIsExporting(true);

      // Get settings from localStorage
      let settings = null;
      try {
        const savedSettings = localStorage.getItem("scheduleSettings");
        if (savedSettings) {
          settings = JSON.parse(savedSettings);
        }
      } catch (error) {
        console.error("Failed to load settings:", error);
      }

      await exportScheduleToPDF(
        scheduleGridRef,
        scheduleData.entityName,
        scheduleData.semester,
        settings
      );
    } catch (error) {
      console.error("Failed to export PDF:", error);
    } finally {
      setIsExporting(false);
    }
  };

  const handlePrint = () => {
    if (customPrintHandler) {
      customPrintHandler();
    } else {
      generatePrintableSchedule(
        scheduleData.schedules,
        scheduleData.entityName,
        scheduleData.semester
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.push(backUrl)}
            className="shrink-0"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold">
              {scheduleData.entityName} Schedule
            </h1>
            <p className="text-sm text-muted-foreground">
              {getEntityTypeLabel()} Schedule for {scheduleData.semester}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <ScheduleSettingsDialog onSettingsChange={setScheduleSettings} />
          <Button variant="outline" size="sm" onClick={handleExportCSV}>
            <FileText className="h-4 w-4 mr-2" />
            CSV
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportPDF}
            disabled={isExporting}
          >
            <FileText className="h-4 w-4 mr-2" />
            {isExporting ? "Exporting..." : "PDF"}
          </Button>
          <Button variant="outline" size="sm" onClick={handlePrint}>
            <Printer className="h-4 w-4 mr-2" />
            Print
          </Button>
        </div>
      </div>

      {/* Metadata Cards */}
      {scheduleData.metadata && (
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total Classes
              </CardTitle>
              <Hash className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {scheduleData.metadata.totalClasses}
              </div>
              <p className="text-xs text-muted-foreground">Active classes</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Hours</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {scheduleData.metadata.totalHours}
              </div>
              <p className="text-xs text-muted-foreground">
                Teaching hours per week
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {scheduleData.metadata.department ? "Department" : "Location"}
              </CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {scheduleData.metadata.department ||
                  scheduleData.metadata.primaryLocation ||
                  "N/A"}
              </div>
              <p className="text-xs text-muted-foreground">
                {scheduleData.metadata.department
                  ? "Primary department"
                  : "Primary location"}
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Schedule Grid */}
      <div ref={scheduleGridRef}>
        <WeeklyScheduleGrid
          schedules={transformSchedulesToGridFormat()}
          startHour={7}
          endHour={21}
          showWeekend={false}
        />
      </div>
    </div>
  );
}
