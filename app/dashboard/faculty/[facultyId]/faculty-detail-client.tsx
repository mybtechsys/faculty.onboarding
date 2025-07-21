"use client";

import { useFacultyById } from "../hooks/use-faculty";
import { useScheduleData } from "@/components/schedule/hooks/use-schedule-data";
import { ScheduleProvider } from "@/components/schedule/schedule-context";
import { ScheduleContainer } from "@/components/schedule/schedule-container";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle, User, Mail, Building, Phone, Calendar, Award, FileQuestion, Home, ArrowLeft } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ScheduleContextConfig } from "@/components/schedule/types";

interface FacultyDetailClientProps {
  facultyId: string;
}

export default function FacultyDetailClient({ facultyId }: FacultyDetailClientProps) {
  const { data: faculty, isLoading: facultyLoading, error: facultyError } = useFacultyById(facultyId);
  const { data: scheduleData, isLoading: scheduleLoading, error: scheduleError } = useScheduleData({
    type: 'faculty',
    entityId: facultyId,
  });

  // Show loading state
  if (facultyLoading) {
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
  if (facultyError) {
    // Check if it's a 404 error
    const is404 = facultyError.message?.includes('404') || facultyError.response?.status === 404;
    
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
                <h1 className="text-3xl font-bold tracking-tighter">Faculty Not Found</h1>
                <p className="text-muted-foreground max-w-[400px] mx-auto">
                  The faculty member you're looking for doesn't exist or may have been removed from the system.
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

  // Configure the schedule context
  const config: ScheduleContextConfig = {
    type: 'faculty',
    entityId: facultyId,
    entityData: faculty,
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
      title: `${faculty.name}'s Schedule`,
      subtitle: faculty.designation ? `${faculty.designation} • ${faculty.department}` : faculty.department,
      showConfiguration: false,
      showFilters: true,
      showSearch: true,
      showStats: true,
      defaultView: 'calendar',
      calendarConfig: {
        highlightEntity: true,
        showConflicts: true,
      },
    },
    data: {
      preFilters: { facultyId: facultyId },
      hiddenFields: ['facultyId'],
      readOnlyFields: ['facultyName'],
      defaultValues: {
        facultyId: facultyId,
        facultyName: faculty.name,
      },
    },
  };

  return (
    <div className="space-y-6">
      {/* Faculty Information Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Basic Info Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Faculty Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h3 className="text-2xl font-semibold">{faculty.name}</h3>
              {faculty.designation && (
                <p className="text-muted-foreground">{faculty.designation}</p>
              )}
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span>{faculty.email}</span>
              </div>
              
              {faculty.phone && (
                <div className="flex items-center gap-2 text-sm">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <span>{faculty.phone}</span>
                </div>
              )}
              
              {faculty.department && (
                <div className="flex items-center gap-2 text-sm">
                  <Building className="h-4 w-4 text-muted-foreground" />
                  <span>{faculty.department}</span>
                </div>
              )}
            </div>

            <div className="flex gap-2 flex-wrap">
              <Badge variant={faculty.type === 'FULL_TIME' ? 'default' : 'secondary'}>
                {faculty.type === 'FULL_TIME' ? 'Full Time' : 'Part Time'}
              </Badge>
              <Badge variant={faculty.status === 'ACTIVE' ? 'success' : 'destructive'}>
                {faculty.status}
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* Academic Info Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="h-5 w-5" />
              Academic Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Degree Level</p>
                <p className="font-medium">{faculty.degreeLevel || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Max Load</p>
                <p className="font-medium">
                  {faculty.maxRegularUnits || (faculty.type === 'PART_TIME' ? 9 : 24)} units
                </p>
              </div>
            </div>

            {faculty.currentLoadUnits !== undefined && (
              <div>
                <p className="text-sm text-muted-foreground mb-2">Current Load</p>
                <div className="flex items-center gap-2">
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all ${
                        faculty.isOverloaded ? 'bg-orange-500' : 'bg-green-500'
                      }`}
                      style={{
                        width: `${Math.min(
                          (faculty.currentLoadUnits / (faculty.maxRegularUnits || 24)) * 100,
                          100
                        )}%`,
                      }}
                    />
                  </div>
                  <span className="text-sm font-medium">
                    {faculty.currentLoadUnits} / {faculty.maxRegularUnits || 24} units
                  </span>
                </div>
                {faculty.isOverloaded && (
                  <Badge variant="destructive" className="mt-2">
                    Overloaded
                  </Badge>
                )}
              </div>
            )}

            {faculty.citation && (
              <div>
                <p className="text-sm text-muted-foreground">Citation</p>
                <p className="text-sm">{faculty.citation}</p>
              </div>
            )}

            {faculty.reportsTo && (
              <div>
                <p className="text-sm text-muted-foreground">Reports To</p>
                <p className="font-medium">{faculty.reportsTo}</p>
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
            Teaching Schedule
          </CardTitle>
          <CardDescription>
            View and manage the teaching schedule for {faculty.name}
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