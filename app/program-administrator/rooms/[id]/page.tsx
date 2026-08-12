"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { ArrowLeft, Calendar, MapPin, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ScheduleTableGrid } from "@/app/dashboard/schedule/components/schedule-table-grid";
import { RoomExportMenu } from "./components/room-export-menu";
import { useProgramAdminSchedulesPaginated } from "../../schedules/hooks/use-program-admin-schedules";
import { useProgramAdminRoom } from "../hooks/use-program-admin-rooms";
import { useActiveEffectivityYears } from "@/app/dashboard/settings/effectivity-years/hooks/use-effectivity-years";
import { useScheduleData } from "@/components/schedule/hooks/use-schedule-data";
import {
  ALL_SEMESTERS,
  SemesterFilter,
  toSemesterParam,
} from "@/components/schedule/semester-filter";

export default function RoomSchedulePage() {
  const router = useRouter();
  const params = useParams();
  const roomId = params.id as string;
  const scheduleGridRef = useRef<HTMLDivElement>(null);
  const [selectedAcademicYear, setSelectedAcademicYear] = useState<string>("");
  const [selectedSemester, setSelectedSemester] = useState<string>(ALL_SEMESTERS);

  // Fetch room details from backend
  const { data: roomData, isLoading: isLoadingRoom, error: roomError } = useProgramAdminRoom(roomId);
  const room = roomData?.data;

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

  // Fetch schedule data for the selected academic year using the view endpoint
  const { data: scheduleViewData, isLoading: isLoadingSchedules } = useScheduleData({
    type: 'room',
    entityId: roomId,
    academicYear: selectedAcademicYear,
    semester: toSemesterParam(selectedSemester),
  });

  // Extract room name from entityName (format: "ROOM CODE (ROOM NAME)")
  const roomNameFromEntity = scheduleViewData?.entityName?.split('(')[0]?.trim() || room?.roomNumber;

  // Transform schedule view data to schedule format for the grid
  const schedules = scheduleViewData?.schedules?.map((item: any) => ({
    id: item.id,
    code: item.courseCode,
    courseName: item.courseName,
    day: item.day,
    timeFrom: item.startTime,
    timeTo: item.endTime,
    facultyName: item.faculty,
    roomName: item.room || roomNameFromEntity || room?.roomNumber,
    sectionName: item.section,
    units: item.units || 3,
    scheduleStatus: item.scheduleStatus || 'CREATED',
    isOverload: item.isOverload || false,
    modality: item.modality,
  })) || [];

  const isLoading = isLoadingSchedules;

  // Don't wait for room details if they fail to load - show page anyway
  if (isLoadingRoom && !roomError) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-12 w-3/4" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white shadow-sm border-b -mx-6 -mt-6 mb-6">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => router.push("/program-administrator/rooms")}
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <div className="flex items-center gap-4">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Calendar className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h1 className="text-xl font-semibold">
                    Room Schedule - {room?.roomNumber || `Room ${roomId}`}
                  </h1>
                  <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                    {room?.location && (
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {room.location}
                      </span>
                    )}
                    {room?.capacity && (
                      <span className="flex items-center gap-1">
                        <Users className="h-3 w-3" />
                        Capacity: {room.capacity}
                      </span>
                    )}
                  </div>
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

      {/* Schedule View */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Weekly Schedule Grid</CardTitle>
            <div className="flex items-center gap-4">
              {schedules.length > 0 && (
                <Badge variant="outline">{schedules.length} Classes</Badge>
              )}
              <RoomExportMenu
                roomNumber={room?.roomNumber || `Room ${roomId}`}
                location={room?.location}
                capacity={room?.capacity}
                schedules={schedules}
                roomId={roomId}
                academicYear={selectedAcademicYear}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div ref={scheduleGridRef}>
            {isLoadingSchedules ? (
              <div className="space-y-4">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-64 w-full" />
              </div>
            ) : schedules.length > 0 ? (
              <ScheduleTableGrid
                schedules={schedules}
                viewOnlyMode={true}
                isAddMode={false}
                onScheduleClick={(schedule) => {
                  console.log("Schedule clicked:", schedule);
                }}
              />
            ) : (
              <div className="py-12 text-center text-muted-foreground">
                <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p className="text-lg font-medium">No schedules found</p>
                <p className="text-sm mt-2">
                  {room?.roomNumber || `Room ${roomId}`} has no scheduled classes
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}