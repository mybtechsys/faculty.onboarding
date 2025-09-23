"use client";

import { useState, useRef } from "react";
import { useRouter, useParams } from "next/navigation";
import { ArrowLeft, Calendar, MapPin, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ScheduleTableGrid } from "@/app/dashboard/schedule/components/schedule-table-grid";
import { RoomExportMenu } from "./components/room-export-menu";
import { useProgramAdminSchedulesPaginated } from "../../schedules/hooks/use-program-admin-schedules";
import { useProgramAdminRoom } from "../hooks/use-program-admin-rooms";

export default function RoomSchedulePage() {
  const router = useRouter();
  const params = useParams();
  const roomId = params.id as string;
  const scheduleGridRef = useRef<HTMLDivElement>(null);


  // Fetch room details from backend
  const { data: roomData, isLoading: isLoadingRoom, error: roomError } = useProgramAdminRoom(roomId);
  const room = roomData?.data;

  // Log error for debugging
  if (roomError) {
    console.error("Error fetching room details:", roomError);
  }

  // Fetch all schedules for this specific room
  const { data: schedulesData, isLoading: isLoadingSchedules } = useProgramAdminSchedulesPaginated({
    roomId: roomId,
    page: 0,
    size: 200, // Get all schedules for this room
  });

  // Fix: schedulesData already contains the paginated response with content
  const schedules = schedulesData?.content || [];

  // Debug logging
  console.log("Room Schedule Page Debug:", {
    roomId,
    schedulesData,
    schedules,
    schedulesCount: schedules.length
  });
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
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.push("/program-administrator/rooms")}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
              <Calendar className="h-8 w-8" />
              Room Schedule - {room?.roomNumber || `Room ${roomId}`}
            </h1>
            <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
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