"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Mail,
  GraduationCap,
  BadgeCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FacultyScheduleSection } from "@/app/dashboard/faculty/[facultyId]/components/faculty-schedule-section";
import { useProgramAdminFacultyById } from "../hooks/use-program-admin-faculty";
import {
  getMaxRegularUnits,
  getLoadStatusMessage,
} from "@/lib/utils/faculty-load";
import { useQueryClient } from "@tanstack/react-query";
import { useActiveEffectivityYears } from "@/app/dashboard/settings/effectivity-years/hooks/use-effectivity-years";
import { useScheduleData } from "@/components/schedule/hooks/use-schedule-data";
import {
  ALL_SEMESTERS,
  SemesterFilter,
  toSemesterParam,
} from "@/components/schedule/semester-filter";
import { useMemo } from "react";

export default function FacultySchedulePage() {
  const router = useRouter();
  const params = useParams();
  const facultyId = params.id as string;
  const queryClient = useQueryClient();
  const [selectedAcademicYear, setSelectedAcademicYear] = useState<string>("");
  const [selectedSemester, setSelectedSemester] = useState<string>(ALL_SEMESTERS);

  // Invalidate schedule query when page loads to refresh data
  useEffect(() => {
    // Invalidate the schedule view query to force refresh
    queryClient.invalidateQueries({
      queryKey: ["/api/schedules/view", "faculty", facultyId],
    });
  }, [facultyId, queryClient]);

  // Fetch faculty details from backend
  const {
    data: facultyData,
    isLoading: isLoadingFaculty,
    error: facultyError,
  } = useProgramAdminFacultyById(facultyId);
  const faculty = facultyData?.data;

  // Fetch effectivity years for academic year filter
  const { data: effectivityYears = [], isLoading: yearsLoading } =
    useActiveEffectivityYears();

  // Auto-select current academic year
  useEffect(() => {
    if (!selectedAcademicYear && effectivityYears.length > 0) {
      const currentYear = effectivityYears.find((year) => year.isCurrent);
      if (currentYear) {
        setSelectedAcademicYear(currentYear.yearRange);
      }
    }
  }, [effectivityYears, selectedAcademicYear]);

  // Fetch schedule data for the selected academic year
  const { data: scheduleData } = useScheduleData({
    type: "faculty",
    entityId: facultyId,
    academicYear: selectedAcademicYear,
    semester: toSemesterParam(selectedSemester),
  });

  // Calculate teaching load based on schedules for selected academic year
  const {
    currentUnits,
    maxRegularUnits,
    overloadUnits,
    loadPercentage,
    isOverloaded,
  } = useMemo(() => {
    const maxUnits =
      faculty?.maxRegularUnits ||
      getMaxRegularUnits(faculty?.type || "FULL_TIME");

    // If we have schedule data, calculate units from schedules
    if (scheduleData?.schedules && scheduleData.schedules.length > 0) {
      const totalUnits = scheduleData.schedules.reduce((sum, schedule) => {
        return sum + (schedule.units || 0);
      }, 0);

      const overload = totalUnits > maxUnits ? totalUnits - maxUnits : 0;
      const isOver = totalUnits > maxUnits;
      const percentage = (totalUnits / maxUnits) * 100;

      return {
        currentUnits: totalUnits,
        maxRegularUnits: maxUnits,
        overloadUnits: overload,
        loadPercentage: percentage,
        isOverloaded: isOver,
      };
    }

    // If no schedules for selected year, show 0 units
    return {
      currentUnits: 0,
      maxRegularUnits: maxUnits,
      overloadUnits: 0,
      loadPercentage: 0,
      isOverloaded: false,
    };
  }, [scheduleData, faculty?.maxRegularUnits, faculty?.type]);

  // Loading state
  if (isLoadingFaculty) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-96 w-full" />
        </div>
      </div>
    );
  }

  // Error state
  if (facultyError || !faculty) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => router.push("/program-administrator/faculty")}
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div className="text-center py-12">
              <p className="text-destructive">
                Failed to load faculty information. Please try again.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Format designation for display
  const formatDesignation = (designation?: string) => {
    if (!designation || designation === "FACULTY") {
      return "Faculty";
    }
    return designation
      .split("_")
      .map((word) => word.charAt(0) + word.slice(1).toLowerCase())
      .join(" ");
  };

  // Format faculty type for display
  const formatFacultyType = (type?: string) => {
    if (!type) return "N/A";

    switch (type) {
      case "FULL_TIME":
        return "Full Time";
      case "PART_TIME":
        return "Part Time";
      case "GUEST_LECTURER":
        return "Guest Lecturer";
      case "CASUAL":
        return "Casual";
      case "PERMANENT":
        return "Permanent";
      default:
        return type;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => router.push("/program-administrator/faculty")}
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <div className="flex items-center gap-4">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Calendar className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h1 className="text-xl font-semibold">Faculty Details</h1>
                  <p className="text-sm text-muted-foreground">
                    View faculty information and schedule
                  </p>
                </div>
              </div>
            </div>

            {/* Academic Year Filter */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium">Academic Year Filter</label>
              <Select
                value={selectedAcademicYear}
                onValueChange={setSelectedAcademicYear}
                disabled={yearsLoading || effectivityYears.length === 0}
              >
                <SelectTrigger className="w-[200px]">
                  <SelectValue placeholder="Select year..." />
                </SelectTrigger>
                <SelectContent>
                  {effectivityYears.map((year) => (
                    <SelectItem key={year.id} value={year.yearRange}>
                      {year.yearRange}
                      {year.isCurrent && " (Current)"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Semester Filter */}
            <SemesterFilter
              value={selectedSemester}
              onValueChange={setSelectedSemester}
            />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        {/* Faculty Info Card with Gradient Header */}
        <Card className="overflow-hidden">
          <div className="bg-gradient-to-r from-primary/5 to-primary/10 px-6 py-4">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-3">
                  <h2 className="text-2xl font-bold">{faculty.name}</h2>
                  <Badge
                    variant={
                      faculty.status === "ACTIVE" ? "success" : "destructive"
                    }
                  >
                    {faculty.status}
                  </Badge>
                </div>
                <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-muted-foreground">
                  {faculty.employeeNumber && (
                    <div className="flex items-center gap-1">
                      <BadgeCheck className="h-3 w-3" />
                      <span className="font-mono">
                        {faculty.employeeNumber}
                      </span>
                    </div>
                  )}
                  {faculty.designation && (
                    <span>{formatDesignation(faculty.designation)}</span>
                  )}
                  {faculty.email && (
                    <div className="flex items-center gap-1">
                      <Mail className="h-3 w-3" />
                      <span>{faculty.email}</span>
                    </div>
                  )}
                  {faculty.type && (
                    <Badge variant="outline" className="text-xs">
                      {formatFacultyType(faculty.type)}
                    </Badge>
                  )}
                  {faculty.degreeLevel && (
                    <div className="flex items-center gap-1">
                      <GraduationCap className="h-3 w-3" />
                      <span>
                        {faculty.degreeLevel
                          .replace(/_/g, " ")
                          .toLowerCase()
                          .replace(/\b\w/g, (l) => l.toUpperCase())}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Teaching Load Summary */}
              <div className="flex items-center gap-6">
                <div className="text-right">
                  <p className="text-2xl font-bold">
                    {currentUnits}/{maxRegularUnits}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Teaching Units
                  </p>
                </div>
                {isOverloaded && (
                  <Badge variant="warning" className="h-fit">
                    +{overloadUnits} Overload
                  </Badge>
                )}
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mt-4">
              <Progress
                value={Math.min(loadPercentage, 100)}
                className={`h-2 ${isOverloaded ? "[&>div]:bg-warning" : ""}`}
              />
              <p className="text-xs text-muted-foreground mt-1">
                {getLoadStatusMessage(
                  currentUnits,
                  faculty.type || "FULL_TIME"
                )}
              </p>
            </div>
          </div>
        </Card>

        {/* Schedule Section */}
        {/* No onSemesterChange here on purpose - this page renders its own SemesterFilter above,
            and passing the callback would give the section a second, competing dropdown. */}
        <FacultyScheduleSection
          facultyId={faculty.id}
          facultyName={faculty.name}
          department={faculty.department}
          facultyData={faculty}
          academicYear={selectedAcademicYear}
          semester={selectedSemester}
        />
      </div>
    </div>
  );
}
