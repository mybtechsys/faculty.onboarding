"use client";

import { useState, useEffect } from "react";
import { useFacultyById } from "../hooks/use-faculty";
import { FacultyScheduleSection } from "./components/faculty-schedule-section";
import { ALL_SEMESTERS, toSemesterParam } from "@/components/schedule/semester-filter";
import { useFacultyLoad } from "../hooks/use-faculty-load";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import {
  AlertCircle,
  Mail,
  FileQuestion,
  Home,
  ArrowLeft,
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getMaxRegularUnits, getLoadStatusMessage } from "@/lib/utils/faculty-load";
import { DegreeLevelLabel } from "@/components/mappers";
import { useActiveEffectivityYears } from "@/app/dashboard/settings/effectivity-years/hooks/use-effectivity-years";

interface FacultyDetailClientProps {
  facultyId: string;
}

export default function FacultyDetailClient({
  facultyId,
}: FacultyDetailClientProps) {
  const [selectedAcademicYear, setSelectedAcademicYear] = useState<string>("");
  // Defaults to ALL so the view keeps showing everything until someone narrows it down - there is
  // no "current semester" flag anywhere to auto-select from the way effectivity years have isCurrent.
  const [selectedSemester, setSelectedSemester] = useState<string>(ALL_SEMESTERS);

  const {
    data: faculty,
    isLoading: facultyLoading,
    error: facultyError,
  } = useFacultyById(facultyId);

  // Fetch effectivity years for academic year filter
  const { data: effectivityYears = [], isLoading: yearsLoading } = useActiveEffectivityYears();

  // Auto-select current academic year
  useEffect(() => {
    if (!selectedAcademicYear && effectivityYears.length > 0) {
      const currentYear = effectivityYears.find((year) => year.isCurrent);
      if (currentYear) {
        setSelectedAcademicYear(currentYear.yearRange);
      }
    }
  }, [effectivityYears, selectedAcademicYear]);

  // The header has to describe the same term as the schedule grid below it. faculty.currentLoadUnits
  // is a single stored column that only reflects whichever term was recomputed last, so a faculty
  // teaching in both the 2nd semester and summer of one year showed the year total (18) above a grid
  // listing just the semester (12). This endpoint recomputes from the schedules in the selected term.
  // Must stay above the early returns below - moving it down changes the hook order between renders.
  const { data: termLoad } = useFacultyLoad(
    facultyId,
    selectedAcademicYear,
    toSemesterParam(selectedSemester)
  );

  // Show loading state
  if (facultyLoading) {
    return (
      <div className="space-y-6">
        {/* Concise Faculty Info Skeleton */}
        <Card className="overflow-hidden">
          <div className="bg-gradient-to-r from-primary/5 to-primary/10 px-6 py-4">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-3">
                  <Skeleton className="h-8 w-48" />
                  <Skeleton className="h-5 w-16" />
                </div>
                <div className="flex items-center gap-4 mt-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="h-4 w-20" />
                </div>
              </div>
              <div className="flex items-center gap-6">
                <div>
                  <Skeleton className="h-8 w-16" />
                  <Skeleton className="h-3 w-20 mt-1" />
                </div>
              </div>
            </div>
            <div className="mt-4">
              <Skeleton className="h-2 w-full" />
              <Skeleton className="h-3 w-32 mt-1" />
            </div>
          </div>
        </Card>
        
        {/* Schedule Section Skeleton */}
        <Skeleton className="h-96" />
      </div>
    );
  }

  // Show error state
  if (facultyError) {
    // Check if it's a 404 error
    const is404 =
      facultyError.message?.includes("404") ||
      facultyError.response?.status === 404;

    if (is404) {
      return (
        <div className="container max-w-2xl py-10">
          <Card className="p-8">
            <div className="flex flex-col items-center space-y-6 text-center">
              <div className="relative">
                <FileQuestion className="h-20 w-20 text-muted-foreground/50" />
                <div className="absolute -bottom-2 -right-2 h-8 w-8 rounded-full bg-destructive/10 flex items-center justify-center">
                  <span className="text-lg font-bold text-destructive">!</span>
                </div>
              </div>

              <div className="space-y-2">
                <h1 className="text-3xl font-bold tracking-tighter">
                  Faculty Not Found
                </h1>
                <p className="text-muted-foreground max-w-[400px] mx-auto">
                  The faculty member you're looking for doesn't exist or may
                  have been removed from the system.
                </p>
              </div>

              <div className="flex gap-4">
                <Button variant="outline" asChild>
                  <Link href="/dashboard/faculty">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Faculty
                  </Link>
                </Button>

                <Button asChild>
                  <Link href="/dashboard">
                    <Home className="mr-2 h-4 w-4" />
                    Dashboard
                  </Link>
                </Button>
              </div>
            </div>
          </Card>
        </div>
      );
    }

    // Other errors
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          Failed to load faculty information. Please try again later.
        </AlertDescription>
      </Alert>
    );
  }

  if (!faculty) {
    notFound();
  }

  // Calculate load information with safe defaults
  const facultyType = faculty.type || "FULL_TIME";

  // Fall back to the stored values only while the request is in flight - never silently, so a
  // failed load shows the old number rather than a misleading zero.
  const currentUnits = termLoad?.currentLoadUnits ?? faculty.currentLoadUnits ?? 0;
  const maxRegularUnits =
    termLoad?.maxRegularUnits ?? faculty.maxRegularUnits ?? getMaxRegularUnits(facultyType);
  const overloadUnits = termLoad?.overloadUnits ?? faculty.overloadUnits ?? 0;
  const loadPercentage = maxRegularUnits > 0 ? (currentUnits / maxRegularUnits) * 100 : 0;
  const isOverloaded = termLoad?.isOverloaded ?? faculty.isOverloaded ?? (currentUnits > maxRegularUnits);

  // Format designation for display
  const formatDesignation = (designation: string) => {
    if (!designation) return null;
    return designation.replace(/_/g, " ").toLowerCase().replace(/\b\w/g, l => l.toUpperCase());
  };

  // Format faculty type for display
  const formatFacultyType = (type: string) => {
    const typeMap: Record<string, string> = {
      "FULL_TIME": "Full Time",
      "PART_TIME": "Part Time",
      "GUEST_LECTURER": "Guest Lecturer",
      "PERMANENT": "Permanent",
      "CASUAL": "Casual"
    };
    return typeMap[type] || type?.replace(/_/g, " ");
  };

  return (
    <div className="space-y-6">
      {/* Concise Faculty Info with Teaching Load */}
      <Card className="overflow-hidden">
        <div className="bg-gradient-to-r from-primary/5 to-primary/10 px-6 py-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold">{faculty.name || "Unknown Faculty"}</h1>
                {faculty.status && (
                  <Badge variant={faculty.status === "ACTIVE" ? "success" : "destructive"}>
                    {faculty.status}
                  </Badge>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-4 mt-2 text-sm">
                {faculty.designation && (
                  <span className="font-medium text-foreground">
                    {formatDesignation(faculty.designation)}
                  </span>
                )}
                {(faculty.institutePrimary?.name || faculty.institutePrimary?.shortName) && (
                  <span className="text-muted-foreground">
                    {faculty.institutePrimary.name || faculty.institutePrimary.shortName}
                    <span className="text-xs ml-1">(Primary)</span>
                  </span>
                )}
                {(faculty.instituteTagged?.name || faculty.instituteTagged?.shortName) && (
                  <span className="text-muted-foreground">
                    {faculty.instituteTagged.name || faculty.instituteTagged.shortName}
                    <span className="text-xs ml-1">(Secondary)</span>
                  </span>
                )}
                {faculty.employeeNumber && (
                  <span className="text-muted-foreground">
                    ID: {faculty.employeeNumber}
                  </span>
                )}
                {faculty.email && (
                  <div className="flex items-center gap-1 text-muted-foreground">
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
                  <DegreeLevelLabel value={faculty.degreeLevel} />
                )}
              </div>
            </div>
            
            {/* Teaching Load Summary */}
            <div className="flex items-center gap-6">
              <div className="text-right">
                <p className="text-2xl font-bold">
                  {currentUnits}/{maxRegularUnits}
                </p>
                <p className="text-xs text-muted-foreground">Teaching Units</p>
              </div>
              {isOverloaded && overloadUnits > 0 && (
                <Badge variant="warning" className="h-fit">
                  +{overloadUnits} Overload
                </Badge>
              )}
              {faculty.hasUserAccount && (
                <Badge variant="success" className="h-fit">
                  Has Account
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
              {getLoadStatusMessage(currentUnits, faculty.type || "FULL_TIME")}
            </p>
          </div>
        </div>
      </Card>

      {/* Additional Faculty Information */}
      {(faculty.reportsTo || faculty.instituteTagged || faculty.citation) && (
        <Card>
          <div className="px-6 py-4 space-y-3">
            {faculty.reportsTo && (
              <div className="flex items-start gap-3">
                <span className="text-sm font-medium text-muted-foreground min-w-[120px]">Reports To:</span>
                <span className="text-sm">{faculty.reportsTo}</span>
              </div>
            )}
            {faculty.instituteTagged && (
              <div className="flex items-start gap-3">
                <span className="text-sm font-medium text-muted-foreground min-w-[120px]">Tagged Institute:</span>
                <span className="text-sm">{faculty.instituteTagged.name || faculty.instituteTagged.shortName}</span>
              </div>
            )}
            {faculty.citation && (
              <div className="flex items-start gap-3">
                <span className="text-sm font-medium text-muted-foreground min-w-[120px]">Citation:</span>
                <span className="text-sm">{faculty.citation}</span>
              </div>
            )}
          </div>
        </Card>
      )}

      {/* Schedule Section - Read Only Mode */}
      <FacultyScheduleSection
        facultyId={facultyId}
        facultyName={faculty.name || ""}
        department={faculty.institutePrimary?.name || faculty.institutePrimary?.shortName || ""}
        facultyData={faculty}
        readOnly={true}
        academicYear={selectedAcademicYear}
        effectivityYears={effectivityYears}
        onAcademicYearChange={setSelectedAcademicYear}
        yearsLoading={yearsLoading}
        semester={selectedSemester}
        onSemesterChange={setSelectedSemester}
      />
    </div>
  );
}
