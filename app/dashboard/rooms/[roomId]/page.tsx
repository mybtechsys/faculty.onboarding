"use client";

import { use, useState, useEffect } from "react";
import { useRoom } from "../hooks/use-rooms";
import { RoomScheduleSection } from "./components/room-schedule-section";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle, Building, MapPin, Users, Monitor, FlaskConical, FileQuestion, Home, ArrowLeft } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { notFound } from "next/navigation";
import { useActiveEffectivityYears } from "@/app/dashboard/settings/effectivity-years/hooks/use-effectivity-years";
import { ALL_SEMESTERS } from "@/components/schedule/semester-filter";

interface PageProps {
  params: Promise<{ roomId: string }>;
}

export default function RoomDetailPage({ params }: PageProps) {
  const resolvedParams = use(params);
  const [selectedAcademicYear, setSelectedAcademicYear] = useState<string>("");
  const [selectedSemester, setSelectedSemester] = useState<string>(ALL_SEMESTERS);

  const { data: room, isLoading: roomLoading, error: roomError } = useRoom(resolvedParams.roomId);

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

  // Show loading state
  if (roomLoading) {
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
  if (roomError) {
    // Check if it's a 404 error
    const is404 = roomError.message?.includes('404') || roomError.response?.status === 404;
    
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
                <h1 className="text-3xl font-bold tracking-tighter">Room Not Found</h1>
                <p className="text-muted-foreground max-w-[400px] mx-auto">
                  The room you're looking for doesn't exist or may have been removed from the system.
                </p>
              </div>

              <div className="flex gap-4">
                <Button variant="outline" asChild>
                  <Link href="/dashboard/rooms">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Rooms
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
          Failed to load room information. Please try again later.
        </AlertDescription>
      </Alert>
    );
  }

  if (!room) {
    notFound();
  }

  return (
    <div className="space-y-6">
      {/* Room Information Card with Legacy Color Scheme */}
      <Card className="overflow-hidden">
        <div className="bg-gradient-to-r from-primary/5 to-primary/10 px-6 py-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold">{room.roomNumber}</h1>
                <Badge variant={room.status === 'ACTIVE' ? 'success' : 'destructive'}>
                  {room.status || 'ACTIVE'}
                </Badge>
              </div>
              <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-muted-foreground">
                {room.location && (
                  <div className="flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
                    <span>{room.location}</span>
                  </div>
                )}
                {room.building && (
                  <div className="flex items-center gap-1">
                    <Building className="h-3 w-3" />
                    <span>{room.building}</span>
                  </div>
                )}
                {room.institutePrimary && (
                  <span>{room.institutePrimary.name || room.institutePrimary.shortName}</span>
                )}
                <div className="flex items-center gap-3">
                  {room.isLecture && (
                    <Badge variant="outline" className="text-xs">
                      <Monitor className="h-3 w-3 mr-1" />
                      Lecture
                    </Badge>
                  )}
                  {room.isLaboratory && (
                    <Badge variant="outline" className="text-xs">
                      <FlaskConical className="h-3 w-3 mr-1" />
                      Laboratory
                    </Badge>
                  )}
                </div>
              </div>
            </div>

            {/* Room Capacity */}
            {room.capacity && (
              <div className="flex items-center gap-2">
                <div className="text-right">
                  <p className="text-2xl font-bold">{room.capacity}</p>
                  <p className="text-xs text-muted-foreground">Capacity</p>
                </div>
                <Users className="h-5 w-5 text-muted-foreground" />
              </div>
            )}
          </div>

          {/* Equipment Section */}
          {room.equipment && (
            <div className="mt-4 pt-4 border-t">
              <p className="text-xs font-medium text-muted-foreground mb-1">Equipment</p>
              <p className="text-sm">{room.equipment}</p>
            </div>
          )}
        </div>
      </Card>

      {/* Schedule Section - Read Only Mode */}
      <RoomScheduleSection
        roomId={resolvedParams.roomId}
        roomName={room.roomNumber}
        roomCapacity={room.capacity}
        roomData={room}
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