"use client";

import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, User, Mail, MapPin } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ScheduleWeekView } from "@/components/schedule/schedule-week-view";

interface Faculty {
  id: string;
  name: string;
  email: string;
  designation?: string;
  type?: string;
  status: string;
  institutePrimary?: {
    name: string;
    shortName: string;
  };
}

interface ScheduleViewData {
  schedules: any[];
  metadata: {
    totalElements: number;
    totalPages: number;
    pageNumber: number;
    pageSize: number;
  };
  semester?: string;
}

export default function FacultySchedulePage() {
  const params = useParams();
  const router = useRouter();
  const facultyId = params.facultyId as string;

  // Fetch faculty details
  const { data: faculty, isLoading: facultyLoading } = useQuery({
    queryKey: ["faculty", facultyId],
    queryFn: async () => {
      const response = await api.get(`/faculty/${facultyId}`);
      return (response.data?.data || response.data) as Faculty;
    },
    enabled: !!facultyId,
  });

  // Fetch faculty schedule
  const { data: scheduleData, isLoading: scheduleLoading } = useQuery({
    queryKey: ["faculty-schedule", facultyId],
    queryFn: async () => {
      const response = await api.get(`/schedules/view/faculty/${facultyId}`);
      return (response.data?.data || response.data) as ScheduleViewData;
    },
    enabled: !!facultyId,
  });

  const getInitials = (name: string) => {
    return (
      name
        ?.split(" ")
        .map((part) => part.charAt(0).toUpperCase())
        .slice(0, 2)
        .join("") || "??"
    );
  };

  const formatDesignation = (designation?: string) => {
    if (!designation) return "";
    return designation
      .replace(/_/g, " ")
      .toLowerCase()
      .replace(/\b\w/g, (l) => l.toUpperCase());
  };

  return (
    <div className="space-y-6">
      {/* Header with back button */}
      <div className="flex items-center space-x-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.back()}
          className="h-8 w-8 p-0"
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Faculty Schedule</h1>
          <p className="text-muted-foreground">
            View faculty teaching schedule
          </p>
        </div>
      </div>

      {/* Faculty Info Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-3">
            <User className="h-5 w-5" />
            <span>Faculty Information</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {facultyLoading ? (
            <div className="flex items-center space-x-4">
              <Skeleton className="h-12 w-12 rounded-full" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-[200px]" />
                <Skeleton className="h-3 w-[150px]" />
                <Skeleton className="h-3 w-[100px]" />
              </div>
            </div>
          ) : faculty ? (
            <div className="flex items-start space-x-4">
              <Avatar className="h-12 w-12">
                <AvatarFallback className="text-lg">
                  {getInitials(faculty.name)}
                </AvatarFallback>
              </Avatar>

              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <h3 className="text-lg font-semibold">{faculty.name}</h3>
                  <Badge
                    variant={
                      faculty.status === "ACTIVE" ? "default" : "secondary"
                    }
                  >
                    {faculty.status}
                  </Badge>
                </div>

                <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                  <div className="flex items-center space-x-1">
                    <Mail className="h-4 w-4" />
                    <span>{faculty.email}</span>
                  </div>

                  {faculty.designation && (
                    <div className="flex items-center space-x-1">
                      <User className="h-4 w-4" />
                      <span>{formatDesignation(faculty.designation)}</span>
                    </div>
                  )}

                  {faculty.institutePrimary && (
                    <div className="flex items-center space-x-1">
                      <MapPin className="h-4 w-4" />
                      <span>{faculty.institutePrimary.name}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-muted-foreground">Faculty not found</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Schedule Card */}
      <Card>
        <CardHeader>
          <CardTitle>Teaching Schedule</CardTitle>
          <CardDescription>
            {scheduleData?.semester
              ? `Current semester: ${scheduleData.semester}`
              : "Weekly teaching schedule"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {scheduleLoading ? (
            <div className="space-y-4">
              <div className="grid grid-cols-8 gap-2">
                {/* Time column header */}
                <Skeleton className="h-10" />
                {/* Day headers */}
                {[...Array(7)].map((_, i) => (
                  <Skeleton key={i} className="h-10" />
                ))}
              </div>
              {/* Schedule rows */}
              {[...Array(12)].map((_, i) => (
                <div key={i} className="grid grid-cols-8 gap-2">
                  <Skeleton className="h-16" />
                  {[...Array(7)].map((_, j) => (
                    <Skeleton key={j} className="h-16" />
                  ))}
                </div>
              ))}
            </div>
          ) : scheduleData && scheduleData.schedules.length > 0 ? (
            <ScheduleWeekView
              schedules={scheduleData.schedules}
              viewType="faculty"
              entityId={facultyId}
            />
          ) : (
            <div className="text-center py-12">
              <div className="space-y-2">
                <p className="text-lg font-medium">No schedule found</p>
                <p className="text-muted-foreground">
                  This faculty member doesn't have any scheduled classes yet.
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {scheduleData && scheduleData.schedules.length > 0 && (
        <div className="text-sm text-muted-foreground">
          Showing {scheduleData.schedules.length} scheduled class
          {scheduleData.schedules.length !== 1 ? "es" : ""}
        </div>
      )}
    </div>
  );
}
