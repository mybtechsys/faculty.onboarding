"use client";

import { useSection } from "../hooks/use-sections";
import { useScheduleData } from "@/components/schedule/hooks/use-schedule-data";
import { ScheduleProvider } from "@/components/schedule/schedule-context";
import { ScheduleContainer } from "@/components/schedule/schedule-container";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle, Users, GraduationCap, Calendar, BookOpen, Building, FileQuestion, Home, ArrowLeft } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ScheduleContextConfig } from "@/components/schedule/types";

interface SectionDetailClientProps {
  sectionId: string;
}

export default function SectionDetailClient({ sectionId }: SectionDetailClientProps) {
  const { data: section, isLoading: sectionLoading, error: sectionError } = useSection(sectionId);
  const { data: scheduleData, isLoading: scheduleLoading, error: scheduleError } = useScheduleData({
    type: 'section',
    entityId: sectionId,
  });

  // Show loading state
  if (sectionLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <div className="grid gap-4 md:grid-cols-2">
          <Skeleton className="h-48" />
          <Skeleton className="h-48" />
        </div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  // Show error state
  if (sectionError) {
    // Check if it's a 404 error
    const is404 = sectionError.message?.includes('404') || sectionError.response?.status === 404;
    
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
                <h1 className="text-3xl font-bold tracking-tighter">Section Not Found</h1>
                <p className="text-muted-foreground max-w-[400px] mx-auto">
                  The section you're looking for doesn't exist or may have been removed from the system.
                </p>
              </div>

              <div className="flex gap-4">
                <Button variant="outline" asChild>
                  <Link href="/dashboard/sections">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Sections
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
          Failed to load section information. Please try again later.
        </AlertDescription>
      </Alert>
    );
  }

  if (!section) {
    notFound();
  }

  // Format year level
  const formatYearLevel = (yearLevel: string) => {
    const yearMap: Record<string, string> = {
      FIRST_YEAR: 'First Year',
      SECOND_YEAR: 'Second Year',
      THIRD_YEAR: 'Third Year',
      FOURTH_YEAR: 'Fourth Year',
      FIFTH_YEAR: 'Fifth Year',
    };
    return yearMap[yearLevel] || yearLevel;
  };

  // Format semester
  const formatSemester = (semester: string) => {
    const semesterMap: Record<string, string> = {
      FIRST_SEMESTER: 'First Semester',
      SECOND_SEMESTER: 'Second Semester',
      SUMMER: 'Summer',
      INTERSESSION: 'Intersession',
    };
    return semesterMap[semester] || semester;
  };

  // Get curriculum display name
  const getCurriculumDisplayName = () => {
    if (section.curriculum && typeof section.curriculum === 'object') {
      const programName = section.curriculum.program?.name || '';
      const effectivity = section.curriculum.effectivity || '';
      return effectivity ? `${programName} (${effectivity})` : programName;
    }
    return 'N/A';
  };

  // Configure the schedule context
  const config: ScheduleContextConfig = {
    type: 'section',
    entityId: sectionId,
    entityData: section,
    features: {
      allowAdd: true,
      allowEdit: true,
      allowDelete: true,
      allowDuplicate: true,
      allowQuickAdd: true,
      allowExport: true,
      allowViewToggle: true,
      allowStatusToggle: true,
    },
    ui: {
      title: `Schedule for ${section.name}`,
      subtitle: `${formatYearLevel(section.yearLevel)} • ${formatSemester(section.semester)}`,
      showConfiguration: false,
      showFilters: true,
      showSearch: true,
      showStats: true,
      defaultView: 'table',
      calendarConfig: {
        highlightEntity: true,
        showConflicts: true,
      },
    },
    data: {
      preFilters: { sectionId: sectionId },
      hiddenFields: ['sectionId'],
      readOnlyFields: ['sectionName'],
      defaultValues: {
        sectionId: sectionId,
        sectionName: section.name,
      },
    },
  };

  return (
    <div className="space-y-6">
      {/* Section Information Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Basic Info Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Section Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h3 className="text-2xl font-semibold">{section.name}</h3>
              <p className="text-muted-foreground">
                {formatYearLevel(section.yearLevel)} • {formatSemester(section.semester)}
              </p>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm">
                <BookOpen className="h-4 w-4 text-muted-foreground" />
                <span>Academic Year: {section.academicYear}</span>
              </div>
              
              <div className="flex items-center gap-2 text-sm">
                <GraduationCap className="h-4 w-4 text-muted-foreground" />
                <span>{getCurriculumDisplayName()}</span>
              </div>
              
              {section.capacity && (
                <div className="flex items-center gap-2 text-sm">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <span>Capacity: {section.capacity} students</span>
                </div>
              )}
            </div>

            <Badge variant={section.status === 'ACTIVE' ? 'success' : 'destructive'}>
              {section.status}
            </Badge>
          </CardContent>
        </Card>

        {/* Additional Info Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building className="h-5 w-5" />
              Program Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {section.curriculum && typeof section.curriculum === 'object' && (
              <>
                <div>
                  <p className="text-sm text-muted-foreground">Program</p>
                  <p className="font-medium">{section.curriculum.program?.name || 'N/A'}</p>
                </div>
                
                <div>
                  <p className="text-sm text-muted-foreground">Curriculum Effectivity</p>
                  <p className="font-medium">{section.curriculum.effectivity || 'N/A'}</p>
                </div>
              </>
            )}
            
            {section.scheduleCount !== undefined && (
              <div>
                <p className="text-sm text-muted-foreground">Number of Schedules</p>
                <p className="font-medium">{section.scheduleCount} classes</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Schedule Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Section Schedule
          </CardTitle>
          <CardDescription>
            View and manage the class schedule for {section.name}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ScheduleProvider
            config={config}
            viewData={scheduleData}
            isLoading={scheduleLoading}
            error={scheduleError}
          >
            <ScheduleContainer />
          </ScheduleProvider>
        </CardContent>
      </Card>
    </div>
  );
}