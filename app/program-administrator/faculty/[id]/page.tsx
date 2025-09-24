"use client";

import { useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { ArrowLeft, Calendar, User, Mail, GraduationCap, BadgeCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { FacultyScheduleSection } from "@/app/dashboard/faculty/[facultyId]/components/faculty-schedule-section";
import { useProgramAdminFacultyById } from "../hooks/use-program-admin-faculty";
import { getMaxRegularUnits, getLoadStatusMessage } from "@/lib/utils/faculty-load";
import { useQueryClient } from "@tanstack/react-query";

export default function FacultySchedulePage() {
  const router = useRouter();
  const params = useParams();
  const facultyId = params.id as string;
  const queryClient = useQueryClient();

  // Invalidate schedule query when page loads to refresh data
  useEffect(() => {
    // Invalidate the schedule view query to force refresh
    queryClient.invalidateQueries({
      queryKey: ['/api/schedules/view', 'faculty', facultyId]
    });
  }, [facultyId, queryClient]);

  // Fetch faculty details from backend
  const { data: facultyData, isLoading: isLoadingFaculty, error: facultyError } = useProgramAdminFacultyById(facultyId);
  const faculty = facultyData?.data;

  // Calculate teaching load data
  const currentUnits = faculty?.currentLoadUnits || 0;
  const maxRegularUnits = faculty?.maxRegularUnits || getMaxRegularUnits(faculty?.type || "FULL_TIME");
  const overloadUnits = faculty?.overloadUnits || 0;
  const loadPercentage = (currentUnits / maxRegularUnits) * 100;
  const isOverloaded = faculty?.isOverloaded || currentUnits > maxRegularUnits;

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
              <p className="text-destructive">Failed to load faculty information. Please try again.</p>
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
      .split('_')
      .map(word => word.charAt(0) + word.slice(1).toLowerCase())
      .join(' ');
  };

  // Format faculty type for display
  const formatFacultyType = (type?: string) => {
    if (!type) return "N/A";

    switch(type) {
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
                  <p className="text-sm text-muted-foreground">View faculty information and schedule</p>
                </div>
              </div>
            </div>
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
                  <Badge variant={faculty.status === "ACTIVE" ? "success" : "destructive"}>
                    {faculty.status}
                  </Badge>
                </div>
                <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-muted-foreground">
                  {faculty.employeeNumber && (
                    <div className="flex items-center gap-1">
                      <BadgeCheck className="h-3 w-3" />
                      <span className="font-mono">{faculty.employeeNumber}</span>
                    </div>
                  )}
                  {faculty.designation && <span>{formatDesignation(faculty.designation)}</span>}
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
                      <span>{faculty.degreeLevel.replace(/_/g, ' ').toLowerCase()
                        .replace(/\b\w/g, l => l.toUpperCase())}</span>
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
                  <p className="text-xs text-muted-foreground">Teaching Units</p>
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
                {getLoadStatusMessage(currentUnits, faculty.type || "FULL_TIME")}
              </p>
            </div>
          </div>
        </Card>

        {/* Schedule Section */}
        <FacultyScheduleSection
          facultyId={faculty.id}
          facultyName={faculty.name}
          department={faculty.department}
          facultyData={faculty}
          readOnly={true}
        />
      </div>
    </div>
  );
}